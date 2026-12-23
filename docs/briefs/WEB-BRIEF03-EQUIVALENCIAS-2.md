# WEB-BRIEF03 — Equivalencias 2.0: escribe tu medida y te damos las alternativas

**Repo:** `/home/ema/shoptire-web` (VPS 62.169.16.78, usuario `ema`). Página: https://tienda.62-169-16-78.sslip.io/equivalencias
**Archivos actuales:**
- `lib/medidas-equivalencia.ts` (fórmulas)
- `app/equivalencias/CalculadoraEquivalencias.tsx` (pantalla)
- `app/equivalencias/page.tsx`

**APIs que ya existen:**
- `/api/medidas`: lista de medidas con existencia.
- `/api/catalog?medida=...&limit=N`: llantas de una medida.

## Qué quiere Ray
Hoy hay que escribir DOS medidas para comparar, y eso casi nadie lo sabe hacer. Lo nuevo funciona así:
- El cliente escribe **SOLO su medida original**.
- La página le muestra **varias alternativas** ordenadas de mejor a peor, con datos reales y fáciles: cuánto más alta o baja, cuánto más ancha o angosta, y si la tenemos y a qué precio.
- Hay **dos vistas**:
  - **Cliente** (por defecto): en español sencillo, centímetros y un dibujo.
  - **Mecánico**: todos los números técnicos.

Se mantiene la opción de comparar dos medidas a mano, abajo y plegada: "Comparar dos medidas específicas".

---

## 1. Motor (en `lib/medidas-equivalencia.ts`, sin dependencias nuevas)

### Cálculos por medida (ya existen y se amplían)
- `costadoMm = ancho × perfil / 100`
- `diametroMm = rin × 25.4 + 2 × costado`
- `circunferenciaMm = π × diametro`
- `vueltasPorKm = 1 000 000 / circunferencia`

### Comparar alternativa contra original
- `difDiametroMm`, `difDiametroPct`
- `difAnchoMm`
- `difCostadoMm`
- `cambioAlturaCocheMm = difDiametroMm / 2` (cuánto sube o baja el coche)
- `velocidadReal` cuando el tablero marca 100 = `100 × diamAlt / diamOrig`
- `rinRecomendado` (ancho de rin en pulgadas que le queda bien a la llanta), con la regla de taller:
  - mínimo = `ancho × 0.70 / 25.4`
  - máximo = `ancho × 0.85 / 25.4`
  - redondeado a 0.5"
  - Solo se muestra en la vista Mecánico.

### Generador de alternativas — `alternativas(original, { incluirOtroRin })`
- **Mismo rin:** recorrer ancho 135–335 de 10 en 10 y perfil 25–85 de 5 en 5. Quitar la medida original.
- **Otro rin** (`incluirOtroRin`, solo vista Mecánico): rin ±1 y ±2, mismo recorrido. Etiqueta: "requiere cambiar rines".
- Quedarse con las que tengan `|difDiametroPct| ≤ 4`.
- **Ordenar por puntaje** (menor = mejor): `|difDiametroPct| × 10 + |difAnchoMm| / 10`, más 5 si no hay existencia.
- Devolver máximo 12, más el arreglo completo para "ver más".

### Semáforo — UNA sola regla, escrita en el código y en la página
| Color | Condición | Texto cliente |
|---|---|---|
| 🟢 Verde | diámetro ≤ ±2.5 % **y** ancho ±20 mm | "Le queda igual que la original" |
| 🟡 Amarillo | diámetro 2.5–4 % **o** ancho de 21 a 30 mm | "Le queda, pero revisamos que no roce" |
| 🔴 Rojo | diámetro > 4 % **o** ancho > 30 mm **o** rin distinto (vista cliente) | "No se la recomendamos" |

Las rojas NO salen en la lista de alternativas; solo en la comparación manual. Exporta los umbrales como constantes (`UMBRAL_VERDE_PCT = 2.5`, etc.) para poder ajustarlos después.

### Traducción a español sencillo — `textoCliente(comparacion)`
Siempre en **centímetros con 1 decimal**. Si la diferencia es menor a 0.3 cm, decir "prácticamente igual".

Frases:
- Altura: "Es **1.2 cm más alta** que la tuya" / "más baja". El coche sube o baja la mitad: "tu coche queda 6 mm más alto".
- Ancho: "Es **1 cm más ancha**: pisa un poco más de piso" / "más angosta".
- Costado: "Tiene **más llanta entre el rin y el piso**: más cómoda en baches" / "menos costado: se siente más firme y deportiva".
- Velocímetro: "Cuando tu tablero marque 100, irás a **102 km/h**". Solo si la diferencia es ≥ 1 km/h; si no, "tu velocímetro no cambia".

Prohibido en la vista cliente: %, "perfil", "diámetro", "índice", "aspect ratio". En la vista Mecánico sí van.

---

## 2. Pantalla (`CalculadoraEquivalencias.tsx`)

