// Pruebas WEB-BRIEF03 — equivalencias. Correr: npx tsx scripts/test-equivalencias.ts
import {
  alternativas,
  calcularMedida,
  compararMedidas,
  formatoMedida,
  formatoRinRecomendado,
  parseMedida,
  textoCliente,
  type Medida,
} from '../lib/medidas-equivalencia';

let fallos = 0;
function check(nombre: string, cond: boolean, detalle = ''): void {
  if (cond) {
    console.log(`PASS ${nombre}${detalle ? ' — ' + detalle : ''}`);
  } else {
    fallos++;
    console.log(`FAIL ${nombre}${detalle ? ' — ' + detalle : ''}`);
  }
}
function eq1(n: number, esperado: number): boolean {
  return Math.abs(Number(n.toFixed(1)) - esperado) < 0.051;
}
function comp(origTxt: string, altTxt: string) {
  const o = parseMedida(origTxt) as Medida;
  const a = parseMedida(altTxt) as Medida;
  return compararMedidas(o, a);
}

// --- 205/55 R16 ---
const d205 = calcularMedida(parseMedida('205/55 R16') as Medida);
console.log(`205/55 R16 diametro=${d205.diametroMm.toFixed(1)} mm circunferencia=${d205.circunferenciaMm.toFixed(1)} mm vueltasPorKm=${d205.vueltasPorKm.toFixed(1)}`);
check('205/55 R16 diametro 631.9', eq1(d205.diametroMm, 631.9));

const casos205: [string, number, number][] = [
  ['225/50 R16', -0.1, 20],
  ['195/60 R16', 1.3, -10],
  ['215/50 R16', -1.7, 10],
];
for (const [alt, pctEsperado, anchoEsperado] of casos205) {
  const c = comp('205/55 R16', alt);
  console.log(
    `${alt}: dif=${c.difDiametroPct.toFixed(1)}% ancho=${c.difAnchoMm} mm semaforo=${c.semaforo.nivel} rinRecomendado=${formatoRinRecomendado(c.rinRecomendado)} velocidadReal100=${c.velocidadReal100.toFixed(1)}`,
  );
  check(`${alt} verde`, c.semaforo.nivel === 'verde', c.semaforo.textoCliente);
  check(`${alt} dif ${pctEsperado}%`, eq1(c.difDiametroPct, pctEsperado), `real ${c.difDiametroPct.toFixed(1)}%`);
  check(`${alt} ancho ${anchoEsperado} mm`, c.difAnchoMm === anchoEsperado);
}

// --- 265/70 R17 ---
const d265 = calcularMedida(parseMedida('265/70 R17') as Medida);
console.log(`265/70 R17 diametro=${d265.diametroMm.toFixed(1)} mm`);
check('265/70 R17 diametro 802.8', eq1(d265.diametroMm, 802.8));

const c25570 = comp('265/70 R17', '255/70 R17');
console.log(`255/70 R17 vs 265/70 R17: dif=${c25570.difDiametroPct.toFixed(1)}% semaforo=${c25570.semaforo.nivel}`);
check('255/70 R17 verde', c25570.semaforo.nivel === 'verde');
check('255/70 R17 dif -1.7%', eq1(c25570.difDiametroPct, -1.7), `real ${c25570.difDiametroPct.toFixed(1)}%`);

const c26565 = comp('265/70 R17', '265/65 R17');
console.log(`265/65 R17 vs 265/70 R17: dif=${c26565.difDiametroPct.toFixed(1)}% semaforo=${c26565.semaforo.nivel}`);
check('265/65 R17 amarilla', c26565.semaforo.nivel === 'amarillo');
check('265/65 R17 dif -3.3%', eq1(c26565.difDiametroPct, -3.3), `real ${c26565.difDiametroPct.toFixed(1)}%`);

const alts265 = alternativas(parseMedida('265/70 R17') as Medida);
check('265/70 R17 sin otro rin (cliente)', alts265.every((a) => a.medida.rin === 17), `${alts265.length} alternativas`);

const alts265Plus = alternativas(parseMedida('265/70 R17') as Medida, { incluirOtroRin: true });
check(
  '265/70 R17 con otro rin incluye R16/R18/R15/R19',
  [15, 16, 17, 18, 19].every((r) => alts265Plus.some((a) => a.medida.rin === r)),
  `${alts265Plus.length} alternativas`,
);

// --- 185/65 R15 ---
const c185 = comp('185/65 R15', '195/60 R15');
const frases185 = textoCliente(c185);
console.log(`195/60 R15 vs 185/65 R15: dif=${c185.difDiametroPct.toFixed(1)}% semaforo=${c185.semaforo.nivel}`);
console.log(`textoCliente: ${frases185.join(' | ')}`);
check('195/60 R15 verde', c185.semaforo.nivel === 'verde');
check('195/60 R15 dif -1.0%', eq1(c185.difDiametroPct, -1.0), `real ${c185.difDiametroPct.toFixed(1)}%`);
const texto185 = frases185.join(' ');
check('texto "Es 0.7 cm más baja"', texto185.includes('Es 0.7 cm más baja'));
check('texto "tu coche queda 3 mm más bajo"', texto185.includes('tu coche queda 3 mm más bajo'));

// --- Textos de cliente sin términos prohibidos ---
const muestras: [string, string][] = [
  ['205/55 R16', '225/50 R16'],
  ['205/55 R16', '215/50 R16'],
  ['265/70 R17', '265/65 R17'],
  ['185/65 R15', '195/60 R15'],
  ['205/55 R16', '205/55 R16'],
];
const prohibidos = ['%', 'perfil', 'diámetro', 'índice', 'aspect ratio'];
for (const [o, a] of muestras) {
  const c = comp(o, a);
  const todo = [...textoCliente(c), c.semaforo.textoCliente].join(' ');
  const malos = prohibidos.filter((p) => todo.toLowerCase().includes(p.toLowerCase()));
  check(`textos cliente ${o} -> ${a} sin prohibidos`, malos.length === 0, malos.length ? `encontrados: ${malos.join(',')}` : todo);
}

// --- Primeras alternativas de 205/55 R16 (sin datos de existencia) ---
const alts205 = alternativas(parseMedida('205/55 R16') as Medida);
console.log(`alternativas 205/55 R16: ${alts205.length} en total; primeras 12:`);
for (const a of alts205.slice(0, 12)) {
  console.log(
    `  ${formatoMedida(a.medida)} puntaje=${a.puntaje.toFixed(2)} dif=${a.comparacion.difDiametroPct.toFixed(1)}% ancho=${a.comparacion.difAnchoMm} mm ${a.comparacion.semaforo.nivel}`,
  );
}
check('205 alternativas ordenadas por puntaje', alts205.every((a, i, arr) => i === 0 || arr[i - 1].puntaje <= a.puntaje));
check('205 alternativas |dif| <= 4%', alts205.every((a) => Math.abs(a.comparacion.difDiametroPct) <= 4));
check('205 alternativas mismo rin', alts205.every((a) => a.medida.rin === 16));

console.log(fallos === 0 ? '\nRESULTADO: TODOS PASS' : `\nRESULTADO: ${fallos} FAIL`);
if (fallos > 0) process.exitCode = 1;
