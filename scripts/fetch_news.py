"""Collect and validate a single Beijing-day edition from public RSS/Atom feeds."""
import json
import re
import unicodedata
from calendar import timegm
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone, timedelta
from email.utils import parsedate_to_datetime
from pathlib import Path
from urllib.parse import parse_qsl, urlencode, urlsplit

import feedparser
import requests
from bs4 import BeautifulSoup

CST = timezone(timedelta(hours=8))
# Independent feeds keep one unavailable publisher from disabling a whole section.
NEWS_SOURCES = [
    ("36氪", "中文科技", "https://www.36kr.com/feed"),
    ("IT之家", "中文科技", "https://www.ithome.com/rss/"),
    ("爱范儿", "中文科技", "https://www.ifanr.com/feed"),
    ("少数派", "中文科技", "https://sspai.com/feed"),
    ("雷峰网", "中文科技", "https://www.leiphone.com/feed"),
    ("Solidot", "开发与开源", "https://www.solidot.org/index.rss"),
    ("GitHub Blog", "开发与开源", "https://github.blog/feed/"),
    ("Hacker News", "开发与开源", "https://news.ycombinator.com/rss"),
    ("OpenAI", "人工智能", "https://openai.com/news/rss.xml"),
    ("Google AI", "人工智能", "https://blog.google/technology/ai/rss/"),
    ("IEEE Spectrum", "前沿研究", "https://spectrum.ieee.org/feeds/feed.rss"),
    ("MIT Technology Review", "前沿研究", "https://www.technologyreview.com/feed/"),
    ("The Verge", "全球产业", "https://www.theverge.com/rss/index.xml"),
    ("TechCrunch", "全球产业", "https://techcrunch.com/feed/"),
    ("Wired", "全球产业", "https://www.wired.com/feed/rss"),
    ("Ars Technica", "全球产业", "https://feeds.arstechnica.com/arstechnica/index"),
]
CATEGORIES = {name: category for name, category, _ in NEWS_SOURCES}
PER_SOURCE = 8


def clean_html(text: str) -> str:
    if not text:
        return ""
    if "<" in text:
        soup = BeautifulSoup(text, "html.parser")
        for tag in soup.select("script, style, noscript"):
            tag.decompose()
        text = soup.get_text(" ", strip=True)
    summary = " ".join(text.split())
    summary = re.sub(r"^(?:(?:作者|编辑|文|访谈|撰文|编译|出品)[｜|：]\s*[^\s]{1,10}\s*)+", "", summary)
    summary = re.sub(r"\s*(?:查看全文|阅读全文|Read more)\s*$", "", summary, flags=re.I)
    summary = re.sub(r"^MIT Technology Review Explains: .*?here\.\s*", "", summary)
    summary = summary.split("#欢迎关注爱范儿")[0].strip()
    if summary.lower() in ("comments", "comments link"):
        return ""
    return summary[:300].rstrip() + ("…" if len(summary) > 300 else "")


def link_key(url: str) -> tuple | None:
    """Preserve the original URL for reading, ignore trackers for comparison."""
    try:
        parts = urlsplit(url)
        if (parts.scheme not in ("https", "http") or not parts.hostname
                or parts.username or re.search(r"[\s\\]", url)):
            return None
        query = sorted((k, v) for k, v in parse_qsl(parts.query, keep_blank_values=True)
                       if not k.lower().startswith("utm_") and k.lower() not in ("gclid", "fbclid")
                       and (k, v) != ("f", "rss"))
        return parts.hostname.removeprefix("www."), parts.port, parts.path.rstrip("/"), urlencode(query)
    except ValueError:
        return None


def unique(articles):
    urls, titles = set(), set()
    for article in articles:
        url = link_key(article.get("url", ""))
        title = " ".join(unicodedata.normalize("NFKC", article.get("title", "")).casefold().split())
        if url and title and url not in urls and title not in titles:
            urls.add(url)
            titles.add(title)
            yield article


def fetch_rss(source: tuple, start: datetime, end: datetime) -> list:
    name, category, url = source
    articles = []
    try:
        response = requests.get(url, timeout=(5, 12), headers={
            "User-Agent": "TechNews/2.0 (+https://github.com/QianYuan1437/TechNews)"})
        response.raise_for_status()
        feed = feedparser.parse(response.content, response_headers={"content-location": response.url})
        for entry in feed.entries[:24]:
            title = " ".join(entry.get("title", "").split())
            link = entry.get("link", "").strip()
            if not title or not link_key(link):
                continue
            stamp = entry.get("published_parsed") or entry.get("updated_parsed")
            if not stamp:
                continue
            when = datetime.fromtimestamp(timegm(stamp), CST)
            if not start < when <= end:
                continue
            articles.append({
                "title": title, "url": link,
                "summary": clean_html(entry.get("summary", "")),
                "source": name, "category": category, "published": when.isoformat(),
            })
    except Exception as exc:
        # Isolate malformed third-party XML/HTML and transport errors to this publisher.
        print(f"[WARN] {name}: {exc}")
    print(f"{name}: {len(articles)} 篇候选" if articles else f"[WARN] {name} 暂无有效条目")
    return sorted(articles, key=lambda a: a["published"], reverse=True)[:PER_SOURCE]


