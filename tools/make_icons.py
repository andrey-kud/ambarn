"""Generate the PWA / iOS icons for «Амбар»."""
from pathlib import Path
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont


ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "icons"
SIZE = 1024


def background() -> Image.Image:
    y, x = np.mgrid[0:SIZE, 0:SIZE].astype(np.float32)
    cx, cy = SIZE * 0.5, SIZE * 0.42
    dist = np.sqrt((x - cx) ** 2 + (y - cy) ** 2) / (SIZE * 0.74)
    glow = np.clip(1.0 - dist, 0.0, 1.0) ** 1.7
    base = np.array([15, 11, 8], dtype=np.float32)
    warm = np.array([45, 29, 18], dtype=np.float32)
    rgb = base[None, None, :] + (warm - base)[None, None, :] * glow[:, :, None]
    # A faint copper light coming from the top right.
    dx, dy = SIZE * 0.83, SIZE * 0.12
    d2 = np.sqrt((x - dx) ** 2 + (y - dy) ** 2) / (SIZE * 0.62)
    spill = np.clip(1.0 - d2, 0.0, 1.0) ** 2.2
    rgb += np.array([64, 33, 14], dtype=np.float32)[None, None, :] * spill[:, :, None] * 0.55
    rgb = np.clip(rgb, 0, 255).astype(np.uint8)
    # A tiny bit of noise keeps the gradient from banding.
    rng = np.random.default_rng(7)
    noise = rng.normal(0, 1.1, rgb.shape[:2])
    rgb = np.clip(rgb.astype(np.float32) + noise[:, :, None], 0, 255).astype(np.uint8)
    return Image.fromarray(rgb, "RGB")


def copper_gradient(size: tuple[int, int]) -> Image.Image:
    """Vertical polished-copper gradient."""
    w, h = size
    top = np.array([238, 186, 137], dtype=np.float32)
    mid = np.array([200, 138, 90], dtype=np.float32)
    bottom = np.array([143, 82, 48], dtype=np.float32)
    ys = np.linspace(0, 1, h, dtype=np.float32)[:, None, None]
    first = top + (mid - top) * np.clip(ys * 2.0, 0, 1)
    second = mid + (bottom - mid) * np.clip((ys - 0.5) * 2.0, 0, 1)
    col = np.where(ys <= 0.5, first, second)
    arr = np.repeat(col, w, axis=1)
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), "RGB")


def make_master() -> Image.Image:
    img = background().convert("RGBA")
    overlay = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)

    # Soft shadow behind the emblem.
    shadow = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow)
    sd.ellipse((198, 200, 842, 844), fill=(0, 0, 0, 150))
    shadow = shadow.filter(ImageFilter.GaussianBlur(38))
    img.alpha_composite(shadow)

    cx = cy = SIZE // 2
    copper = (214, 158, 111, 255)
    copper_dim = (190, 132, 88, 150)
    # Outer and inner rings.
    draw.ellipse((cx - 352, cy - 352, cx + 352, cy + 352), outline=copper, width=15)
    draw.ellipse((cx - 318, cy - 318, cx + 318, cy + 318), outline=copper_dim, width=4)

    # Small rivets around the ring for a still-kettle feel.
    import math
    for i in range(12):
        a = math.radians(i * 30 + 15)
        px = cx + math.cos(a) * 375
        py = cy + math.sin(a) * 375
        draw.ellipse((px - 8, py - 8, px + 8, py + 8), fill=(210, 152, 104, 190))

    # Serif monogram.
    font_candidates = [
        Path(r"C:\Windows\Fonts\georgiab.ttf"),
        Path(r"C:\Windows\Fonts\georgia.ttf"),
        Path("/System/Library/Fonts/Supplemental/Georgia Bold.ttf"),
        Path("/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"),
    ]
    font = None
    for candidate in font_candidates:
        if candidate.exists():
            font = ImageFont.truetype(str(candidate), 470)
            break
    if font is None:
        font = ImageFont.load_default()

    mask = Image.new("L", (SIZE, SIZE), 0)
    md = ImageDraw.Draw(mask)
    md.text((cx, cy - 18), "А", font=font, fill=255, anchor="mm", stroke_width=1, stroke_fill=255)

    grad = copper_gradient((SIZE, SIZE))
    # Add a soft highlight across the letter.
    hl = Image.new("RGB", (SIZE, SIZE), (255, 225, 190))
    arr = np.asarray(grad).astype(np.float32)
    yy, xx = np.mgrid[0:SIZE, 0:SIZE].astype(np.float32)
    sheen = np.exp(-(((xx * 0.55 + yy * 0.83) - 520) / 170.0) ** 2)[:, :, None]
    arr = np.clip(arr + sheen * np.array([38, 28, 18], dtype=np.float32)[None, None, :], 0, 255).astype(np.uint8)
    grad = Image.fromarray(arr, "RGB")

    letter = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    letter.paste(grad, (0, 0), mask)
    # Inner shadow line under the letter.
    shadow_mask = mask.filter(ImageFilter.GaussianBlur(5))
    off = Image.new("L", (SIZE, SIZE), 0)
    off.paste(shadow_mask, (0, 5))
    shadow_tint = Image.new("RGBA", (SIZE, SIZE), (23, 13, 7, 0))
    shadow_tint.putalpha(off.point(lambda v: int(v * 0.55)))
    img.alpha_composite(shadow_tint)
    img.alpha_composite(letter)
    img.alpha_composite(overlay)
    return img.convert("RGB")


def main() -> int:
    OUT.mkdir(parents=True, exist_ok=True)
    master = make_master()
    master_path = OUT / "icon-1024.png"
    master.save(master_path, optimize=True)
    for size, name in ((512, "icon-512.png"), (192, "icon-192.png"), (180, "icon-180.png"), (32, "icon-32.png")):
        master.resize((size, size), Image.Resampling.LANCZOS).save(OUT / name, optimize=True)
    print("icons written to", OUT)
    return 0


if __name__ == "__main__":
    sys.exit(main())
