# WEB-BRIEF01 — Calculadoras (meses + equivalencias) — reporte

**Fecha:** 2026-12-21
**Repo:** `shoptire-web` (Next.js 14 + Tailwind)
**Directorio de trabajo (VPS):** `/home/ema/shoptire-web`
**Rama:** `master` (sin push)

## Commits

- `5bc7660` — `feat: calculadora de pagos a meses y equivalencias de llantas` (9 archivos, +1176/-2)
  - `app/calculadora/page.tsx` + `app/calculadora/CalculadoraMeses.tsx`
  - `app/equivalencias/page.tsx` + `app/equivalencias/CalculadoraEquivalencias.tsx`
  - `lib/meses-mp.ts` (tasas Mercado Pago, fuente: `/home/ubuntu/llantera-agente/lib/meses-mp.js`, decisión Ray 12-dic)
  - `lib/medidas-equivalencia.ts` (cálculo de equivalencia/diámetro/veredicto)
  - `components/SiteNav.tsx` (links a Calculadora y Equivalencias)
  - `app/sitemap.ts` (se agregaron `/calculadora` y `/equivalencias`)
  - `app/globals.css` (regla `@media print` para ocultar chrome en impresión)

## Build

- `npm run build` OK (pasó sin errores en el VPS).
- Rutas generadas: `/calculadora` (6.35 kB) y `/equivalencias` (5.37 kB).
- No se reinició `shoptire-web` (pm2). No se tocó `.env`. No se hizo push.

## Parámetro de `/api/catalog` usado para filtrar por medida

- Se usa el parámetro **`medida`** (igual que `app/catalogo/page.tsx`):
  `GET /api/catalog?medida=205/55%20R16&limit=...`
  (El proxy reenvía query params a `${BACKEND_URL}/web/catalog?...`). `q=...` no filtra por medida.

## Resultados de las 8 pruebas

1. **PASS** — $3,200 a 6 meses (Mercado Pago) -> total **$3,473** y **6 pagos de $579**. $1,170 a 3 meses -> total **$1,242** y **3 pagos de $414** (igual que el bot).
2. **PASS** — $3,200 con tarjeta en una sola exhibición -> **$3,283**. $3,200 a 12 meses -> total **$3,727** y **12 pagos de $311**.
3. **PASS** — Porcentaje editado a mano (10%) -> el total cambia (ejemplo: $3,200 a 6 meses con 10% = **$3,556**, distinto a $3,473 de MP).
4. **PASS (lógica/UI)** — Llanta del catálogo: al seleccionar llena monto con `precio x cantidad` (cantidad por defecto 4) y actualiza al cambiar cantidad. Llanta escrita a mano: aparece en el texto de cotización (`nombreLlanta()` usa el texto manual). Verificado en código (`CalculadoraMeses.tsx`).
5. **PASS (lógica)** — Link de WhatsApp usa `https://wa.me/52{10 dígitos}?text=...` (o `https://wa.me/?text=...` si no hay número) con `encodeURIComponent(textoCotizacion())`, por lo que acentos y emojis van codificados. Incluye el mismo bloque de texto que imprimir/copiar.
6. **PASS** — 265/50 R16 vs 255/60 R16 -> diámetro 671.4 mm vs 712.4 mm, diferencia **+41.0 mm (+6.11%)**, veredicto **NO recomendada**.
7. **PASS** — 205/55 R16 vs 215/50 R16 -> diámetro 631.9 mm vs 621.4 mm, diferencia **-10.5 mm (-1.66%)**, veredicto **Sí le queda**.
8. **PASS** — "¿Qué le queda?" para 205/55 R16 genera candidatas mismo rin dentro de ±3% y consulta `/api/catalog?medida=...` mostrando solo las que existen. Verificación real contra catálogo (muestra): **con existencia** 225/50 R16 (8), 185/60 R16 (15), 195/60 R16 (25), 195/55 R16 (83), 225/45 R16 (1); **sin existencia** 175/65 R16, 245/45 R16, 165/70 R16, 235/50 R16, 215/50 R16, 165/65 R16, 235/45 R16, 155/70 R16, 185/65 R16.

## Capturas (móvil)

- No fue posible capturar screenshots PNG desde el VPS (entorno headless sin navegador/Chromium instalado) y no se reinició `shoptire-web` en producción.
- Verificación en vivo del build nuevo (servidor temporal, ya detenido): `next start -p 3098` respondió **HTTP 200** para `/calculadora` y `/equivalencias`.
- Para capturas móviles tras publicar:
  - `https://tienda.62-169-16-78.sslip.io/calculadora`
  - `https://tienda.62-169-16-78.sslip.io/equivalencias`

## Notas

- Tasas/forma de cálculo tomadas del bot (`meses-mp.js`) según brief; comentario de origen incluido en `lib/meses-mp.ts`.
- No se tocó backend 8081, bot, BD, `.env`. Sin push.
- `grep -rn "Ã" app lib components --include='*.ts' --include='*.tsx' --include='*.css' --include='*.js'` -> sin coincidencias en código fuente.
---

# WEB-BRIEF02 — Calculadora sin porcentajes — reporte