def fetch_all_news(start, end) -> list:
    with ThreadPoolExecutor(max_workers=6) as pool:
        batches = pool.map(lambda source: fetch_rss(source, start, end), NEWS_SOURCES)
        return list(unique(article for batch in batches for article in batch))


def published(article):
    value = article.get("published", "")
    for parse in (datetime.fromisoformat, parsedate_to_datetime):
        try:
            stamp = parse(value)
            if stamp.tzinfo:
                return stamp.astimezone(CST)
        except (ValueError, TypeError, OverflowError):
            pass
    return None


def valid_snapshot(data, today):
    try:
        articles = data["articles"]
        timestamp = datetime.fromisoformat(data["generated_at"])
        return (data["date"] == today and timestamp.tzinfo is not None
                and timestamp.astimezone(CST).date().isoformat() == today
                and isinstance(articles, list) and bool(articles) and len(articles) == data["total"]
                and all(isinstance(a, dict) and isinstance(a.get("title"), str)
                        and a["title"].strip() and isinstance(a.get("url"), str)
                        and link_key(a["url"])
                        and all(isinstance(a.get(k, ""), str)
                                for k in ("category", "source", "published", "summary"))
                        for a in articles))
    except (ValueError, KeyError, TypeError):
        return False


def shared_news(today):
    url = "https://raw.githubusercontent.com/QianYuan1437/TechNews/main/data/news/latest.json"
    try:
        response = requests.get(url, timeout=15)
        response.raise_for_status()
        data = response.json()
        if valid_snapshot(data, today):
            return data["articles"], datetime.fromisoformat(data["generated_at"]).astimezone(CST)
    except (requests.RequestException, ValueError) as exc:
        print(f"[WARN] TechNews 不可用: {exc}")
    return None


def update_news(output_dir: Path, *, mirror: bool):
    now = datetime.now(CST)
    today = now.date().isoformat()
    shared = shared_news(today) if mirror else None
    if shared:
        print("使用 TechNews 今日数据")
        articles, timestamp = shared
    else:
        # Follow the previous edition cutoff even when Actions starts late.
        start = now - timedelta(days=1)
        previous = output_dir / f"{start.date()}.json"
        if previous.exists():
            data = json.loads(previous.read_text(encoding="utf-8"))
            if valid_snapshot(data, previous.stem):
                start = datetime.fromisoformat(data["generated_at"])
        articles, timestamp = list(fetch_all_news(start, now)), now
        if not articles:
            raise RuntimeError("无有效新闻，保留上一次发布")
        # Retain valid morning stories on a same-day retry, even if a feed rolls over.
        prior = output_dir / f"{today}.json"
        if prior.exists():
            data = json.loads(prior.read_text(encoding="utf-8"))
            if valid_snapshot(data, today):
                for a in data["articles"]:
                    stamp = published(a)
                    if stamp and start < stamp <= now:
                        articles.append(a)
    articles = list(unique(articles))
    print("本期收录", dict(Counter(a.get("source") for a in articles)))
    return save_news(articles, output_dir, timestamp)


def save_news(articles: list, output_dir: Path, timestamp=None):
    if not articles:
        raise RuntimeError("无有效新闻，保留上一次发布")
    output_dir.mkdir(parents=True, exist_ok=True)
    now = timestamp or datetime.now(CST)
    date_str = now.date().isoformat()
    data = {"date": date_str, "generated_at": now.isoformat(),
            "total": len(articles), "articles": articles}
    body = json.dumps(data, ensure_ascii=False, indent=2)
    for stem in (date_str, "latest"):
        (output_dir / f"{stem}.json").write_text(body, encoding="utf-8")
    index = output_dir / "index.json"
    dates = json.loads(index.read_text(encoding="utf-8"))["dates"] if index.exists() else []
    dates = sorted(set(dates) | {date_str}, reverse=True)[:30]
    index.write_text(json.dumps({"dates": dates}, indent=2), encoding="utf-8")
    return date_str


if __name__ == "__main__":
    update_news(Path("data/news"), mirror=True)
