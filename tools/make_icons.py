"""Generate app icons: pixel letter «А» in Bit Cell on the #870047 accent background."""
from pathlib import Path
import sys

from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "icons"
ACCENT = (135, 0, 71)
FONT_PATH = ROOT / "fonts" / "bitcell_memesbruh03.ttf"


def make_master() -> Image.Image:
    size = 1024
    font = ImageFont.truetype(str(FONT_PATH), 1200)
    probe = Image.new("L", (2048, 2048), 0)
    ImageDraw.Draw(probe).text((1024, 1024), "А", font=font, fill=255, anchor="mm")
    bbox = probe.getbbox()
    glyph = probe.crop(bbox)
    # Scale the glyph itself into a fixed box, then center its actual bounding box.
    max_side = 620
    scale = min(max_side / glyph.width, max_side / glyph.height)
    glyph = glyph.resize(
        (max(1, round(glyph.width * scale)), max(1, round(glyph.height * scale))),
        Image.Resampling.LANCZOS,
    )
    x = (size - glyph.width) // 2
    y = (size - glyph.height) // 2
    img = Image.new("RGB", (size, size), ACCENT)
    # Soft pixel shadow under the exactly centered glyph.
    shadow_mask = Image.new("L", (size, size), 0)
    shadow_mask.paste(glyph, (x + 10, y + 12))
    img.paste((95, 0, 51), (0, 0), shadow_mask)
    white_mask = Image.new("L", (size, size), 0)
    white_mask.paste(glyph, (x, y))
    img.paste((255, 255, 255), (0, 0), white_mask)
    return img


def main() -> int:
    if not FONT_PATH.exists():
        raise SystemExit(f"Bit Cell font not found: {FONT_PATH}")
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
    print("pixel letter A icons written to", OUT)
    return 0


if __name__ == "__main__":
    sys.exit(main())
