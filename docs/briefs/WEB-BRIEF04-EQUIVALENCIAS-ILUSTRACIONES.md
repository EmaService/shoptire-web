# WEB-BRIEF04 — Equivalencias: ilustraciones de verdad + revisión en celular

**Repo:** `/home/ema/shoptire-web` (VPS 62.169.16.78, usuario `ema`). Página: `/equivalencias?medida=205/55R17`
**Archivo principal:** `app/equivalencias/CalculadoraEquivalencias.tsx`. Si conviene, separa los dibujos en `app/equivalencias/DibujoLlanta.tsx`.
**No tocar:** el motor `lib/medidas-equivalencia.ts` (solo se leen sus datos), la calculadora de meses, los bots y el `.env`.

## Qué está mal hoy (captura de Ray)
1. **Los círculos salen cortados arriba.** El `viewBox` del SVG no alcanza y la etiqueta "Altura" sale mocha ("nta").
2. **Parecen juguete:** un círculo rosa con una mira en medio. No parece llanta ni rin.
3. **Las diferencias no se ven.** 5 mm sobre 63 cm es invisible a escala real; el dibujo "a escala" no comunica nada.
4. **La vista "de frente" son dos rectangulitos** que no dicen nada del ancho real.
5. **No se revisó en un celular de verdad.**

## Objetivo
Que el cliente **VEA** en 2 segundos si la alternativa es más alta o más baja, más ancha o más angosta, y cuánto. Todo SVG hecho a mano, sin librerías ni imágenes externas.

---