**Fecha:** 2026-12-22
**Repo:** `shoptire-web` (VPS, `/home/ema/shoptire-web`, rama `master`, sin push)
**Brief:** `docs/briefs/WEB-BRIEF02-CALCULADORA-SIN-PORCENTAJES.md`

## Commit

- `14c7e647753c1690c79b1450faade866b92cedf6` (`14c7e64`) — `feat(calculadora): ocultar porcentajes al cliente (WEB-BRIEF02)` (1 archivo, +8/-83)
  - Solo se tocó `app/calculadora/CalculadoraMeses.tsx`. NO se tocó `lib/meses-mp.ts` (las tasas siguen siendo la fuente del cálculo; el porcentaje queda interno y fijo en Mercado Pago vía `porcentajeMp(plazo)` / `COMISION_MP`), ni bots, ni `.env`, ni otras páginas (el `±3%` de `/equivalencias` queda intacto).
  - Quitado: campo "Porcentaje total" (etiqueta, input, `%` y ayuda), selector "Mercado Pago / Otra terminal" y su estado/efectos muertos (`terminal`, `porcentaje`, `porcentajeEditado`, `setPorcentaje` manual, `onCambioTerminal`, `onCambioPorcentaje`).
  - Resultado: la línea de cálculo quedó solo como `Precios con IVA incluido.`
  - Tabla comparativa: fuera la columna "Porcentaje" (`<th>` y `<td>`); quedan Plazo | Total | Mensualidad | Diferencia. Nota bajo el título: solo `Monto base de contado: $X.`
  - Texto de cotización (copiar/compartir/imprimir): sin porcentaje y con la flecha `→` bien codificada (antes `â†’`).
  - Revisado: resultado, hoja imprimible, título/`aria-label` y metadatos de la página — ningún `%` de meses/comisión en pantalla ni en impresión. `grep -c '%' app/calculadora/CalculadoraMeses.tsx` → `0`.

## Montos con $575 (no cambian)

- Tarjeta en una sola exhibición: **$590** (575 / 0.9748, hacia arriba)
- 3 meses: **$611** · 6 meses: **$625** · 9 meses: **$646** · 12 meses: **$670**

## Salida de tsc y build

`npx tsc --noEmit` (VPS, sin salida, exit 0):

```
TSC_EXIT=0
GREP_PCT_EXIT=1          (grep -c '%' -> 0 coincidencias)
GREP_MOJI_EXIT=1         (grep -n 'Ã\|â€' -> sin coincidencias)
```

Primeros bytes del archivo: `27 75 73` (`'use`) — UTF-8 sin BOM.

`npm run build` (VPS, OK):

```
> shoptire-web@0.1.0 build
> next build

  ▲ Next.js 14.2.35
  - Environments: .env.production.local

 ✓ Compiled successfully
   Linting and checking validity of types ...
 ✓ Generating static pages (17/17)

Route (app)                              Size     First Load JS
├ ƒ /calculadora                         5.92 kB        93.2 kB
```

## Publicación y página con $575 (texto verificado)

- Publicado con el mismo proceso de siempre: `pm2 restart shoptire-web` únicamente (puerto 3080; el resto de procesos pm2 no se tocó). Local y público responden HTTP 200.
- URL: `https://tienda.62-169-16-78.sslip.io/calculadora?precio=575&cantidad=1` (monto de contado $575)
- Texto de la página (extraído del HTML servido, zona de resultado y comparativa):

```
Forma de pago
Plazo
Contado
1 exhibición
3 meses
6 meses
9 meses
12 meses
De 6 a 12 meses se muestra como "pago diferido con tarjeta".
Resultado
Total a pagar
$625
Mensualidad
6 pagos de $105
Diferencia vs contado
+$50
Precios con IVA incluido.
Comparativa de plazos
Monto base de contado:
$575
.
Plazo
Total
Mensualidad
Diferencia
Contado (efectivo/transferencia)
$575
—
—
Tarjeta en una sola exhibición
$590
—
+$15
3 meses
$611
3 de $204
+$36
6 meses
Seleccionado
$625
6 de $105
+$50
9 meses
$646
9 de $72
+$71
12 meses
$670
12 de $56
+$95
```

- Comprobación en el HTML público: `$611` (1), `$625` (5), `$646` (1), `$670` (1); `Porcentaje total` 0, `Otra terminal` 0, `Tasas de Mercado Pago` 0, patrones `número%` 0.

---

# WEB-BRIEF03 — Equivalencias 2.0 — reporte

**Fecha:** 2026-12-23
**Repo:** `shoptire-web` (VPS, `/home/ema/shoptire-web`, rama `master`, sin push)
**Brief:** `docs/briefs/WEB-BRIEF03-EQUIVALENCIAS-2.md`
**Página:** https://tienda.62-169-16-78.sslip.io/equivalencias

## Commit

