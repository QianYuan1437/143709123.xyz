import json
import tempfile
import unittest
from datetime import datetime, timedelta
from pathlib import Path
from unittest.mock import patch

import fetch_news
import generate_site


class NewsTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.directory = Path(temp.name)
        now = datetime.now(fetch_news.CST)
        self.article = {"title": "News", "url": "https://example.org/"}
        self.data = {"date": now.date().isoformat(), "generated_at": now.isoformat(),
                     "articles": [self.article], "total": 1}

    @patch("fetch_news.fetch_all_news")
    @patch("fetch_news.requests.get")
    def test_reuse_and_repeat(self, get, rss):
        get.return_value.json.return_value = self.data
        for _ in range(2):
            fetch_news.update_news(self.directory, mirror=True)
        rss.assert_not_called()
        self.assertEqual(json.loads((self.directory / "latest.json").read_text()), self.data)
        self.assertEqual(json.loads((self.directory / "index.json").read_text())["dates"], [self.data["date"]])

    @patch("fetch_news.fetch_all_news")
    @patch("fetch_news.requests.get")
    def test_fallback(self, get, rss):
        rss.return_value = [self.article]
        for bad in ({"date": "2020-01-01"}, {"articles": []}, {"total": 2},
                    {"articles": [{}]}, {"generated_at": None}):
            with self.subTest(bad=bad):
                get.return_value.json.return_value = {**self.data, **bad}
                rss.reset_mock()
                fetch_news.update_news(self.directory, mirror=True)
                rss.assert_called_once()

    @patch("fetch_news.fetch_all_news", return_value=[])
    @patch("fetch_news.requests.get", side_effect=fetch_news.requests.Timeout)
    def test_no_empty_overwrite(self, get, rss):
        latest = self.directory / "latest.json"
        latest.write_text("prior")
        with self.assertRaises(RuntimeError):
            fetch_news.update_news(self.directory, mirror=True)
        self.assertEqual(latest.read_text(), "prior")

    def test_escape(self):
        html = generate_site.render_article_card({"title": "<test>", "url": "javascript:void(0)"})
        self.assertIn("&lt;test&gt;", html)
        self.assertNotIn("javascript:", html)

    @patch("fetch_news.requests.get")
    def test_cutoff_and_bad_links(self, get):
        end = datetime.now(fetch_news.CST)
        start = end - timedelta(days=1)
        now = end - timedelta(seconds=2)
        # Atom timestamps and timezone conversion also apply to undated RSS fallback fields.
        def item(title, stamp, url="https://example.org/feed"):
            return (f"<entry><title>{title}</title><updated>{stamp.isoformat()}</updated>"
                    f'<link href="{url}"/><summary>Comments</summary></entry>')
        body = (item("older", start) + item("fresh", now)
                + item("future", end + timedelta(days=1)) + item("bad", now, "javascript:void(0)"))
        get.return_value.url = "https://example.org"
        get.return_value.content = ('<feed xmlns="http://www.w3.org/2005/Atom">' + body + "</feed>").encode()
        rows = fetch_news.fetch_rss(("Example", "Topic", "https://example.org"), start, end)
        self.assertEqual([a["title"] for a in rows], ["fresh"])
        self.assertEqual(rows[0]["summary"], "")

    def test_deduplication(self):
        rows = [
            {"title": "Ａ I", "url": "https://example.org/post?id=1&utm_medium=rss"},
            {"title": "Different", "url": "http://www.example.org/post/?id=1#title"},
            {"title": "a  i", "url": "https://example.com/2"},
            {"title": "Other", "url": "https://example.org/post?id=2"},
            {"title": "Bad", "url": "https://[broken"},
        ]
        self.assertEqual(list(fetch_news.unique(rows)), [rows[0], rows[3]])

    def test_render_untrusted_summary(self):
        markup = generate_site.render_article_card(dict(self.article, source='"><script>',
            summary='<img onerror="run()">', url='https://example.org/"onclick="run()'))
        self.assertNotIn("<script>", markup)
        self.assertNotIn("<img", markup)
        self.assertNotIn('"onclick=', markup)

    @patch("fetch_news.fetch_all_news")
    @patch("fetch_news.requests.get")
    def test_retry_retains_same_day_only(self, get, rss):
        now = datetime.now(fetch_news.CST)
        morning = dict(self.article, published=(now - timedelta(minutes=15)).isoformat())
        stale = dict(self.article, title="old", url="https://example.com/old",
                     published=(now - timedelta(days=3)).isoformat())
        fetch_news.save_news([morning, stale], self.directory, now)
        rss.return_value = [{"title": "New", "url": "https://example.org/new"}]
        fetch_news.update_news(self.directory, mirror=False)
        get.assert_not_called()
        articles = json.loads((self.directory / "latest.json").read_text())["articles"]
        self.assertEqual([a["title"] for a in articles], ["New", "News"])

    @patch("fetch_news.requests.get", side_effect=fetch_news.requests.Timeout)
    def test_feed_timeout(self, get):
        end = datetime.now(fetch_news.CST)
        self.assertEqual(fetch_news.fetch_rss(fetch_news.NEWS_SOURCES[0], end - timedelta(days=1), end), [])
