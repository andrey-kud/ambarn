"""Repair the lowercase Cyrillic «й» glyph in the bundled Bit Cell font.

The original font had two serif-less «и» shapes for U+0438 and U+0439. This
script rebuilds U+0439 from uppercase «Й», scaled to lowercase «и» metrics, so
the breve is visible in headings and large labels.

Requires fontTools:
    python -m pip install fonttools
    python tools/fix_bitcell_y.py

The repository ships the already-repaired font; run this script only if you
replace it with a pristine copy of the original file.
"""

from pathlib import Path

from fontTools.misc.transform import Transform
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont


ROOT = Path(__file__).resolve().parent.parent
FONT_PATH = ROOT / "fonts" / "bitcell_memesbruh03.ttf"
LOWERCASE_Y = "afii10075"
UPPERCASE_YO = "afii10027"
LOWERCASE_I_ADVANCE = 384
LOWERCASE_I_HEIGHT = 320
UPPERCASE_HEIGHT = 448
UPPERCASE_WIDTH = 384


def main() -> None:
    font = TTFont(str(FONT_PATH))
    glyph_set = font.getGlyphSet()
    pen = TTGlyphPen(glyph_set)
    transform = Transform(
        LOWERCASE_I_HEIGHT / UPPERCASE_WIDTH,
        0,
        0,
        LOWERCASE_I_HEIGHT / UPPERCASE_HEIGHT,
        0,
        0,
    )
    glyph_set[UPPERCASE_YO].draw(TransformPen(pen, transform))
    font["glyf"][LOWERCASE_Y] = pen.glyph()
    font["hmtx"][LOWERCASE_Y] = (LOWERCASE_I_ADVANCE, 0)
    font.save(str(FONT_PATH))
    font.close()
    print(f"Rebuilt {LOWERCASE_Y} in {FONT_PATH}")


if __name__ == "__main__":
    main()