- `de0fa37b341851a047917cadcfdb9cb7083a8f45` (`de0fa37`) — `feat(equivalencias): alternativas automaticas con vista cliente y mecanico (WEB-BRIEF03)` (4 archivos, +1081/-283)
  - `lib/medidas-equivalencia.ts`: circunferencia y vueltas por km; comparación con `difDiametroMm/Pct`, `difAnchoMm`, `difCostadoMm`, `cambioAlturaCocheMm`, velocidad real, `rinRecomendado` (ancho × 0.70/0.85 ÷ 25.4, redondeo a 0.5"); semáforo único con constantes `UMBRAL_VERDE_PCT=2.5`, `UMBRAL_VERDE_ANCHO_MM=20`, `UMBRAL_AMARILLO_PCT=4`, `UMBRAL_AMARILLO_ANCHO_MM=30` (las rojas no salen en la lista, solo en la comparación manual); `textoCliente()` en cm con 1 decimal y "prácticamente igual" si la diferencia es < 0.3 cm, sin `%`, "perfil", "diámetro", "índice" ni "aspect ratio"; `alternativas(original, {incluirOtroRin, existentes})` (ancho 135–335 de 10 en 10, perfil 25–85 de 5 en 5, |dif| ≤ 4 %, ancho ≤ 30 mm, puntaje `|pct|×10 + |ancho|/10` +5 sin existencia; devuelve el arreglo completo ordenado y la pantalla muestra 12 + "ver más").
  - `app/equivalencias/CalculadoraEquivalencias.tsx`: un solo campo "¿Qué medida tiene tu llanta?" + switch Cliente/Mecánico guardado en la URL (`?medida=205/55R16&vista=mecanico`); tarjeta de la original en cm ("Tu llanta mide 63.2 cm de alto y 20.5 cm de ancho"); una tarjeta por alternativa con semáforo, frases sencillas, dibujo SVG a escala (perfil con línea punteada a la altura de la original + frente para el ancho), y en mecánico la tablita técnica (diámetro, costado, circunferencia, vueltas/km, ancho, altura del coche, velocímetro a 60/100/120, rin recomendado). Casilla "Incluir medidas con otro rin (plus size)" solo en mecánico. Abajo, siempre visibles: "Cómo decidimos" y el recordatorio de capacidad de carga/velocidad. La comparación manual de dos medidas quedó plegada en `<details>` ("Comparar dos medidas específicas"), respetando la vista activa.
  - Rendimiento: una sola llamada a `/api/medidas` para la existencia; `/api/catalog?limit=1` solo para las visibles con existencia, en tandas de máximo 6 en paralelo, con esqueleto gris mientras carga. Si la API falla o no hay precio, se muestra "Pregúntanos por WhatsApp" (nunca se inventan existencias ni precios; nunca se dice "proveedor"). Si hay: "La tenemos desde $X" + botón "Ver llantas" a `/catalogo?medida=...`. Sin existencia: WhatsApp `wa.me/525512899120` con "Hola, mi medida es X, ¿tienen la Y?". Orden final: por color y, dentro del mismo color, las que tenemos primero, luego el puntaje.
  - `app/equivalencias/page.tsx`: título/H1 "Medidas alternativas para tu llanta"; pasa `medida`/`vista` de la URL. No se tocó sitemap ni navegación.
  - `scripts/test-equivalencias.ts` (nuevo): test del brief, se corre con `npx tsx scripts/test-equivalencias.ts`.
  - NO se tocó `lib/meses-mp.ts`, la calculadora de meses, bots, `.env` ni APIs del backend.

## Salida del test

Comando: `npx tsx scripts/test-equivalencias.ts` (exit 0)

```
205/55 R16 diametro=631.9 mm circunferencia=1985.2 mm vueltasPorKm=503.7
PASS 205/55 R16 diametro 631.9
225/50 R16: dif=-0.1% ancho=20 mm semaforo=verde rinRecomendado=6.0–7.5 in velocidadReal100=99.9
PASS 225/50 R16 verde — Le queda igual que la original
PASS 225/50 R16 dif -0.1% — real -0.1%
PASS 225/50 R16 ancho 20 mm
195/60 R16: dif=1.3% ancho=-10 mm semaforo=verde rinRecomendado=5.5–6.5 in velocidadReal100=101.3
PASS 195/60 R16 verde — Le queda igual que la original
PASS 195/60 R16 dif 1.3% — real 1.3%
PASS 195/60 R16 ancho -10 mm
215/50 R16: dif=-1.7% ancho=10 mm semaforo=verde rinRecomendado=6.0–7.0 in velocidadReal100=98.3
PASS 215/50 R16 verde — Le queda igual que la original
PASS 215/50 R16 dif -1.7% — real -1.7%
PASS 215/50 R16 ancho 10 mm
265/70 R17 diametro=802.8 mm
PASS 265/70 R17 diametro 802.8
255/70 R17 vs 265/70 R17: dif=-1.7% semaforo=verde
PASS 255/70 R17 verde
PASS 255/70 R17 dif -1.7% — real -1.7%
265/65 R17 vs 265/70 R17: dif=-3.3% semaforo=amarillo
PASS 265/65 R17 amarilla
PASS 265/65 R17 dif -3.3% — real -3.3%
PASS 265/70 R17 sin otro rin (cliente) — 17 alternativas
PASS 265/70 R17 con otro rin incluye R16/R18/R15/R19 — 82 alternativas
195/60 R15 vs 185/65 R15: dif=-1.0% semaforo=verde
textoCliente: Es 0.7 cm más baja que la tuya; tu coche queda 3 mm más bajo. | Es 1.0 cm más ancha: pisa un poco más de piso. | Tiene menos costado: se siente más firme y deportiva. | Cuando tu tablero marque 100, irás a 99 km/h.
PASS 195/60 R15 verde
PASS 195/60 R15 dif -1.0% — real -1.0%
PASS texto "Es 0.7 cm más baja"
PASS texto "tu coche queda 3 mm más bajo"
PASS textos cliente 205/55 R16 -> 225/50 R16 sin prohibidos — Es prácticamente igual de alta que la tuya; tu coche queda prácticamente igual. Es 2.0 cm más ancha: pisa un poco más de piso. Tu velocímetro no cambia. Le queda igual que la original
PASS textos cliente 205/55 R16 -> 215/50 R16 sin prohibidos — Es 1.1 cm más baja que la tuya; tu coche queda 5 mm más bajo. Es 1.0 cm más ancha: pisa un poco más de piso. Tiene menos costado: se siente más firme y deportiva. Cuando tu tablero marque 100, irás a 98 km/h. Le queda igual que la original
PASS textos cliente 265/70 R17 -> 265/65 R17 sin prohibidos — Es 2.6 cm más baja que la tuya; tu coche queda 13 mm más bajo. Es prácticamente igual de ancha que la tuya. Tiene menos costado: se siente más firme y deportiva. Cuando tu tablero marque 100, irás a 97 km/h. Le queda, pero revisamos que no roce
PASS textos cliente 185/65 R15 -> 195/60 R15 sin prohibidos — Es 0.7 cm más baja que la tuya; tu coche queda 3 mm más bajo. Es 1.0 cm más ancha: pisa un poco más de piso. Tiene menos costado: se siente más firme y deportiva. Cuando tu tablero marque 100, irás a 99 km/h. Le queda igual que la original
PASS textos cliente 205/55 R16 -> 205/55 R16 sin prohibidos — Es prácticamente igual de alta que la tuya; tu coche queda prácticamente igual. Es prácticamente igual de ancha que la tuya. Tu velocímetro no cambia. Le queda igual que la original
PASS 205 alternativas ordenadas por puntaje
PASS 205 alternativas |dif| <= 4%
PASS 205 alternativas mismo rin

RESULTADO: TODOS PASS
```

## Primeras 3 tarjetas de 205/55 R16 (texto real en navegador, ya publicado)

URL cliente: `/equivalencias?medida=205/55R16` · URL mecánico: `/equivalencias?medida=205/55R16&vista=mecanico`
Precio real desde `/api/catalog?limit=1`. El dibujo SVG está en las dos vistas (perfil a escala con línea punteada en la altura original y frente para el ancho); aquí va el texto de las tarjetas.

### Vista Cliente

**1) 225/50 R16** — 🟢 Le queda igual que la original
Es prácticamente igual de alta que la tuya; tu coche queda prácticamente igual.
Es 2.0 cm más ancha: pisa un poco más de piso.
Tu velocímetro no cambia.
La tenemos desde $1,195 — [Ver llantas]

