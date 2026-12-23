# WEB-BRIEF01: calculadora de meses (con cotización por WhatsApp) y calculadora de equivalencias

**Repo:** `shoptire-web` (Next.js 14 + Tailwind). Se trabaja **directo en el VPS**: `ssh -i ~/.ssh/naucalpan ema@62.169.16.78`, carpeta `/home/ema/shoptire-web` (usuario `ema`, rama `master`, remoto `EmaService/shoptire-web`).
**Proceso:** pm2 `shoptire-web` (usuario ema), puerto 3080, público en `https://tienda.62-169-16-78.sslip.io`.
**Catálogo:** ya existe `GET /api/catalog` (proxy a `BACKEND_URL=http://127.0.0.1:8081/api` → `/web/catalog`). Devuelve `items[]` con `id, modelo, marca_col, medida, precio, stock, disponibilidad, entrega_dias`. Revisa en `app/catalogo/page.tsx` qué parámetro usa para filtrar por medida (`q=205/55` NO filtra; encuentra el correcto). No crees otro backend.

## Qué pide Ray

1. **Calculadora de meses / pagos diferidos.** El cliente o el personal de tienda pone el monto, elige la terminal, el porcentaje y los meses, y ve el total y la mensualidad. La cotización se puede mandar por WhatsApp, imprimir o copiar como texto, e incluye la llanta (elegida del catálogo, o escrita a mano), el monto, los meses y el plazo.
2. **Calculadora de equivalencias de llantas.** Ejemplo: el cliente quiere 265/50 R16 y no hay; ¿le queda una 255/60 R16? Mostrar cuánto cambia la altura, el diámetro y el velocímetro, si es segura o no, y qué medidas del catálogo le quedarían.

## Parte 1: `/calculadora` (meses)

### Tasas: LAS MISMAS DEL BOT (decisión de Ray)

La fuente es `lib/meses-mp.js` del bot (`/home/ubuntu/llantera-agente/lib/meses-mp.js`, Ray 12-dic). Cópialas a `lib/meses-mp.ts` de la web, con un comentario que diga de dónde salen y que si cambian en el bot se cambian aquí. NO uses otras tasas.

Tasas de Mercado Pago (ya con IVA):

| Concepto | Tasa |
|---|---|
| Cobro (siempre que se paga con tarjeta) | 2.52 % |
| 3 meses | 3.25 % |
| 6 meses | 5.34 % |
| 9 meses | 8.47 % |
| 12 meses | 11.60 % |

**Fórmula (igual que el bot), redondeo SIEMPRE hacia arriba al peso:**
- Contado (efectivo, transferencia): total = contado.
- Tarjeta en una sola exhibición: total = contado / (1 − 0.0252).
- A N meses: total = contado / (1 − 0.0252 − tasa_N). Mensualidad = total / N, hacia arriba al peso.
- Plazos: 3, 6, 9 y 12. No se ofrece 4 meses. 18 y 24 no se ofrecen (el bot nuevo ya no los usa).

Comprobación con el bot real: $1,170 a 3 meses = $1,242 (3 de $414). Debe dar igual.

**Terminal:** selector con "Mercado Pago" (las tasas de arriba, por defecto) y "Otra terminal", donde la persona escribe el porcentaje total por plazo y se calcula con la misma fórmula: total = contado / (1 − porcentaje/100). En Mercado Pago el porcentaje se muestra y se puede ajustar a mano para un caso puntual, pero vuelve al de la tabla al cambiar de plazo.

### Pantalla

- **Llanta:** buscador por medida que usa `/api/catalog` (muestra modelo, medida, precio y disponibilidad). Al elegir una, llena el monto con `precio × cantidad`. También hay una opción "Escribir otra llanta" con texto libre (modelo y medida) y monto a mano.
- **Cantidad** (1 a 8, por defecto 4 si se eligió del catálogo).
- **Monto** (editable siempre).
- **Terminal:** Mercado Pago / Otra terminal.
- **Porcentaje:** se llena solo con la tabla del bot según el plazo; se puede editar. Con "Otra terminal", lo escribe la persona.
- **Plazo:** contado, tarjeta en una exhibición, 3, 6, 9 o 12 meses.
- **Resultado grande:** total a pagar, mensualidad ("N pagos de $X") y diferencia contra contado.
- **Tabla comparativa:** todos los plazos de la terminal elegida, con total y mensualidad, para enseñarle al cliente de un vistazo.
- **Campos opcionales:** nombre del cliente y su WhatsApp (10 dígitos).

### Cotización

Un solo bloque de texto, el mismo en los 3 botones:

