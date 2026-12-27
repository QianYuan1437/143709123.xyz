import json
import tempfile
import unittest
from datetime import datetime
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
            fetch_news.update_news(self.directory)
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
                fetch_news.update_news(self.directory)
                rss.assert_called_once()

    @patch("fetch_news.fetch_all_news", return_value=[])
    @patch("fetch_news.requests.get", side_effect=fetch_news.requests.Timeout)
    def test_no_empty_overwrite(self, get, rss):
        latest = self.directory / "latest.json"
        latest.write_text("prior")
        with self.assertRaises(RuntimeError):
            fetch_news.update_news(self.directory)
        self.assertEqual(latest.read_text(), "prior")

    def test_escape(self):
        html = generate_site.render_article_card({"title": "<test>", "url": "javascript:void(0)"})
        self.assertIn("&lt;test&gt;", html)
        self.assertNotIn("javascript:", html)