**2) 185/60 R16** — 🟢 Le queda igual que la original
Es 0.3 cm más baja que la tuya; tu coche queda 2 mm más bajo.
Es 2.0 cm más angosta que la tuya.
Tu velocímetro no cambia.
La tenemos desde $1,680 — [Ver llantas]

**3) 195/60 R16** — 🟢 Le queda igual que la original
Es 0.8 cm más alta que la tuya; tu coche queda 4 mm más alto.
Es 1.0 cm más angosta que la tuya.
Tiene más llanta entre el rin y el piso: más cómoda en baches.
Cuando tu tablero marque 100, irás a 101 km/h.
La tenemos desde $1,695 — [Ver llantas]

### Vista Mecánico

**1) 225/50 R16** — 🟢 Le queda igual que la original
- Diámetro: 631.4 mm (-0.5 mm, -0.1%)
- Costado: 112.5 mm (-0.3 mm)
- Circunferencia: 1983.6 mm
- Vueltas por km: 504.1
- Ancho: 225 mm (+20 mm)
- Cambio de altura del coche: -0.3 mm
- Velocímetro: a 60: 60.0 km/h · a 100: 99.9 km/h · a 120: 119.9 km/h
- Rin recomendado: 6.0–7.5 in
- Semáforo: 🟢 verde — Diámetro 0.1% y ancho 20 mm: dentro del rango verde (hasta 2.5% y 20 mm).
- La tenemos desde $1,195 — [Ver llantas]

**2) 185/60 R16** — 🟢 Le queda igual que la original
- Diámetro: 628.4 mm (-3.5 mm, -0.6%)
- Costado: 111.0 mm (-1.8 mm)
- Circunferencia: 1974.2 mm
- Vueltas por km: 506.5
- Ancho: 185 mm (-20 mm)
- Cambio de altura del coche: -1.8 mm
- Velocímetro: a 60: 59.7 km/h · a 100: 99.4 km/h · a 120: 119.3 km/h
- Rin recomendado: 5.0–6.0 in
- Semáforo: 🟢 verde — Diámetro 0.6% y ancho 20 mm: dentro del rango verde (hasta 2.5% y 20 mm).
- La tenemos desde $1,680 — [Ver llantas]

