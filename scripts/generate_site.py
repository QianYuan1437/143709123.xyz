"""Build independent, searchable HTML editions, including the latest at index.html."""
import json
import re
import shutil
from collections import Counter
from datetime import datetime
from html import escape
from pathlib import Path

from fetch_news import CST, CATEGORIES, unique, link_key, published

DOCS = Path("docs/TechNews")
CHINESE = {"36氪", "IT之家", "爱范儿", "少数派", "雷峰网", "Solidot"}


def topic(article):
    title = article.get("title", "")
    if re.search(r"(?<![a-z])(?:AI|OpenAI|GPT|Claude|Gemini|Anthropic)(?![a-z])|大模型|人工智能", title, re.I):
        return "人工智能"
    return CATEGORIES.get(article.get("source"), article.get("category", "其他"))


def render_article_card(a: dict, *, lead=False) -> str:
    title = escape(a.get("title", ""))
    if lead:
        # Keep a number and its unit together in large headlines.
        title = re.sub(r"\d+(?:\.\d+)?\s*(?:吨级|公斤|千米|公里|亿元|万元|美元|毫米|%)",
                       r'<span class="unit">\g<0></span>', title)
    link = a.get("url", "")
    url = escape(link) if link_key(link) else "#"
    name = a.get("source", "")
    source = escape(name)
    category = escape(topic(a))
    summary = a.get("summary", "").strip()
    if summary.lower() in ("comments", a.get("title", "").lower()):
        summary = ""
    summary = re.sub(r"\s*查看全文$", "", summary)
    if len(summary) == 300 and not summary.endswith(("。", ".", "…")):
        summary += "…"
    excerpt = f"\n      <p>{escape(summary)}</p>" if summary else ""
    stamp = published(a)
    time = f'<time datetime="{stamp.isoformat()}">{stamp:%m/%d %H:%M}</time>' if stamp else ""
    kicker = '<b>本期头条</b>' if lead else ""
    language = "zh" if name in CHINESE else "en"
    return f"""
    <article data-section="{category}" data-source="{source}">
      <div class="byline">{kicker}<strong>{source}</strong>{time}</div>
      <h2 lang="{language}"><a href="{url}" target="_blank" rel="noopener noreferrer">{title}</a></h2>{excerpt}
    </article>"""


def arrange(articles):
    """Take three different desks for the cover and sort the rest by time."""
    stories = list(unique(articles))
    stories.sort(key=lambda a: published(a) or datetime.min.replace(tzinfo=CST), reverse=True)
    cover = []
    for group in ("中文科技", "开发与开源", "前沿研究"):
        candidates = [a for a in stories if topic(a) == group]
        if candidates:
            story = next((a for a in candidates if len(a["title"]) <= 26 and
                          len(a.get("summary", "")) >= 48 and a.get("source") in CHINESE),
                         candidates[0])
            cover.append(story)
            stories.remove(story)
    while stories and len(cover) < 3:
        cover.append(stories.pop(0))
    return cover + stories


def render_page(data, dates, out_path):
    date = datetime.fromisoformat(data["date"])
    updated = datetime.fromisoformat(data["generated_at"]).astimezone(CST)
    articles = arrange(data["articles"])
    sources = Counter(a.get("source", "") for a in articles)
    sections = dict.fromkeys(CATEGORIES.values())
    topics = [c for c in sections if any(topic(a) == c for a in articles)]
    buttons = "".join(f'<button type="button" aria-pressed="false">{escape(c)}</button>' for c in topics)
    options = "".join(f'<option value="{escape(s)}">{escape(s)}（{n}）</option>' for s, n in sources.items())
    archive = "".join(
        f'<a href="{d}.html"{" aria-current=page" if d == data["date"] else ""}>{d[5:].replace("-", "/")}</a>'
        for d in dates)
    cards = "".join(render_article_card(a, lead=i == 0) for i, a in enumerate(articles))
    total = len(articles)
    home = '<a href="index.html">最新一期</a>' if dates[0] != data["date"] else ""
    page = f"""<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <title>科技日报 · {data["date"]}</title>
  <meta name="description" content="{date.year} 年 {date.month} 月 {date.day} 日科技日报，收录 {len(sources)} 个来源的 {total} 条科技资讯。">
  <link rel="stylesheet" href="assets/reader.css">
  <link rel="icon" href="assets/orbit.svg" type="image/svg+xml">
  <script defer src="assets/reader.js"></script>
</head>
<body id="top">
  <a class="skip" href="#stories">跳至新闻</a>
  <header>
    <div class="utility">
      <a href="https://143709123.xyz/" target="_top"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12H3m7-7-7 7 7 7"/></svg>项目导航</a>
      <div>{home}<details>
        <summary><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v5M17 3v5M3 10h18M7 15h4"/></svg>往期日报</summary>
        <nav aria-label="最近 {len(dates)} 期">{archive}</nav>
      </details></div>
    </div>
    <div class="masthead">
      <h1><img src="assets/orbit.svg" alt="" width="84" height="84">科技日报</h1>
      <div class="edition">
        <time datetime="{data["date"]}">{date.year} 年 {date.month} 月 {date.day} 日　星期{"一二三四五六日"[date.weekday()]}</time>
        <span>北京时间 {updated:%H:%M} 更新 · {len(sources)} 个来源 · {total} 条资讯</span>
      </div>
    </div>
  </header>
  <main>
    <div id="controls" hidden>
      <div class="sections" role="group" aria-label="栏目"><button type="button" aria-pressed="true">全部</button>{buttons}</div>
      <div class="tools">
        <select id="source" aria-label="新闻来源" name="source"><option value="">全部来源</option>{options}</select>
        <label><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg><input id="search" name="q" type="search" placeholder="搜索本期，如 AI…" aria-label="搜索本期标题、摘要或来源" autocomplete="off"></label>
      </div>
    </div>
    <div id="feedback" hidden><span role="status"></span><button type="button">清除筛选</button></div>
    <div id="stories" class="cover" tabindex="-1">{cards}
    </div>
  </main>
  <footer><span>科技日报 · 点击标题可在新标签页阅读原文</span><a href="#top">返回顶部</a></footer>
  <a id="up" href="#top" aria-label="回到顶部" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21V3m-7 7 7-7 7 7"/></svg></a>
</body>
</html>
"""
    out_path.write_text(page, encoding="utf-8")


def main():
    folder = Path("data/news")
    dates = json.loads((folder / "index.json").read_text(encoding="utf-8"))["dates"]
    dates = [d for d in dates if re.fullmatch(r"\d{4}-\d{2}-\d{2}", d) and (folder / f"{d}.json").is_file()]
    if not dates:
        raise RuntimeError("没有有效存档，保留现有页面")
    DOCS.mkdir(parents=True, exist_ok=True)
    for d in dates:
        data = json.loads((folder / f"{d}.json").read_text(encoding="utf-8"))
        if data["date"] != d or not data["articles"]:
            raise ValueError(f"无效存档 {d}")
        render_page(data, dates, DOCS / f"{d}.html")
    shutil.copyfile(DOCS / f"{dates[0]}.html", DOCS / "index.html")
    shutil.copytree("assets", DOCS / "assets", dirs_exist_ok=True)
    print(f"已生成 {len(dates)} 期，最新一期 {dates[0]}")


if __name__ == "__main__":
    main()
