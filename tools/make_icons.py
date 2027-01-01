"""Build app icons from the provided pixel barn artwork (tools/source-icon.png)."""
from pathlib import Path
import sys

from PIL import Image


ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "icons"
SOURCE = ROOT / "tools" / "source-icon.png"
BACKGROUND = (247, 247, 248, 255)


def make_master() -> Image.Image:
    source = Image.open(SOURCE).convert("RGBA")
    bbox = source.getchannel("A").getbbox()
    cropped = source.crop(bbox)
    canvas = Image.new("RGBA", (1024, 1024), BACKGROUND)
    # Keep comfortable breathing room on all sides while making the barn prominent.
    max_side = 880
    scale = min(max_side / cropped.width, max_side / cropped.height)
    resized = cropped.resize(
        (max(1, round(cropped.width * scale)), max(1, round(cropped.height * scale))),
        Image.Resampling.LANCZOS,
    )
    x = (1024 - resized.width) // 2
    y = (1024 - resized.height) // 2
    canvas.alpha_composite(resized, (x, y))
    return canvas.convert("RGB")


def main() -> int:
    if not SOURCE.exists():
        raise SystemExit(f"Source icon not found: {SOURCE}")
    OUT.mkdir(parents=True, exist_ok=True)
    master = make_master()
    master.save(OUT / "icon-1024.png", optimize=True)
    for size, name in (
        (512, "icon-512.png"),
        (192, "icon-192.png"),
        (180, "icon-180.png"),
        (64, "icon-64.png"),
        (32, "icon-32.png"),
    ):
        master.resize((size, size), Image.Resampling.LANCZOS).save(OUT / name, optimize=True)
    print("icons from provided barn artwork written to", OUT)
    return 0


if __name__ == "__main__":
    sys.exit(main())
