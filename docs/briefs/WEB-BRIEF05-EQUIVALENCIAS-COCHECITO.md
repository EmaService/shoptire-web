# WEB-BRIEF05 — Equivalencias: arreglar el cochecito (y 3 detalles)

**Repo:** `/home/ema/shoptire-web` (VPS 62.169.16.78, usuario `ema`). **Archivo:** `app/equivalencias/DibujoLlanta.tsx`, en el mini-coche del brief 04.
**No tocar:** el motor `lib/medidas-equivalencia.ts`, la calculadora de meses, los bots y el `.env`.

## Qué está mal (captura de Ray)
1. **"4 mm más bajo":** la carrocería se hunde DEBAJO de las llantas, que se salen por arriba de la lámina y parecen montadas encima del coche. El fantasma punteado queda muy arriba, como otro coche flotando. Exagera muchísimo.
2. **"Prácticamente igual":** detrás de la llanta trasera sale una **mancha negra** (un arco o llanta de más) asomando sobre la carrocería.
3. **El fantasma está mal:** solo debería ser el contorno de la carrocería en su altura original, no otro coche entero.

## Cómo debe funcionar el cochecito
- **Las llantas NUNCA se mueven del piso.** Siempre tocan la línea de piso, en la misma posición horizontal.
- Las llantas pueden crecer o encogerse un poco según la alternativa. Usa el mismo factor del perfil, exagerado como máximo ×3 y con un tope de ±4 px de radio.
- **Lo único que sube o baja es la carrocería**, junto con sus arcos de salpicadera.
- **Desplazamiento** = `cambioAlturaCocheMm × 1.5 px`, con **tope de ±8 px**. Si el cambio es menor a 1 mm, es 0.
- **Orden de capas (de atrás hacia adelante):** fantasma punteado → carrocería con sus arcos → llantas (rin y llanta) **encima**. Las llantas siempre se ven completas dentro del hueco de la salpicadera. La lámina nunca tapa media llanta ni pasa por debajo del centro de la rueda.
- **Hueco de salpicadera:** el arco de la carrocería deja siempre un espacio de 2 a 6 px sobre la llanta. Si el coche baja y el espacio quedaría en menos de 2 px, el espacio queda en 2 px y el dibujo no se encima.
- **Fantasma:** SOLO el contorno de la carrocería (sin llantas, sin ventanas), punteado de 1.5 px en el color de la marca y al 60 % de opacidad, en la posición original. Si el cambio es 0, no se dibuja.
- **Quitar la mancha negra:** revisa que no haya un `<path>` o `<circle>` de arco o llanta duplicado. Cada rueda se dibuja una sola vez.
- **Flechita:** a la derecha del coche, una flecha pequeña ↑ o ↓ con "4 mm" cuando el cambio es ≥ 1 mm. El texto de abajo se queda como está ("Tu coche queda 4 mm más bajo").

## 3 detalles del brief 04 (de paso)
1. **Corte de frente:** hoy parece costal. Que se vea como llanta real de frente:
   - más chaparrita (alto = costado real, ancho = ancho real, ya a escala),
   - hombros marcados con radio pequeño,
   - banda de rodamiento plana con 3 o 4 ranuras verticales claras,
   - costados ligeramente abombados.
2. **Tarjeta larga en celular:** por defecto se muestra solo el perfil con la lupa. El corte de frente y el cochecito van en un botón **"Ver de frente y en tu coche"** que se despliega en la misma tarjeta (con estado local y animación de 200 ms). En escritorio se pueden mostrar siempre.
3. **Botón flotante de WhatsApp:** deja un margen inferior en la lista (`padding-bottom` ≥ 88 px) para que el botón no tape texto ni botones de la última tarjeta.

## Pruebas
1. `npx tsc --noEmit` y `npm run build` OK. `grep "Ã\|â€"` = 0. UTF-8 sin BOM.
2. Capturas en `docs/capturas/brief05/`, a 375 px y en escritorio, con los mismos métodos del brief 04. Casos:
   - 205/55 R16 → **185/60 R16** (más bajo, poco).
   - 205/55 R16 → **195/60 R16** (más alto).
   - 205/55 R16 → **225/50 R16** (igual: sin fantasma, sin manchas).
   - 265/70 R17 → **265/65 R17** (13 mm más bajo: debe topar a 8 px y verse natural, con las llantas completas y en el piso).
   - Una tarjeta con "Ver de frente y en tu coche" abierta y otra cerrada.
3. En cada captura revisar:
   - llantas en el piso y completas,
   - lámina por encima de las llantas,
   - fantasma solo como contorno de carrocería,
   - sin manchas negras.

## Entrega
- Publica: build y `pm2 restart shoptire-web`, solo ese proceso.
- Commit: `fix(equivalencias): cochecito con llantas fijas al piso y corte real (WEB-BRIEF05)`. Sin push.
- **Agrega tu reporte al final** de `docs/HANDOFF.md`, sin sobrescribirlo, con el hash, la lista de capturas, y tsc y build.
