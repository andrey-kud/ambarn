"""Generate the 1200x630 Open Graph preview with the current pixel «А».

Usage: python tools/make_social_preview.py
"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parent.parent
FONT_PATH = ROOT / "fonts" / "bitcell_memesbruh03.ttf"
OUTPUT = ROOT / "docs" / "social-preview.png"

BACKGROUND = (135, 0, 71)
SHADOW = (95, 0, 51)
WHITE = (255, 255, 255)
SOFT_WHITE = (255, 235, 247)


def glyph_mask(letter: str, size: int, font_size: int) -> Image.Image:
    font = ImageFont.truetype(str(FONT_PATH), font_size)
    probe = Image.new("L", (size * 2, size * 2), 0)
    ImageDraw.Draw(probe).text((size, size), letter, font=font, fill=255, anchor="mm")
    bbox = probe.getbbox()
    if bbox is None:
        raise RuntimeError(f"Glyph {letter!r} is empty")
    return probe.crop(bbox)


def paste_masked(canvas: Image.Image, mask: Image.Image, xy: tuple[int, int], color) -> None:
    canvas.paste(color, xy, mask)


def main() -> None:
    width, height = 1200, 630
    canvas = Image.new("RGB", (width, height), BACKGROUND)

    # Large pixel «А» — the same letter as in the app icon.
    letter = glyph_mask("А", 760, 1100)
    target_height = 300
    scale = target_height / letter.height
    letter = letter.resize(
        (max(1, round(letter.width * scale)), target_height),
        Image.Resampling.LANCZOS,
    )
    x = (width - letter.width) // 2
    y = 54
    shadow_mask = Image.new("L", (width, height), 0)
    shadow_mask.paste(letter, (x + 9, y + 11))
    paste_masked(canvas, shadow_mask, (0, 0), SHADOW)
    white_mask = Image.new("L", (width, height), 0)
    white_mask.paste(letter, (x, y))
    paste_masked(canvas, white_mask, (0, 0), WHITE)

    draw = ImageDraw.Draw(canvas)
    title_font = ImageFont.truetype(str(FONT_PATH), 94)
    draw.text((width / 2, 448), "Амбар", font=title_font, fill=WHITE, anchor="mm")

    tag_font = ImageFont.truetype(str(FONT_PATH), 26)
    draw.text(
        (width / 2, 530),
        "ЗАПАСЫ · ОТЧЁТЫ · ЖУРНАЛ · РАСЧЁТ · ВЫДЕРЖКА",
        font=tag_font,
        fill=SOFT_WHITE,
        anchor="mm",
    )

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(OUTPUT, "PNG", optimize=True)
    print(f"social preview written to {OUTPUT}")


if __name__ == "__main__":
    main()
