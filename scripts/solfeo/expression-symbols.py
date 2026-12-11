"""Compact written markings for the first column of expression reference tables."""
from html import escape
from pathlib import Path
from functools import lru_cache

@lru_cache(maxsize=None)
def ornament_symbol(term):
    if term=='Arpegio':
        return '<svg data-expression-symbol="true" data-ornament-symbol="true" viewBox="0 0 88 70" width="88" height="70" aria-hidden="true"><path d="M44 7 q-12 3 0 7 t0 7 t0 7 t0 7 t0 7 t0 7 t0 7" fill="none" stroke="currentColor" stroke-width="3"/></svg><span>Arpegio</span>'
    # SMuFL common ornaments: E560/E562, E566/E567/E56D.
    from fontTools.ttLib import TTFont
    from fontTools.pens.svgPathPen import SVGPathPen
    from fontTools.pens.boundsPen import BoundsPen
    codes={'Apoyatura':0xE562,'Acciaccatura':0xE560,'Trino · tr':0xE566,'Mordente inferior':0xE56D,'Mordente superior':0xE56C,'Grupeto':0xE567,'Arpegio':0xEAA9}
    font=TTFont(Path(__file__).resolve().parents[2]/'ios/Packages/LMMKit/Sources/NotationEngraving/Resources/Bravura.otf')
    glyphs=font.getGlyphSet();glyph=glyphs[font.getBestCmap()[codes[term]]]
    pen=SVGPathPen(glyphs);glyph.draw(pen)
    bounds=BoundsPen(glyphs);glyph.draw(bounds);x0,y0,x1,y1=bounds.bounds
    scale=56/max(x1-x0,y1-y0)
    x=44-(x0+x1)*scale/2;y=35+(y0+y1)*scale/2
    drawing=f'<path d="{pen.getCommands()}" transform="translate({x} {y}) scale({scale} {-scale})"/>'
    return f'<svg data-expression-symbol="true" data-ornament-symbol="true" viewBox="0 0 88 70" width="88" height="70" aria-hidden="true" fill="currentColor">{drawing}</svg><span>{escape(term.split(" · ")[0])}</span>'



def marking_sample(term):
    if term in ('Apoyatura','Acciaccatura','Trino · tr','Mordente inferior','Mordente superior','Grupeto','Arpegio'):
        return ornament_symbol(term)
    label = term.split(' · ', 1)[-1]
    shapes = {
        '· · staccato': '<circle cx="44" cy="9" r="2.4"/>',
        'Cuña · staccatissimo': '<path d="M41 4 L47 4 L44 15 Z"/>',
        '— · tenuto': '<path d="M38 9 H50" fill="none" stroke="currentColor" stroke-width="2"/>',
        '> · acento': '<path d="M35 4 L53 9 L35 14" fill="none" stroke="currentColor" stroke-width="1.6"/>',
        '^ · marcato': '<path d="M39 14 L44 4 L49 14" fill="none" stroke="currentColor" stroke-width="1.6"/>',
    }
    if term in shapes:
        notes = '<ellipse cx="44" cy="41" rx="5.5" ry="3.8" transform="rotate(-18 44 41)"/><path d="M49 40 V21" fill="none" stroke="currentColor" stroke-width="1.3"/>'
        drawing = shapes[term] + notes
    elif term in ('Ligadura de articulación', 'Ligadura de articulación y ejecución legato', 'Portato'):
        drawing = '<path d="M12 16 Q44 -3 76 16" fill="none" stroke="currentColor" stroke-width="1.5"/>'
        for x in (16,44,72):
            drawing += f'<ellipse cx="{x}" cy="44" rx="5.5" ry="3.8" transform="rotate(-18 {x} 44)"/><path d="M{x+5} 43 V28" fill="none" stroke="currentColor" stroke-width="1.3"/>'
            if term == 'Portato': drawing += f'<circle cx="{x+5}" cy="22" r="2"/>'
    elif term.startswith('𝄐'):
        drawing = '<path d="M26 32 Q44 2 62 32" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="44" cy="29" r="3"/>'
    elif term.startswith('Coma de respiración'):
        drawing = '<path d="M42 15 Q53 17 40 29 Q46 21 42 21 Z"/>'
        label = 'Coma de respiración'
    elif term.startswith('Cesura'):
        drawing = '<path d="M34 32 L44 14 M44 32 L54 14" fill="none" stroke="currentColor" stroke-width="2.5"/>'
        label = 'Cesura'
    else:
        # Words such as legato, dolce and morendo ARE the written marking.
        parts = term.split(' · ', 1)
        return '<span data-expression-word="true">'+escape(parts[0])+'</span>' + ('<span>'+escape(parts[1])+'</span>' if len(parts)>1 else '')
    return f'<svg data-expression-symbol="true" viewBox="0 0 88 54" width="88" height="54" aria-hidden="true" fill="currentColor">{drawing}</svg><span>{escape(label)}</span>'