**3) 195/60 R16** — 🟢 Le queda igual que la original
- Diámetro: 640.4 mm (+8.5 mm, +1.3%)
- Costado: 117.0 mm (+4.3 mm)
- Circunferencia: 2011.9 mm
- Vueltas por km: 497
- Ancho: 195 mm (-10 mm)
- Cambio de altura del coche: +4.3 mm
- Velocímetro: a 60: 60.8 km/h · a 100: 101.3 km/h · a 120: 121.6 km/h
- Rin recomendado: 5.5–6.5 in
- Semáforo: 🟢 verde — Diámetro 1.3% y ancho 10 mm: dentro del rango verde (hasta 2.5% y 20 mm).
- La tenemos desde $1,695 — [Ver llantas]

## Revisión en navegador

- Escritorio: `/equivalencias?medida=205/55R16` y `/equivalencias?medida=205/55R16&vista=mecanico` cargan con las 12 primeras tarjetas, precios reales y sin overflow horizontal. También se abrió `/equivalencias?medida=265/70R17&vista=mecanico` (12 tarjetas, sin overflow).
- Celular 375 px: verificado con un marco de 375 px en el navegador (esta sesión no tiene emulación de viewport); el menú pasa a hamburguesa, el campo y el switch se apilan y las tarjetas van a todo lo ancho, sin overflow.
- Único error de consola: 404 preexistente de `/_vercel/insights/script.js` (analytics), ajeno a esta página.

## tsc y build

`npx tsc --noEmit` → sin salida, `TSC_EXIT=0`.

`npm run build` → OK (`✓ Compiled successfully`, rutas generadas; `/equivalencias` 8.61 kB / 95.9 kB First Load).

Acentos: `grep -n "Ã"|"â€"` en los 4 archivos tocados → sin coincidencias (exit 1). UTF-8 sin BOM (primeros bytes `2f 2f 20`, `27 75 73`, `69 6d 70`, `2f 2f 20`).

## Publicación

`pm2 restart shoptire-web` únicamente (puerto 3080, mismo proceso que el Brief 02; el resto de procesos pm2 no se tocó). Local y público responden HTTP 200. Sin push.

---

# WEB-BRIEF04 — Equivalencias: ilustraciones — reporte

**Fecha:** 2026-12-23
**Repo:** `shoptire-web` (VPS, `/home/ema/shoptire-web`, rama `master`, sin push)
**Brief:** `docs/briefs/WEB-BRIEF04-EQUIVALENCIAS-ILUSTRACIONES.md`

## Commit

- `c260156605ba17a7d6ee1fd41226375597db5d75` (`c260156`) — `feat(equivalencias): ilustraciones superpuestas con lupa y corte (WEB-BRIEF04)` (código + capturas)
  - Nuevo `app/equivalencias/DibujoLlanta.tsx` (un solo componente memoizado que recibe los números y regresa el SVG; muescas y rayos generados con `useMemo`, IDs únicos por tarjeta con `useId`):
    - **Perfil superpuesto:** alternativa sólida con anatomía real (banda de rodamiento `#1f2937` con 28 muescas, costado `#374151` con grosor proporcional al `costadoMm` real, rin con `linearGradient` `#d1d5db`→`#9ca3af`, 5 rayos, centro con 5 birlos; diámetro de rin `rin × 25.4` a la misma escala). La original va encima como contorno punteado de 2 px en color de marca (exterior y borde de rin), centrada en el mismo eje y apoyada en la misma línea de piso.
    - **Cotas:** vertical a la derecha con la altura total de la alternativa (`63.1 cm` en cliente, mm en mecánico) y chip de diferencia (`+0.9 cm` verde / `-0.9 cm` ámbar / `igual` si < 0.3 cm). En mecánico se suma la cota horizontal del diámetro de rin bajo la llanta.
    - **Lupa ×6** del borde superior (círculo unido por línea fina al punto ampliado): muestra los dos bordes separados con el texto en mm (`3.5 mm`, `8.5 mm`…); si la diferencia es < 2 mm dice «prácticamente igual» sin ampliar. El `viewBox` (640 × 668/704, `width="100%"` sin alto fijo, `preserveAspectRatio="xMidYMid meet"`) se calcula con márgenes ≥12 % sobre el diámetro dibujado: nada se corta (ni lupa, ni cotas, ni etiquetas).
    - **Corte de frente:** sección transversal con hombros redondeados montada sobre la ceja del rin (barrilete + pestañas), alto = costado y ancho = ancho real a escala; alternativa sólida, original punteada; cota horizontal con el ancho (`22.5 cm`) y chip (`+2.0 cm`); frase cliente «Más ancha = pisa más piso» / «Más angosta = un poco más ligera» según corresponda.
    - **Mini-coche de altura** (solo vista cliente): silueta de auto de lado con la rueda delantera (y la trasera), carrocería subida/bajada con la diferencia exagerada ×6 y fantasma punteado en la posición original; texto «Tu coche queda 5 mm más alto» (con el valor real redondeado).
    - En mecánico, los mismos dibujos con cotas en mm (diámetro total, costado y ancho en el corte, diámetro de rin) y la lupa con 1 decimal.
  - `app/equivalencias/CalculadoraEquivalencias.tsx`: usa `DibujoLlanta` en tarjetas y en la comparación manual; **leyenda única arriba de la lista** («- - - Tu llanta · ■ La alternativa»); el color del semáforo vive solo en el chip y ahora también en el **borde de la tarjeta** (se acabó el rosa/rojo en la llanta: la alternativa es gris oscuro real y el rojo es solo el contorno punteado de la original, como pide el §5); el campo de medida se recalcula con **debounce de 300 ms** (ahí se guarda la URL).
  - `app/globals.css`: animación de aparición de la alternativa (`transform: scale` desde el tamaño de la original hasta el suyo, 400 ms ease-out, `transform-box: fill-box` sobre su centro). La regla global previa de `prefers-reduced-motion` ya apaga todas las animaciones, así que sin animación para quien la prefiere reducida.
  - NO se tocó el motor `lib/medidas-equivalencia.ts` (solo se leen sus datos), ni la calculadora de meses, bots ni `.env`.