### Arriba
- Un solo campo: "¿Qué medida tiene tu llanta?", con ejemplo `205/55 R16` y la ayuda "viene escrita en el costado de tu llanta".
- Al lado, el switch **[ Cliente | Mecánico ]**.
- Se guarda en la URL: `?medida=205/55R16&vista=mecanico`, para compartir el link y que abra igual.
- Usa el `parseMedida` actual; ya acepta varios formatos.

### Tarjeta de la original
Muestra la medida y, en grande y en cm, su altura total y su ancho. Ejemplo: "Tu llanta mide 63.2 cm de alto y 20.5 cm de ancho".

### Lista de alternativas, una tarjeta por medida
**Vista Cliente:**
- Medida grande y semáforo con su texto.
- Las 3 o 4 frases sencillas.
- **Dibujo a escala (SVG):** las dos llantas de perfil, lado a lado (original en gris, alternativa en el color de la marca), con una línea punteada a la altura de la original para que se vea si sube o baja. Debajo, las dos vistas de frente para ver el ancho. Es SVG hecho a mano, sin librerías.
- **Existencia y precio** desde `/api/catalog`:
  - Si hay: "La tenemos desde $X" y botón **"Ver llantas"** que lleva a la búsqueda de esa medida en la tienda.
  - Si no hay: "Pregúntanos por WhatsApp" con link `wa.me/525512899120` y el texto prellenado "Hola, mi medida es X, ¿tienen la Y?".
  - Nunca decir "proveedor".
- Las que tenemos van primero, dentro del mismo color.

**Vista Mecánico** (misma tarjeta, más datos), en una tablita:
- diámetro (mm) y diferencia (mm y %)
- costado (mm)
- circunferencia
- vueltas por km
- ancho y diferencia
- cambio de altura del coche
- velocímetro a 60 / 100 / 120
- rin recomendado (ej. "6.0–7.0 in")

Además, una casilla "Incluir medidas con otro rin (plus size)".

### Siempre visible, abajo de la lista
- "Cómo decidimos": la tabla del semáforo en palabras sencillas.
- Recordatorio: "La alternativa debe tener la misma o mayor capacidad de carga y velocidad que la original. En tienda lo revisamos gratis."
- Arriba de la lista, el botón **"Ver más alternativas"** muestra las siguientes 12.

### Rendimiento
- No pidas `/api/catalog` para 50 medidas. Primero `/api/medidas` (una sola llamada) para saber cuáles existen.
- Luego `/api/catalog` solo para las **visibles con existencia**, en paralelo, máximo 6 a la vez, con `limit=1` y el precio más bajo.
- Muestra un esqueleto (placeholder gris) mientras carga.

### Diseño
- Mismo estilo de la calculadora de meses: colores, tipografía y tarjetas.
- Celular primero: tarjetas a todo lo ancho y el dibujo debajo del texto.
- Números con `tabular-nums`.

---

## 3. Lo que NO se hace
- No tocar `lib/meses-mp.ts`, la calculadora de meses, bots, `.env` ni las APIs del backend.
- No inventar existencias ni precios: si la API falla, mostrar "Pregúntanos por WhatsApp".
- No cambiar el sitemap ni la navegación, salvo el título y la descripción de la página: "Medidas alternativas para tu llanta".

---

## 4. Pruebas (sin IA y sin tocar prod)

### Test de fórmulas
Script `node`/`tsx` en `scripts/test-equivalencias.ts` que imprima y verifique:
- **205/55 R16:** diámetro 631.9 mm. Verdes: 225/50 R16 (−0.1 %, +2 cm de ancho), 195/60 R16 (+1.3 %) y 215/50 R16 (−1.7 %).
- **265/70 R17:** diámetro 802.8 mm. 255/70 R17 verde (−1.7 %); 265/65 R17 amarilla (−3.3 %). Nunca medidas de otro rin en la vista cliente.
- **185/65 R15:** 195/60 R15 verde (−1.0 %), con el texto "Es 0.7 cm más baja… tu coche queda 3 mm más bajo".
- **Textos:** ningún texto de cliente contiene `%`, "perfil" ni "diámetro".

### Revisión en navegador
`npx tsc --noEmit` y `npm run build` OK. Abrir en celular (375 px) y en escritorio:
- `/equivalencias?medida=205/55R16`
- `/equivalencias?medida=265/70R17&vista=mecanico`

### Acentos
`grep -n "Ã\|â€"` en los archivos tocados = 0. UTF-8 sin BOM.

---

## 5. Entrega
- Publica igual que el brief 02: build y `pm2 restart shoptire-web`, solo ese proceso.
- Commit: `feat(equivalencias): alternativas automaticas con vista cliente y mecanico (WEB-BRIEF03)`. Sin push; Ray lo sube después.
- **Agrega tu reporte al final** de `docs/HANDOFF.md`, sin sobrescribirlo, con:
  - hash del commit,
  - salida del test,
  - texto de las 3 primeras tarjetas de 205/55 R16 en las dos vistas,
  - tsc y build.
