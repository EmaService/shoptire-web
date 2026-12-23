# WEB-BRIEF06 — Equivalencias: coche nuevo con regla al piso

**Repo:** `/home/ema/shoptire-web` (VPS 62.169.16.78, usuario `ema`). **Archivo:** `app/equivalencias/DibujoLlanta.tsx` (mini-coche).
**Dibujos ya hechos (aprobados, NO rediseñar):** `docs/briefs/coches-equivalencias/sedan.svg` y `camioneta.svg`. Muestra de cómo se arman: `vista.html` en la misma carpeta (servirla con `python3 -m http.server`, no abrirla como archivo).
**No tocar:** `lib/medidas-equivalencia.ts`, la calculadora de meses, bots ni `.env`.

## Qué hacer
1. **Quitar el coche actual** y usar los dos SVG como componentes React (`CocheSedan`, `CocheCamioneta`), en línea, sin cargar imágenes externas.
2. **IDs únicos.** Los dos SVG usan los mismos ids de gradiente (`pintura`, `vidrio`, `bajos`, `sombra`) y hay 12 tarjetas por página. Ponles prefijo con `useId()`, o los colores fallan.
3. **Qué coche sale** (según la medida ORIGINAL, igual en todas las tarjetas):
   - Camioneta si el ancho es ≥ 235 y el perfil ≥ 60, o si el diámetro total es ≥ 700 mm.
   - Sedán en los demás casos.
4. **Datos de armado** (coordenadas del SVG, piso en y=212):

| | Centros de rueda | Radio | Parte baja de la carrocería (y) | Altura típica al piso |
|---|---|---|---|---|
| Sedán | (158,170) y (478,170) | 42 | 182 | 15.0 cm |
| Camioneta | (160,164) y (476,164) | 48 | 166 | 21.0 cm |

5. **Capas, de atrás hacia adelante:** línea de piso y sombra (fijas) → `<g id="carroceria">` → fantasma → ruedas → regla.
6. **Movimiento:** solo se mueve la carrocería. Desplazamiento = `cambioAlturaCocheMm × 1.5`, tope ±8 unidades, 0 si el cambio es < 1 mm. Más alto = hacia arriba.
7. **Ruedas fijas al piso.** Reusar el dibujo de rueda del perfil (banda, costado, rin de 5 rayos). Se quita el cambio de radio de ±4 px: las ruedas siempre del radio de la tabla.
8. **Fantasma:** solo el contorno del cuerpo (el `path` con `fill=pintura`), punteado, color de marca, 70 % de opacidad, en la posición original. No se dibuja si el desplazamiento es 0.
9. **Regla al piso** (nueva): flecha vertical doble, verde, a la mitad entre las ruedas, de la parte baja de la carrocería (ya movida) al piso.
10. **Textos (HTML debajo del dibujo, no dentro del SVG):**
    - Principal: "Tu coche queda **5 mm más bajo**" / "más alto" / "prácticamente igual".
    - Segundo renglón: "Del piso a tu coche: 15.0 cm → **14.5 cm**". Nuevo = altura típica + cambio en cm, con 1 decimal. Si es igual: "Del piso a tu coche: 15.0 cm, sin cambio".
    - Nota chica, una sola vez en la página: "Alturas aproximadas de un coche típico; el movimiento del dibujo está exagerado para que se note."
11. **Lupa del perfil:** con dos cifras ("26.5 mm") el texto se sale del círculo. Agrandar la lupa o achicar el texto para que quepa hasta "32.0 mm".

## Pruebas
1. `npx tsc --noEmit` y `npm run build` OK. `grep "Ã\|â€"` = 0. UTF-8 sin BOM.
2. Capturas a 375 px y en escritorio en `docs/capturas/brief06/`:
   - 205/55 R16 → 195/60 R16 (sedán, más alto) y → 225/50 R16 (igual: sin fantasma).
   - 265/70 R17 → 265/65 R17 (camioneta: 21.0 → 19.7 cm; lupa "26.5 mm" completa).
3. Revisar: ruedas completas y en el piso, colores bien en TODAS las tarjetas (no solo la primera), regla tocando carrocería y piso, nada cortado.

## Entrega
- Publica: build y `pm2 restart shoptire-web`, solo ese proceso.
- Commit: `feat(equivalencias): coche nuevo sedan/camioneta con regla al piso (WEB-BRIEF06)`. Sin push.
- **Agrega tu reporte al final** de `docs/HANDOFF.md`, sin sobrescribirlo: hash, capturas, tsc y build.