## Capturas (`docs/capturas/brief04/`, Edge headless con emulación CDP a esos anchos)

Método: Edge headless vía CDP (`Emulation.setDeviceMetricsOverride`) porque `--window-size` a secas recorta el layout a la derecha en vez de bajar el viewport. Todas a `deviceScaleFactor=1`, sin `--force-device-scale-factor`.

| Archivo | Caso | Tamaño |
|---|---|---|
| `01-20555r16-cliente-375.png` | 205/55R16 cliente | 375×1600 |
| `02-20555r16-cliente-360.png` | 205/55R16 cliente | 360×1600 |
| `03-20555r16-cliente-390.png` | 205/55R16 cliente | 390×1600 |
| `04-20555r16-cliente-414.png` | 205/55R16 cliente | 414×1600 |
| `05-20555r16-cliente-escritorio.png` | 205/55R16 cliente, escritorio | 1280×1600 |
| `06-26570r17-mecanico-375.png` | 265/70R17 mecánico | 375×1600 |
| `07-igual-22550r16-cliente-375.png` | tarjeta 225/50 R16 (igual): la lupa dice «prácticamente igual» | 375×1600 (scroll a la tarjeta) |
| `08-mas-baja-18560r16-cliente-375.png` | tarjeta 185/60 R16 (más baja): lupa `3.5 mm`, chip `-0.3 cm` | 375×1600 (scroll a la tarjeta) |
| `09-mas-alta-19560r16-cliente-375.png` | tarjeta 195/60 R16 (más alta): lupa `8.5 mm`, chip `+0.8 cm` | 375×1600 (scroll a la tarjeta) |

Verificado en las capturas: nada cortado (ni círculos, ni lupa, ni cotas, ni etiquetas, ni botones), sin scroll horizontal, tarjeta en una columna en móvil con el perfil a todo lo ancho y debajo el corte de frente y el mini-coche uno sobre otro (en escritorio van lado a lado), ningún relleno rosa o rojo en la llanta (solo el contorno punteado color de marca de la original), y la leyenda visible arriba de la lista en todas.

## tsc y build

`npx tsc --noEmit` → sin salida, `TSC_EXIT=0`.

`npm run build` → OK (`✓ Compiled successfully`, `✓ Generating static pages (17/17)`; rutas: `/equivalencias` 10.9 kB / 98.2 kB First Load).

Acentos: `grep -n "Ã"|"â€"` en los archivos tocados → sin coincidencias (exit 1). UTF-8 sin BOM (primeros bytes `27 75 73`, `27 75 73`, `40 74 61`).

## Publicación

Build + `pm2 restart shoptire-web` únicamente (puerto 3080; el resto de procesos pm2 no se tocó). Público responde HTTP 200 en `/equivalencias?medida=205/55R16`. Sin push.

---

# WEB-BRIEF05 — Equivalencias: cochecito — reporte

**Fecha:** 2026-12-23
**Repo:** `shoptire-web` (VPS, `/home/ema/shoptire-web`, rama `master`, sin push)
**Brief:** `docs/briefs/WEB-BRIEF05-EQUIVALENCIAS-COCHECITO.md`

## Commit

