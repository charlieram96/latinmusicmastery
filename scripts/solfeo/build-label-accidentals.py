"""Build the three text accidentals with fonttools[woff] from the bundled font."""
from pathlib import Path
from fontTools.fontBuilder import FontBuilder
from fontTools.ttLib import TTFont
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.transformPen import TransformPen

folder = Path(__file__).resolve().parents[2] / 'public/fonts/notation'
source = TTFont(folder / 'bravura.woff2')
out = FontBuilder(1000, isTTF=True)
# SMuFL engraving glyph, printed height, baseline, side bearing, in thousandths of an em.
# The cross sits on the baseline. Taller signs extend above/below like a single sharp.
labels = {
    0x1D12A: (0xE263, 740, 0, 65),
    0x266E:  (0xE261, 1050, -155, 70),
    0x1D12B: (0xE264, 945, -65, 60),
}
glyphs = {'.notdef': TTGlyphPen(None).glyph()}
metrics = {'.notdef': (500, 0)}
cmap = {}
for code, (original, height, bottom, side) in labels.items():
    name = cmap[code] = f'u{code:04X}'
    key = source.getBestCmap()[original]
    shape = source['glyf'][key]
    scale = height / (shape.yMax - shape.yMin)
    pen = TTGlyphPen(None)
    transform = (scale, 0, 0, scale, side - scale*shape.xMin, bottom - scale*shape.yMin)
    source.getGlyphSet()[key].draw(TransformPen(pen, transform))
    glyphs[name] = pen.glyph()
    metrics[name] = (round((shape.xMax-shape.xMin)*scale) + 2*side, side)

out.setupGlyphOrder(list(glyphs))
out.setupCharacterMap(cmap)
out.setupGlyf(glyphs)
out.setupHorizontalMetrics(metrics)
out.setupHorizontalHeader(ascent=960, descent=-240)
out.setupNameTable({
    'familyName':'LMM Label Accidentals', 'styleName':'Regular',
    'fullName':'LMM Label Accidentals Regular', 'psName':'LMMLabelAccidentals-Regular',
    'uniqueFontIdentifier':'LMM Label Accidentals 1.0', 'version':'Version 1.0',
    'copyright':source['name'].getDebugName(0).split('\n\n')[0],
    'licenseDescription':source['name'].getDebugName(13),
    'licenseInfoURL':source['name'].getDebugName(14),
})
out.setupOS2(sTypoAscender=960, sTypoDescender=-240, usWinAscent=960, usWinDescent=240, sCapHeight=740)
out.setupPost()
out.font['head'].created = out.font['head'].modified = source['head'].created
out.font.recalcTimestamp = False
out.font.flavor = 'woff2'
target = folder / 'label-accidentals.woff2'
out.save(target)
check = TTFont(target)
assert set(check.getBestCmap()) == set(labels)
for code, (_, height, bottom, _) in labels.items():
    g = check['glyf'][check.getBestCmap()[code]]
    assert (g.yMin, g.yMax) == (bottom, bottom + height)
