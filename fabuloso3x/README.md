# Fabuloso 3X – "La tía costeña" (TikTok One)

Video vertical 100 % animado (Remotion + React, personajes 2D hechos en código), 1080x1920, 30 fps,
H.264 + AAC, ~37 s. Parodia costeña: Seño Mayo trapea UNA vez a las 8:00 a.m., llega la Tía Yoli
"de pasadita" y no se va porque la casa sigue oliendo rico. El chiste es la tía, no el producto.

## Estado

- `BORRADOR_sin_botella.mp4`: video completo (voces, música, efectos, subtítulos, claim) con un
  **marcador gris** donde va la botella. NO es para publicar.
- Falta **`fabuloso3x.png`** (foto REAL de la botella con el fondo quitado). La botella nunca se dibuja.

## Cómo generar el video final

1. Sube `fabuloso3x.png` a esta carpeta (`fabuloso3x/`) en la rama `claude/fabuloso-3x-tiktok-video-kuygze`
   (en GitHub: *Add file → Upload files*).
2. Ejecuta (o pídele a Claude que lo haga):

   ```bash
   bash fabuloso3x/tools/make.sh
   ```

   Sale `fabuloso3x/fabuloso3x_tia_costena.mp4` y `fabuloso3x/VERIFICACION.md`.
   Tarda unos 3–5 minutos.

## Piezas

| Archivo | Qué hace |
|---|---|
| `tools/guion.json` | Diálogos, voz de cada personaje y palabra clave en lila de cada subtítulo |
| `tools/voces.py` | Voces edge-tts (es-CO Salome = Mayo; Salome -20 Hz y +8 % = Yoli; es-CO Gonzalo = Miguelito), tiempos por palabra y volumen por frame para la boca. Si existe `voces/escenaN_personaje.mp3`, usa ese audio |
| `voces_tts/` | Voces ya generadas (caché, para que el final suene igual al borrador) |
| `tools/build.py` | Línea de tiempo de las 7 escenas, efectos (timbre, swoosh, dun dun, pajaritos…) y música tropical/champeta sintetizados por código (sin samples ni canciones), mezcla a -14 LUFS con la música ~20 dB bajo la voz |
| `tools/botella.py` | Recorta la foto real y le pone borde blanco tipo sticker (sin retocarla) |
| `src/` | Remotion: `Person.tsx` (Seño Mayo, Tía Yoli, Miguelito), `Set.tsx` (casa costeña), `Scenes.tsx` (las 7 escenas), `UI.tsx` (reloj, subtítulos, hook, claim + disclaimer, cierre) |
| `tools/verificar.py` | Revisa formato, duración, volumen, textos legales exactos, palabras prohibidas y exporta frames en 0.5/5/15/24/33 s con la zona segura marcada |

Licencias: todo el audio y la imagen (salvo la foto de la botella, que aporta la marca) se genera
en este repo. Fuente Montserrat (OFL). Emojis Noto Color Emoji (OFL).