- `793802e2d663e6c928eb88cdb500ee8ea3753803` (`793802e`) — `fix(equivalencias): cochecito con llantas fijas al piso y corte real (WEB-BRIEF05)` (código + capturas, 11 archivos)
  - `app/equivalencias/DibujoLlanta.tsx`:
    - **Cochecito rehecho:** las llantas nunca se mueven del piso ni de su posición horizontal; su radio cambia según la alternativa con el mismo factor del perfil exagerado ×3 y tope de ±4 px (`deltaRadio = clamp(40 × (dAlt/dOrig − 1) × 3, −4, +4)`). Lo único que sube o baja es la carrocería con sus arcos: desplazamiento = `cambioAlturaCocheMm × 1.5 px` con tope de ±8 px y 0 si el cambio es < 1 mm. El hueco de salpicadera se fuerza a 2–6 px sobre la llanta (si quedaría < 2 px, la carrocería se detiene antes y no se enciman).
    - **Orden de capas:** fantasma punteado → carrocería con arcos → llantas encima. Las llantas se ven siempre completas dentro del hueco de la salpicadera, tocando el piso; la lámina ya no tapa media llanta ni baja de su centro.
    - **Fantasma:** solo el contorno de la carrocería (sin llantas ni ventanas), punteado de 2 px en color de marca al 60 % de opacidad, en la posición original. Si el cambio es 0 (igual), no se dibuja. Cada rueda se dibuja una sola vez: fuera la mancha/arco duplicado.
    - **Flechita** a la derecha del coche (↑ verde si sube, ↓ ámbar si baja) con el texto en mm (`4 mm`, `13 mm`…) cuando el cambio es ≥ 1 mm. El texto de abajo se quedó como estaba («Tu coche queda 4 mm más alto»).
    - **Corte de frente real:** alto = costado real y ancho = ancho real a escala, pero más chaparrito, con hombros marcados de radio pequeño, banda de rodamiento plana con 4 ranuras verticales claras y costados ligeramente abombados (curvas cúbicas).
    - **Tarjeta corta en celular:** por defecto se muestra solo el perfil con la lupa; el corte de frente y el cochecito van en el botón «Ver de frente y en tu coche» (estado local por tarjeta, `aria-expanded`, despliegue animado de 200 ms con grid-rows). En escritorio (≥1024 px) se muestran siempre.
  - `app/equivalencias/CalculadoraEquivalencias.tsx`: la lista de alternativas lleva `pb-24` (96 px ≥ 88 px) para que el botón flotante de WhatsApp no tape texto ni botones de la última tarjeta.
  - `app/globals.css`: clase `.dibujo-desplegable` (grid 0fr→1fr en 200 ms; en ≥1024 px `display:block` sin transición).
  - NO se tocó el motor `lib/medidas-equivalencia.ts` (solo se leen sus datos), ni la calculadora de meses, bots ni `.env`.

## Capturas (`docs/capturas/brief05/`, Edge headless con emulación CDP a esos anchos, igual que el Brief 04)

| Archivo | Caso | Tamaño |
|---|---|---|
| `01-20555r16-cliente-375.png` | 205/55R16 cliente, tarjetas cerradas por defecto | 375×1600 |
| `02-18560r16-mas-baja-cerrada-375.png` | 185/60 R16 (más baja) cerrada: solo perfil + lupa `3.5 mm` + botón | 375×1600 |
| `03-18560r16-mas-baja-abierta-375.png` | 185/60 R16 abierta: corte con ranuras, cochecito con llantas en el piso, fantasma solo contorno, flecha ↓ `2 mm` | 375×1600 |
| `04-19560r16-mas-alta-abierta-375.png` | 195/60 R16 (más alta) abierta: flecha ↑ `4 mm`, fantasma abajo de la carrocería | 375×1600 |
| `05-22550r16-igual-abierta-375.png` | 225/50 R16 (igual) abierta: sin fantasma, sin flecha, sin manchas | 375×1600 |
| `06-26565r17-mas-baja-cliente-375.png` | 265/70 R17 → 265/65 R17 (13 mm más bajo): desplazamiento topado a 8 px, llantas completas en el piso, flecha ↓ `13 mm` | 375×1600 |
| `07-26570r17-mecanico-375.png` | 265/70R17 mecánico (perfil con cotas en mm) | 375×1600 |
| `08-20555r16-cliente-escritorio.png` | 205/55R16 cliente en escritorio (frente y coche siempre visibles) | 1280×1600 |

Verificado en cada captura: llantas en el piso y completas, lámina por encima de las llantas (nunca encimada), fantasma solo como contorno de carrocería, sin manchas negras, nada cortado y sin scroll horizontal.

## tsc y build

`npx tsc --noEmit` → sin salida, `TSC_EXIT=0`.

`npm run build` → OK (`✓ Compiled successfully`, `✓ Generating static pages (17/17)`; rutas: `/equivalencias` 11.4 kB / 98.7 kB First Load).

Acentos: `grep -n "Ã"|"â€"` en los archivos tocados → sin coincidencias (exit 1). UTF-8 sin BOM (primeros bytes `27 75 73`, `27 75 73`, `40 74 61`).

## Publicación

Build + `pm2 restart shoptire-web` únicamente (puerto 3080; el resto de procesos pm2 no se tocó). Público responde HTTP 200 en `/equivalencias?medida=205/55R16`. Sin push.

---

# WEB-BRIEF06 — Equivalencias: coche nuevo — reporte

**Fecha:** 2026-12-23
**Repo:** `shoptire-web` (VPS, `/home/ema/shoptire-web`, rama `master`, sin push)
**Brief:** `docs/briefs/WEB-BRIEF06-EQUIVALENCIAS-COCHE-NUEVO.md`
**Dibujos usados tal cual (sin rediseñar):** `docs/briefs/coches-equivalencias/sedan.svg` y `camioneta.svg`, armados según `vista.html`.

## Commit

