# Shared Solfeo notation

All standalone rhythmic figures in lessons, tables and matching assessments use
`components/solfeo/rhythm-value-symbol.tsx`, in both learning modes and author/student views.
`RhythmValueSymbol` preserves the existing 80 × 52 viewport. `RhythmGlyph` accepts an
explicit baseline, size and optional head-center anchor for diagrams. Both support
0–3 augmentation dots. Indices 0–8 map whole through 256th notes and their rests.

The complete glyph outlines come from the bundled Bravura font; regenerate with
`node scripts/solfeo/extract-rhythm-symbols.cjs`. Keep scale uniform. Do not independently
stretch heads, stems or flags, or substitute generic Unicode music characters.

Existing engraved manual/PlaySense scores already use Bravura outlines with authored
staff positions, beams, accidentals and dots. Preserve their engraving geometry.
Handwriting practice intentionally uses simple centerline tracing gestures and must
not be converted to tracing typographic contours. Historical facsimiles remain original.

The approved duration tree and children's duration garden share this catalog.
The bilingual introduction is shared in `duration-introduction.tsx`; its displayed
row range matches each tree (32 in classic, 16 in children). Long explanations use
the content-sized document frame.