```
🛞 Cotización ShopTire
Llanta: 4 × 205/55 R16 Compasal Blazer HP
Precio de contado: $3,200
Pago con tarjeta a 6 meses: $3,473 → 6 pagos de $579
Precios con IVA incluido, válidos hoy (21/12/2026).
ShopTire · Huehuetán 286, Tlalpan · WhatsApp 55 1289 9120
```

- **Mandar por WhatsApp:** `https://wa.me/52{10 dígitos}?text=...` si se escribió el número del cliente; si no, `https://wa.me/?text=...` (que la persona elija el contacto).
- **Imprimir:** `window.print()` con una hoja limpia (CSS `@media print`: logo, datos, sin menú ni botones).
- **Copiar texto:** al portapapeles, con aviso "Copiado".

**Reglas de texto (Profeco, decisión de Ray):** siempre "IVA incluido" y "válidos hoy". Solo 3 meses puede decir "sin intereses"; de 6 a 12 se dice "pago diferido con tarjeta". Nunca "sujetos a cambio sin previo aviso". No mencionar al proveedor.

## Parte 2: `/equivalencias`

### Cálculo (en `lib/medidas-equivalencia.ts`, con pruebas)

- Entrada: medida original y medida alternativa (ancho/perfil Rrin), p. ej. `265/50 R16` y `255/60 R16`. Acepta también `2655016`, `265 50 16`, `265/50/16`.
- Altura del costado = ancho × perfil / 100 (mm).
- Diámetro total = rin × 25.4 + 2 × costado (mm).
- Diferencia de diámetro en mm y %.
- Velocímetro: si el coche marca 100 km/h, a qué velocidad va de verdad = 100 × diámetro nuevo / diámetro original.
- Diferencia de ancho en mm.

Veredicto por diferencia de diámetro (valor absoluto):

| Diferencia | Veredicto |
|---|---|
| ≤ 3 % y mismo rin | ✅ Sí le queda |
| 3–5 % | ⚠️ Con precaución: revisar que no roce, cambia el velocímetro |
| > 5 % o distinto rin | ❌ No recomendada |

Avisos extra:
- Si el ancho cambia más de 20 mm: "revisar que no roce con salpicadera o suspensión y que el rin la soporte".
- Siempre: "Respeta el índice de carga y velocidad de la original o mayor".

Ejemplo de verificación: 265/50 R16 → diámetro 671.4 mm; 255/60 R16 → 712.4 mm; +6.1 % → ❌. La prueba debe dar esos números.

### Pantalla

- Dos campos (original y alternativa), con resultado lado a lado: costado, diámetro, ancho, diferencias, velocímetro y veredicto con color + texto (no solo color).
- **"¿Qué le queda?":** con solo la medida original, genera las medidas comunes del mismo rin dentro del ±3 % (anchos de 10 en 10, perfiles de 5 en 5, ±40 mm de ancho) y consulta `/api/catalog` para mostrar las que SÍ hay, con precio y disponibilidad, ordenadas por diferencia. Cada una tiene un botón "Cotizar a meses" que abre `/calculadora` con esa llanta.

## Reglas generales

- Agrega las dos páginas al menú (`components/SiteNav.tsx`) y al `sitemap.ts`.
- Usa el estilo de la web actual (Tailwind, colores y componentes existentes). Celular primero, con botones de al menos 44 px.
- Todo el cálculo se hace en el navegador; no toques el backend 8081, el bot ni la base de datos.
- `npm run build` debe pasar sin errores.
- **Publicar:** NO reinicies `shoptire-web`. Deja el build listo y los commits hechos; Claude publica. No hagas push a GitHub si no te lo piden.
- No toques `.env`.
- Sin acentos rotos: `grep -rn "Ã" app lib components` debe dar vacío.

## Pruebas que deben pasar

1. $3,200 a 6 meses (Mercado Pago) → total $3,473 y 6 pagos de $579. Y $1,170 a 3 meses → $1,242 (3 de $414), igual que el bot.
2. $3,200 con tarjeta en una exhibición → $3,283; a 12 meses → $3,727 y 12 pagos de $311.
3. Porcentaje editado a mano (por ejemplo 10 %) → el total cambia.
4. Llanta del catálogo → el monto se llena con precio × cantidad; llanta escrita a mano → aparece en el texto.
5. El link de WhatsApp lleva el texto completo y bien codificado (acentos y emojis).
6. 265/50 R16 vs 255/60 R16 → +6.1 %, ❌.
7. 205/55 R16 vs 215/50 R16 → −1.7 % (631.9 vs 621.4 mm), ✅.
8. "¿Qué le queda?" de 205/55 R16 muestra solo medidas que existen en el catálogo.

## Reporte

Agrega al inicio de `docs/HANDOFF.md` del repo (créalo si no existe; NO lo sobrescribas): los commits, los resultados de las 8 pruebas, capturas en celular de las dos páginas y el parámetro de `/api/catalog` que usaste para filtrar.
