# Solfeo Aplicado · video promocional (9:16)

Pieza de 60 s en español para redes (1080 × 1920, 60 fps): narrador, música original y
capturas reales de la plataforma. El resultado está en `dist/solfeo-aplicado-promo-9x16.mp4`
(H.264, 60,000 s, −14 LUFS, −1,5 dBTP) y la portada en `dist/solfeo-aplicado-promo-poster.jpg`.

Todo el video es código: una composición HTML que se recorre cuadro por cuadro, por lo que
cualquier texto, tiempo o color se puede cambiar y volver a renderizar con el mismo resultado.

## Estructura

| Carpeta | Contenido |
| --- | --- |
| `comp/` | La composición. `index.html` carga `js/timing.js` (el reloj: 95 BPM, compases y entradas del narrador), `js/core.js` (línea de tiempo, fondo, grano), `js/notation.js` (pentagramas con Bravura/SMuFL), `js/phone.js` y una escena por archivo en `js/scenes/`. |
| `comp/assets/ui/` | Capturas de la plataforma real (curso clásico e infantil) tomadas de una compilación local. |
| `comp/js/ui-data.js` | Medidas del DOM de esas pantallas (posición de cada nota, trazo de la clave, diagrama de marcación, mascota). Las capas animadas (nota que suena, trazo, mano del director) se dibujan con esos datos para coincidir con lo que dibuja la plataforma. |
| `render/render.cjs` | Renderizador: abre la composición en Chromium, llama a `window.__seek(t)` y guarda cada cuadro. |
| `audio/` | `src/` (música, tomas del narrador y la escala cantada del curso), `cues.json` (efectos declarados por las escenas) y `build_audio.py` (mezcla final). |
| `dist/` | Video final y portada (cuadro del título). |

## Volver a generar

Requiere Node con Playwright/Chromium, ffmpeg (con librubberband) y Python 3 con
`numpy scipy soundfile pyloudnorm`.

```bash
# 1. efectos de sonido declarados en las escenas -> audio/cues.json
node render/render.cjs --cues audio/cues.json
# 2. mezcla (música + narrador + voz cantada + efectos) -> audio/out/soundtrack.wav
python3 audio/build_audio.py
# 3. cuadros (3600 PNG) -> frames/
node render/render.cjs --out frames --fps 60 --workers 4
# 4. video (dos pasadas a 6 Mb/s: el grano de la imagen dispara el tamaño con CRF; así queda por debajo de 50 MB)
VF="scale=out_color_matrix=bt709:out_range=tv,format=yuv420p"
X="-c:v libx264 -preset slow -profile:v high -level 4.2 -b:v 6000k -maxrate 14000k -bufsize 28000k -x264-params keyint=120 -color_primaries bt709 -color_trc bt709 -colorspace bt709"
ffmpeg -framerate 60 -i frames/f_%05d.png -vf "$VF" $X -pass 1 -an -f mp4 /dev/null
ffmpeg -framerate 60 -i frames/f_%05d.png -i audio/out/soundtrack.wav -vf "$VF" $X -pass 2 \
  -c:a aac -b:a 256k -ar 48000 -movflags +faststart dist/solfeo-aplicado-promo-9x16.mp4
```

Vista previa en el navegador: servir `comp/` con cualquier servidor estático y abrir
`index.html?play=1` (o `?t=23.9` para un instante). Cuadros sueltos:
`node render/render.cjs --out /tmp/stills --still 12.5,23.9 --jpeg 90`.

## Guion (narrador)

1. Esto lo lees sin pensar. ¿Y esto?
2. *(la escala de do mayor, cantada, ilumina el pentagrama)*
3. Solfeo Aplicado. Aprende a leer la música como lees las palabras.
4. Escucha cada nota mientras se ilumina en la partitura.
5. Traza cada signo con tu dedo.
6. Marca el compás y siente el pulso.
7. Y ponte a prueba con quizzes y exámenes.
8. Diez módulos. Más de ciento treinta clases. Desde cero.
9. Y para los más pequeños: Solfeo Infantil. Aprender jugando.
10. Y un día, sin darte cuenta… *(sol, la, si, do)* …ya lees música.
11. Solfeo Aplicado, de Latin Music Mastery. Empieza hoy.

## Origen de los materiales

- **Pantallas:** capturas de la plataforma (Lección 8 del repertorio, trazado de la clave de sol 1.3,
  marcación 2.4, quiz 1.2, lección y quiz infantil 1.1). Las cifras «10 módulos · 132 clases» son las del curso.
- **Voz cantada:** grabación del curso (escala de do mayor de Aurielle, 100 BPM), ajustada a 95 BPM sin cambiar la altura.
- **Música y narrador:** generados con modelos de IA (pista instrumental original y voz sintética en español).
  Antes de publicar conviene confirmar que las condiciones de uso de esos servicios cubren el uso comercial previsto.
- **Efectos de sonido:** sintetizados en `audio/build_audio.py`.
- **Tipografías:** Big Shoulders, Instrument Serif, Hanken Grotesk, DM Mono, Fredoka, Nunito, Inter (SIL OFL) y Bravura/Academico (SIL OFL).
