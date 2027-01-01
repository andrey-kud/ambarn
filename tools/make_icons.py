"""Generate burgundy liquid-glass PWA / iOS icons for «Амбар» v2."""
from pathlib import Path
import math
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont


ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "icons"
SIZE = 1024


def gradient_background() -> Image.Image:
    y, x = np.mgrid[0:SIZE, 0:SIZE].astype(np.float32)
    t = ((x + y) / (2 * SIZE)).clip(0, 1)
    top = np.array([230, 112, 140], dtype=np.float32)
    mid = np.array([176, 43, 75], dtype=np.float32)
    bottom = np.array([92, 18, 42], dtype=np.float32)
    first = top[None, None, :] + (mid - top)[None, None, :] * (t * 2)[:, :, None]
    second = mid[None, None, :] + (bottom - mid)[None, None, :] * ((t - 0.5) * 2)[:, :, None]
    rgb = np.where(t[:, :, None] <= 0.5, first, second)

    # A soft luminous spot behind the glass pane.
    dist = np.sqrt((x - SIZE * 0.34) ** 2 + (y - SIZE * 0.28) ** 2) / (SIZE * 0.7)
    glow = np.clip(1 - dist, 0, 1) ** 2
    rgb = rgb + glow[:, :, None] * np.array([70, 44, 46], dtype=np.float32)[None, None, :]

    # Floating liquid bubbles.
    bubbles = [(835, 178, 138, 42), (162, 800, 190, 26), (875, 735, 115, 34), (250, 214, 82, 30), (765, 875, 72, 28)]
    for cx, cy, radius, alpha in bubbles:
        d = np.sqrt((x - cx) ** 2 + (y - cy) ** 2)
        inside = np.clip((radius - d) / 2.0, 0, 1)
        rim = np.exp(-((d - radius + 5) / 5.0) ** 2)
        rgb += inside[:, :, None] * np.array([80, 60, 68], dtype=np.float32)[None, None, :] * (alpha / 255.0)
        rgb += rim[:, :, None] * np.array([70, 75, 82], dtype=np.float32)[None, None, :]

    rgb = np.clip(rgb, 0, 255)
    rng = np.random.default_rng(11)
    rgb = np.clip(rgb + rng.normal(0, 0.9, rgb.shape[:2])[:, :, None], 0, 255).astype(np.uint8)
    return Image.fromarray(rgb, "RGB").convert("RGBA")


def rounded_mask(box, radius) -> Image.Image:
    mask = Image.new("L", (SIZE, SIZE), 0)
    d = ImageDraw.Draw(mask)
    d.rounded_rectangle(box, radius=radius, fill=255)
    return mask


def make_master() -> Image.Image:
    img = gradient_background()

    # Drop shadow under the glass pane.
    shadow = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow)
    sd.rounded_rectangle((176, 190, 848, 866), radius=230, fill=(38, 4, 17, 135))
    shadow = shadow.filter(ImageFilter.GaussianBlur(34))
    img.alpha_composite(shadow)

    # Frosted glass pane: translucent fill, bright rim and an upper sheen.
    pane_box = (156, 156, 868, 868)
    pane_mask = rounded_mask(pane_box, 238)
    pane = Image.new("RGBA", (SIZE, SIZE), (255, 238, 245, 58))
    img.alpha_composite(Image.composite(pane, Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0)), pane_mask))

    sheen = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    sh = ImageDraw.Draw(sheen)
    sh.ellipse((60, -150, 880, 480), fill=(255, 245, 249, 42))
    sheen.putalpha(Image.composite(sheen.getchannel("A"), Image.new("L", (SIZE, SIZE), 0), pane_mask))
    img.alpha_composite(sheen.filter(ImageFilter.GaussianBlur(24)))

    rim = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    rd = ImageDraw.Draw(rim)
    rd.rounded_rectangle(pane_box, radius=238, outline=(255, 248, 252, 150), width=10)
    rd.rounded_rectangle((180, 180, 844, 844), radius=218, outline=(255, 240, 247, 52), width=4)
    img.alpha_composite(rim)

    # Pixel letter with a soft offset shadow.
    font_path = ROOT / "fonts" / "PixelifySans-Variable.ttf"
    font = ImageFont.truetype(str(font_path), 520)
    try:
        font.set_variation_by_axes([700])
    except Exception:
        pass

    letter_mask = Image.new("L", (SIZE, SIZE), 0)
    ld = ImageDraw.Draw(letter_mask)
    ld.text((512, 492), "А", font=font, fill=255, anchor="mm")
    letter_shadow = Image.new("RGBA", (SIZE, SIZE), (65, 12, 32, 0))
    offset_mask = Image.new("L", (SIZE, SIZE), 0)
    offset_mask.paste(letter_mask, (10, 15))
    letter_shadow.putalpha(offset_mask.filter(ImageFilter.GaussianBlur(7)).point(lambda v: int(v * 0.55)))
    img.alpha_composite(letter_shadow)

    letter = Image.new("RGBA", (SIZE, SIZE), (255, 249, 252, 255))
    letter.putalpha(letter_mask)
    img.alpha_composite(letter)

    # A few tiny glints on the glass.
    glint = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glint)
    gd.ellipse((710, 240, 760, 290), fill=(255, 255, 255, 120))
    gd.ellipse((238, 700, 262, 724), fill=(255, 255, 255, 96))
    img.alpha_composite(glint.filter(ImageFilter.GaussianBlur(2)))
    return img.convert("RGB")


def main() -> int:
    OUT.mkdir(parents=True, exist_ok=True)
    master = make_master()
    master.save(OUT / "icon-1024.png", optimize=True)
    for size, name in ((512, "icon-512.png"), (192, "icon-192.png"), (180, "icon-180.png"), (32, "icon-32.png")):
        master.resize((size, size), Image.Resampling.LANCZOS).save(OUT / name, optimize=True)
    print("icons written to", OUT)
    return 0


if __name__ == "__main__":
    sys.exit(main())
