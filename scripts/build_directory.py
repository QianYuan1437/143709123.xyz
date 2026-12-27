"""Ship the small directory UI as one cacheable HTML response."""
import argparse
import sys
from pathlib import Path

DOCS = Path(__file__).resolve().parents[1] / "docs"


def bundle(docs=DOCS):
    html = (docs / "index.html").read_text(encoding="utf-8")

    def inline(filename, tag):
        code = (docs / filename).read_text(encoding="utf-8")
        if f"</{tag}" in code.lower():
            raise ValueError(f"Unexpected closing tag in {filename}")
        return f"<{tag}>\n{code}</{tag}>"

    # Apply the color preference before the first paint. The two scripts that
    # access the DOM must run after the markup (inline scripts ignore defer).
    replacements = {
        '<script src="preferences.js"></script>': inline("preferences.js", "script"),
        '<link rel="stylesheet" href="directory.css">': inline("directory.css", "style"),
        '<script defer src="directory.js"></script>': "",
        '<script defer src="viewer.js"></script>': "",
        '</body>': "\n".join([inline("directory.js", "script"),
                              inline("viewer.js", "script"), "</body>"]),
    }
    for marker, content in replacements.items():
        if html.count(marker) != 1:
            raise ValueError(f"Expected a single {marker} in docs/index.html")
        html = html.replace(marker, content)
    return html


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    target = parser.add_mutually_exclusive_group(required=True)
    target.add_argument("--stdout", action="store_true")
    target.add_argument("--deploy", action="store_true", help="Replace index in the CI checkout only")
    args = parser.parse_args()
    if args.stdout:
        sys.stdout.buffer.write(bundle().encode("utf-8"))
    else:
        (DOCS / "index.html").write_text(bundle(), encoding="utf-8")
