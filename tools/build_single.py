"""Build the hosted self-contained index.html and the offline PC file ambarn.html."""
from pathlib import Path
import base64
import re
import sys


ROOT = Path(__file__).resolve().parent.parent


def read(relative: str) -> str:
    return (ROOT / relative).read_text(encoding="utf-8")


def bundle_module(code: str, variable: str) -> str:
    names = re.findall(r"(?m)^export\s+(?:async\s+)?(?:function|const|let|var|class)\s+([A-Za-z0-9_]+)", code)
    if not names:
        raise SystemExit(f"No exports found for {variable}")
    stripped = re.sub(r"(?m)^export\s+", "", code)
    return f"const {variable} = (() => {{\n{stripped}\nreturn {{ {', '.join(names)} }};\n}})();\n\n"


def data_uri(relative: str, mime: str) -> str:
    encoded = base64.b64encode((ROOT / relative).read_bytes()).decode("ascii")
    return f"data:{mime};base64,{encoded}"


def inline_assets(shell: str, css: str, js: str) -> str:
    font_uri = data_uri("fonts/bitcell_memesbruh03.ttf", "font/ttf")
    css = css.replace('url("../fonts/bitcell_memesbruh03.ttf")', f'url("{font_uri}")')
    brand_uri = data_uri("icons/icon-64.png", "image/png")
    html = shell.replace(
        '    <link rel="stylesheet" href="css/styles.css" />',
        "    <style>\n" + css + "\n    </style>"
    )
    html = html.replace('src="icons/icon-64.png"', f'src="{brand_uri}"')
    html = html.replace('    <script type="module" src="js/app.js"></script>\n', "")
    html = html.replace(
        "  </body>",
        "    <script>\n" + js + "\n    </script>\n  </body>"
    )
    if "<style>" not in html or "<script>" not in html:
        raise SystemExit("Failed to inline CSS or JS into the HTML shell")
    return html


def main() -> int:
    shell = read("tools/shell.html")
    css = read("css/styles.css")
    calc = bundle_module(read("js/calc.js"), "C")
    store = bundle_module(read("js/store.js"), "S")
    app = re.sub(r"(?m)^import\s+.*?;\s*$", "", read("js/app.js"))
    bundle = "/* Амбар v3 — single-file offline build. Sources: js/calc.js, js/store.js, js/app.js */\n" + calc + store + app

    hosted = inline_assets(shell, css, bundle)
    (ROOT / "index.html").write_text(hosted, encoding="utf-8", newline="\n")

    single = hosted
    single = re.sub(r'\s*<link rel="manifest" href="manifest\.webmanifest" />\n', "\n", single)
    single = re.sub(
        r'<link rel="icon"[^>]*>',
        f'<link rel="icon" type="image/png" sizes="32x32" href="{data_uri("icons/icon-32.png", "image/png")}" />',
        single,
        count=1,
    )
    single = re.sub(
        r'<link rel="apple-touch-icon"[^>]*>',
        f'<link rel="apple-touch-icon" sizes="180x180" href="{data_uri("icons/icon-180.png", "image/png")}" />',
        single,
        count=1,
    )
    single = single.replace('<html lang="ru" data-theme="light">', '<html lang="ru" data-theme="light" data-single-file="true">', 1)
    (ROOT / "ambarn.html").write_text(single, encoding="utf-8", newline="\n")

    print(f"index.html: {len(hosted.encode('utf-8')):,} bytes (self-contained hosted PWA shell)")
    print(f"ambarn.html: {len(single.encode('utf-8')):,} bytes (single offline file for PC)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