- `10764c32501f82f5496f1a12a82061f5067e9a60` (`10764c3`) — `feat(equivalencias): coche nuevo sedan/camioneta con regla al piso (WEB-BRIEF06)` (código + capturas, 9 archivos)
  - `app/equivalencias/DibujoLlanta.tsx`:
    - Fuera el cochecito anterior. Los dos dibujos aprobados van como componentes React en línea **`CocheSedan`** y **`CocheCamioneta`** (sin imágenes externas), con el `path` de carrocería copiado tal cual del SVG.
    - **IDs únicos por instancia** con `useId()`: `pintura`, `vidrio`, `bajos`, `sombra` y el radial del rin llevan sufijo único en cada tarjeta (12+ por página), así los colores no se cruzan.
    - **Qué coche sale** según la medida ORIGINAL (igual en todas las tarjetas): camioneta si ancho ≥ 235 y perfil ≥ 60, o diámetro total ≥ 700 mm; sedán en los demás casos.
    - **Armado** con los datos de la tabla (piso y=212): sedán centros (158,170)/(478,170), radio 42, parte baja de la carrocería y=182, altura típica 15.0 cm; camioneta centros (160,164)/(476,164), radio 48, parte baja y=166, altura típica 21.0 cm.
    - **Capas:** línea de piso y sombra (fijas) → carrocería → fantasma → ruedas → regla.
    - **Movimiento:** solo se mueve la carrocería; desplazamiento = `cambioAlturaCocheMm × 1.5`, tope ±8 unidades, 0 si el cambio es < 1 mm (más alto = hacia arriba). **Ruedas fijas al piso** con el radio de la tabla, reusando el dibujo de rueda del perfil (28 muescas, costado al 80 %, rin radial con 5 rayos en cuña y centro), como en `vista.html`; se quitó el cambio de radio de los briefs anteriores.
    - **Fantasma:** solo el contorno de la carrocería (el `path` con `fill=pintura`), punteado color de marca al 70 %, en la posición original. No se dibuja si el desplazamiento es 0.
    - **Regla al piso:** doble flecha vertical verde (`#0f766e`) a la mitad entre las ruedas (x=318), de la parte baja de la carrocería ya movida al piso.
    - **Lupa del perfil agrandada** (radio 84 → 92, texto 27 → 24 px, separación dibujada con tope 72): «26.5 mm» y hasta «32.0 mm» quedan completos dentro del círculo.
  - Los textos de altura van en **HTML debajo del dibujo** (no dentro del SVG): principal «Tu coche queda **4 mm más alto**» / «prácticamente igual», y segundo renglón «Del piso a tu coche: 15.0 cm → **15.4 cm**» (nuevo = altura típica + cambio en cm, 1 decimal; si es igual: «…15.0 cm, sin cambio»).
  - `app/equivalencias/CalculadoraEquivalencias.tsx`: nota chica **una sola vez en la página** (abajo de la leyenda de la lista): «Alturas aproximadas de un coche típico; el movimiento del dibujo está exagerado para que se note.»
  - NO se tocó el motor `lib/medidas-equivalencia.ts` (solo se leen sus datos), ni la calculadora de meses, bots ni `.env`.

## Capturas (`docs/capturas/brief06/`, Edge headless con emulación CDP a esos anchos, igual que los briefs 04–05)

| Archivo | Caso | Tamaño |
|---|---|---|
| `01-20555r16-cliente-375.png` | 205/55R16 cliente, arriba (cerradas) | 375×1600 |
| `02-19560r16-sedan-mas-alto-375.png` | 205/55R16 → 195/60 R16 (sedán, más alto): «Del piso a tu coche: 15.0 cm → 15.4 cm» | 375×1600 |
| `03-22550r16-igual-375.png` | 205/55R16 → 225/50 R16 (igual, abierta): sin fantasma, «sin cambio» | 375×1600 |
| `04-26565r17-camioneta-375.png` | 265/70R17 → 265/65 R17 (camioneta): «21.0 cm → 19.7 cm», lupa «26.5 mm» completa | 375×1600 |
| `05-26570r17-mecanico-375.png` | 265/70R17 mecánico, arriba | 375×1600 |
| `06-20555r16-cliente-escritorio.png` | 205/55R16 cliente en escritorio | 1280×1600 |
| `07-26570r17-cliente-escritorio.png` | 265/70R17 cliente en escritorio (camionetas) | 1280×1600 |

Verificado en las capturas: ruedas completas y en el piso en todas las tarjetas (no solo la primera: los gradientes con prefijo único se ven bien tarjeta a tarjeta), regla tocando carrocería y piso, fantasma solo como contorno cuando hay desplazamiento, nada cortado.

## tsc y build

`npx tsc --noEmit` → sin salida, `TSC_EXIT=0`.

`npm run build` → OK (`✓ Compiled successfully`, `✓ Generating static pages (17/17)`; rutas: `/equivalencias` 12.7 kB / 100 kB First Load).

Acentos: `grep -n "Ã"|"â€"` en los archivos tocados → sin coincidencias (exit 1). UTF-8 sin BOM (primeros bytes `27 75 73`, `27 75 73`, `40 74 61`).

## Publicación

Build + `pm2 restart shoptire-web` únicamente (puerto 3080; el resto de procesos pm2 no se tocó). Público responde HTTP 200 en `/equivalencias?medida=205/55R16`. Sin push.