## 1. Dibujo de perfil, SUPERPUESTO (reemplaza los dos círculos lado a lado)
Una sola llanta dibujada con anatomía real, de afuera hacia adentro:
- **Banda de rodamiento:** anillo exterior negro o gris muy oscuro (#1f2937), con 24–32 muescas cortas para que se lea como "llanta".
- **Costado:** anillo gris oscuro (#374151). Su grosor es **proporcional al costado real** (`costadoMm`). Así se ve la diferencia entre una llanta "de perfil bajo" y una "gordita".
- **Rin:** círculo gris claro metálico (#d1d5db → #9ca3af con `linearGradient`), con 5 rayos y centro con 5 birlos. El diámetro del rin es `rin × 25.4`, a la misma escala.

**Superposición:**
- Dibuja la **alternativa sólida**.
- Encima, la **original como contorno punteado** de 2 px en el color de la marca, con su exterior y su borde de rin.
- Así se ve de inmediato si la alternativa "se sale" o "le falta".

**Escala:** ambas a la misma escala real, centradas en el mismo eje y apoyadas en la misma línea de piso. Línea de piso gris abajo.

**Cotas** (flechas de medida, como plano):
- A la derecha, una cota vertical con la **altura total en cm** de la alternativa (ej. "63.7 cm").
- Junto a ella, la diferencia en chip: "+0.9 cm" verde, "−0.9 cm" ámbar. Si es menor a 0.3 cm: "igual".

**Lupa de diferencia** (lo más importante):
- Arriba, en la parte más alta de la llanta, un recuadro circular de "lupa" (círculo con borde, unido por una línea fina al punto que amplía).
- Muestra **ampliada ×6** la zona del borde superior: la línea punteada de la original y el borde de la alternativa, con la separación entre ambas y el texto "5 mm".
- Si la diferencia es menor a 2 mm, la lupa dice "prácticamente igual" y no se amplía.

**Tamaño:** `viewBox` calculado con margen ≥ 12 % por cada lado, para que **nada se corte**: ni la lupa, ni las cotas, ni las etiquetas. Usa `width="100%"`, sin alto fijo, y `preserveAspectRatio="xMidYMid meet"`.

## 2. Corte de frente (reemplaza los rectangulitos)
Sección transversal, como si cortaras la llanta y la vieras de frente:
- Silueta de llanta con **hombros redondeados**, montada sobre la ceja del rin (dos pestañas pequeñas a los lados).
- Alto = costado y ancho = ancho real, a escala.
- **Original:** contorno punteado. **Alternativa:** sólida.
- **Cota horizontal abajo** con el ancho en cm ("20.5 cm"), más el chip de diferencia ("+1.0 cm").
- Texto debajo en vista Cliente: "Más ancha = pisa más piso" o "Más angosta = un poco más ligera". Una sola frase, la que corresponda.

## 3. Mini-coche de altura (opcional; hazlo si cabe en el tiempo)
- Silueta simple de un auto de lado (6–8 trazos, estilo línea) con la rueda delantera.
- La carrocería se dibuja **subida o bajada con la diferencia exagerada ×6**, con un fantasma punteado en la posición original.
- Debajo: "Tu coche queda 5 mm más alto". Solo en vista Cliente.

## 4. Animación sutil
- Al aparecer cada tarjeta (o al cambiar de medida), la alternativa crece o se encoge desde el tamaño de la original hasta el suyo en 400 ms, con ease-out, usando `transform: scale` sobre el centro.
- Respeta `prefers-reduced-motion`: sin animación.

## 5. Colores y leyenda
- **Leyenda pequeña** arriba de la lista, una sola vez: `- - -` "Tu llanta" · `■` "La alternativa".
- **Se acaba el rosa y rojo para la alternativa:** el rojo se confunde con el semáforo "no recomendada".
  - Alternativa: gris oscuro real de llanta.
  - Contorno de la original: color de la marca.
  - El color del semáforo vive solo en el chip y el borde de la tarjeta.
- **Contraste AA.** Los textos dentro del SVG miden ≥ 12 px reales en celular.

## 6. Vista Mecánico
- Mismos dibujos, más cotas en mm: diámetro total, costado, ancho y diámetro de rin.
- La lupa muestra la diferencia en mm con 1 decimal.

## 7. Celular (obligatorio)
- Revisar a **360, 375, 390 y 414 px** de ancho, y en escritorio.
- Tarjeta en una columna. Dibujo de perfil arriba a todo lo ancho y, debajo, el corte de frente y el mini-coche, uno al lado del otro si caben.
- Nada cortado, sin scroll horizontal, botones de mínimo 44 px de alto.
- Si en esta sesión no hay emulación de celular, genera **capturas reales** con Chrome o Edge headless a esos anchos: `--window-size=390,1600` (sin `--force-device-scale-factor`). Guárdalas en `docs/capturas/brief04/`.

## 8. Rendimiento
- 12 tarjetas con SVG deben cargar fluido en celular.
- Un solo componente `DibujoLlanta` que reciba números y regrese SVG. Las muescas se generan con un loop y se memorizan; sin re-render en cada tecla.
- El campo de medida se recalcula al dejar de escribir, con un debounce de 300 ms.

---

## Pruebas
1. `npx tsc --noEmit` y `npm run build` OK. `grep "Ã\|â€"` = 0. UTF-8 sin BOM.
2. Capturas en `docs/capturas/brief04/` de estos casos:
   - `205/55R16` en vista cliente, a 375 px y en escritorio.
   - `265/70R17` en vista mecánico, a 375 px.
   - Una alternativa "igual" (225/50 R16 vs 205/55 R16), donde la lupa debe decir "prácticamente igual".
   - Una alternativa más alta y otra más baja, para que se vea la lupa con mm.
3. En las capturas no debe haber nada cortado, ningún rosa o rojo en la llanta y la leyenda debe estar visible.

## Entrega
- Publica: build y `pm2 restart shoptire-web`, solo ese proceso.
- Commit: `feat(equivalencias): ilustraciones superpuestas con lupa y corte (WEB-BRIEF04)`. Sin push.
- **Agrega tu reporte al final** de `docs/HANDOFF.md`, sin sobrescribirlo, con:
  - el hash,
  - la lista de capturas,
  - tsc y build.
