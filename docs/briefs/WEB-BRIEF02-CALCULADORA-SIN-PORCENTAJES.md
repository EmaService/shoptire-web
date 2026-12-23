# WEB-BRIEF02 — Calculadora de meses: ocultar los porcentajes al cliente

**Repo:** `/home/ema/shoptire-web` (VPS 62.169.16.78, usuario `ema`). Web: https://tienda.62-169-16-78.sslip.io/calculadora
**Archivo a tocar:** `app/calculadora/CalculadoraMeses.tsx`. NO toques `lib/meses-mp.ts`: las tasas están bien y siguen siendo la fuente del cálculo.

## Qué quiere Ray
El cliente NO debe ver ningún porcentaje (ni de comisión ni de meses). Eso es interno.
El cliente SÍ ve: **total a pagar, mensualidad y diferencia contra contado.**
Los montos NO cambian: el cálculo sigue igual, solo se esconde el porcentaje.

## Cambios
1. **Quitar el campo "Porcentaje total"** (líneas ~379-395): la etiqueta, el input, el símbolo `%` y su texto de ayuda.
2. **Quitar el selector "Mercado Pago / Otra terminal"** (líneas ~365-375). Sin el campo de porcentaje, "Otra terminal" ya no tiene sentido. Deja fijo `terminal = 'mp'`. El cálculo siempre usa `porcentajeMp(plazo)` o `COMISION_MP` para una sola exhibición. Limpia el estado y los efectos que quedan muertos (`porcentajeEditado`, el `setPorcentaje` manual, etc.), sin cambiar el resultado.
3. **Quitar la línea** "Cálculo con porcentaje total del X%…" (línea ~457). Déjala solo como: `Precios con IVA incluido.`
4. **Quitar la nota** "Tasas de Mercado Pago. / Otra terminal (mismo porcentaje X%…)" (línea ~465). Deja solo: `Monto base de contado: $X.`
5. **Tabla de opciones:** quitar la columna **"Porcentaje"**, tanto el `<th>` (línea ~472) como su `<td>` con `f.pct.toFixed(2)%` (línea ~488). Quedan las columnas Plazo | Total | Mensualidad | Diferencia. El campo `pct` puede seguir existiendo internamente, pero no se pinta.
6. **Texto para copiar/compartir** (línea ~209): no debe llevar porcentaje. Corrige además la flecha rota `â†’`: usa `→` bien codificado, o la palabra "en".
7. Revisa que **nada más** muestre `%` relacionado con meses o comisión: tarjeta de resultado, cotización imprimible (~565-582), `title`/`aria-label` y metadatos de la página. El `±3%` de la página de **equivalencias** NO se toca, porque es de medidas, no de dinero.

## Lo que NO cambia
- Montos: con $575 deben salir **3 meses $611 · 6 meses $625 · 9 meses $646 · 12 meses $670**. Una sola exhibición con tarjeta: $590 (575 / 0.9748, redondeado hacia arriba).
- La mensualidad, la "Diferencia vs contado" y la cotización imprimible se quedan como están.
- No toques bots, `.env` ni otras páginas.

## Cómo comprobar
1. `npx tsc --noEmit` sin errores. `grep -n "Ã\|â€" app/calculadora/CalculadoraMeses.tsx` debe dar 0. Guarda en UTF-8 sin BOM.
2. `npm run build` OK.
3. Publica igual que el último deploy de la web (mismo proceso del puerto 3080) y abre `/calculadora` con $575:
   - No aparece ningún `%` en la página ni en la impresión.
   - Los montos coinciden con la tabla de arriba.
4. Commit: `feat(calculadora): ocultar porcentajes al cliente (WEB-BRIEF02)`.
5. **Agrega tu reporte al final** de `docs/HANDOFF.md` (no lo sobrescribas), con:
   - hash del commit,
   - captura o texto de la página con $575,
   - salida de tsc y build.
