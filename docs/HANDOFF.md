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