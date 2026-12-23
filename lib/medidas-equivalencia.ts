// Cálculos de equivalencia de llantas.
// Fórmulas según WEB-BRIEF01; semáforo, alternativas y texto al cliente según WEB-BRIEF03.

export interface Medida {
  ancho: number;   // mm
  perfil: number;  // %
  rin: number;     // pulgadas
}

export interface RinRecomendado {
  min: number; // pulgadas
  max: number; // pulgadas
}

export interface CalculoMedida {
  medida: Medida;
  costadoMm: number;
  diametroMm: number;
  circunferenciaMm: number;
  vueltasPorKm: number;
}

// --- Semáforo (UNA sola regla, WEB-BRIEF03) ---
// Verde:    diámetro ≤ ±2.5 % y ancho ±20 mm.
// Amarillo: diámetro 2.5–4 % o ancho de 21 a 30 mm.
// Rojo:     diámetro > 4 %, ancho > 30 mm o rin distinto (vista cliente).
export const UMBRAL_VERDE_PCT = 2.5;
export const UMBRAL_VERDE_ANCHO_MM = 20;
export const UMBRAL_AMARILLO_PCT = 4;
export const UMBRAL_AMARILLO_ANCHO_MM = 30;

export type NivelSemaforo = 'verde' | 'amarillo' | 'rojo';

export interface Semaforo {
  nivel: NivelSemaforo;
  emoji: string;
  textoCliente: string;
  detalle: string;
}

const TEXTO_SEMAFORO: Record<NivelSemaforo, { emoji: string; textoCliente: string }> = {
  verde: { emoji: '🟢', textoCliente: 'Le queda igual que la original' },
  amarillo: { emoji: '🟡', textoCliente: 'Le queda, pero revisamos que no roce' },
  rojo: { emoji: '🔴', textoCliente: 'No se la recomendamos' },
};

export interface OpcionesSemaforo {
  // En vista mecánico con "otro rin" activado, el rin distinto no pinta de rojo:
  // esas medidas se listan etiquetadas "requiere cambiar rines" y se juzgan por
  // diámetro y ancho. Por defecto (y en vista cliente) rin distinto = rojo.
  permitirOtroRin?: boolean;
}

export function evaluarSemaforo(
  original: Medida,
  alternativa: Medida,
  opciones: OpcionesSemaforo = {},
): Semaforo {
  const o = calcularMedida(original);
  const a = calcularMedida(alternativa);
  const difPct = Math.abs(((a.diametroMm - o.diametroMm) / o.diametroMm) * 100);
  const difAnchoAbs = Math.abs(alternativa.ancho - original.ancho);
  const mismoRin = original.rin === alternativa.rin;

  let nivel: NivelSemaforo;
  let detalle: string;
  if (!mismoRin && !opciones.permitirOtroRin) {
    nivel = 'rojo';
    detalle = `Rin distinto (${alternativa.rin}" contra ${original.rin}"): no se monta en el rin original.`;
  } else if (difPct > UMBRAL_AMARILLO_PCT || difAnchoAbs > UMBRAL_AMARILLO_ANCHO_MM) {
    nivel = 'rojo';
    detalle = `Fuera de rango: diámetro ${difPct.toFixed(1)}% (máx. ${UMBRAL_AMARILLO_PCT}%) y ancho ${difAnchoAbs} mm (máx. ${UMBRAL_AMARILLO_ANCHO_MM} mm).`;
  } else if (difPct > UMBRAL_VERDE_PCT || difAnchoAbs > UMBRAL_VERDE_ANCHO_MM) {
    nivel = 'amarillo';
    detalle = `Diámetro ${difPct.toFixed(1)}% y ancho ${difAnchoAbs} mm: entra en el rango amarillo (verde hasta ${UMBRAL_VERDE_PCT}% y ${UMBRAL_VERDE_ANCHO_MM} mm).`;
  } else {
    nivel = 'verde';
    detalle = `Diámetro ${difPct.toFixed(1)}% y ancho ${difAnchoAbs} mm: dentro del rango verde (hasta ${UMBRAL_VERDE_PCT}% y ${UMBRAL_VERDE_ANCHO_MM} mm).`;
  }
  return { nivel, ...TEXTO_SEMAFORO[nivel], detalle };
}

// Veredicto legado (compatibilidad con la comparación manual): se deriva del semáforo.
export type NivelVeredicto = 'ok' | 'precaucion' | 'no';

export interface Veredicto {
  nivel: NivelVeredicto;
  icono: string;
  titulo: string;
  detalle: string;
}

export interface Comparacion {
  original: CalculoMedida;
  alternativa: CalculoMedida;
  // Nombres WEB-BRIEF03
  difDiametroMm: number;
  difDiametroPct: number;
  difAnchoMm: number;
  difCostadoMm: number;
  cambioAlturaCocheMm: number; // cuánto sube (positivo) o baja el coche
  velocidadReal100: number; // km/h reales cuando el tablero marca 100
  rinRecomendado: RinRecomendado; // para la medida alternativa
  semaforo: Semaforo;
  // Alias legados
  diferenciaMm: number;
  diferenciaPct: number;
  diferenciaAnchoMm: number;
  velocidadReal: number;
  veredicto: Veredicto;
  avisos: string[];
}

export function parseMedida(input: string): Medida | null {
  const s = input.trim().toUpperCase();
  // Formatos: 265/50 R16, 265/50R16, 265 50 16, 265/50/16, 265-50-16, P265/50R16, LT265/70R17
  const m = s.match(/(\d{3})\s*[\/\-\s]\s*(\d{2})\s*[\/\-\sRZ]*\s*(\d{2})/);
  if (m) {
    return { ancho: Number(m[1]), perfil: Number(m[2]), rin: Number(m[3]) };
  }
  // Compacto: 2655016 (3+2+2)
  const c = s.match(/^(\d{3})(\d{2})(\d{2})$/);
  if (c) {
    return { ancho: Number(c[1]), perfil: Number(c[2]), rin: Number(c[3]) };
  }
  return null;
}

export function formatoMedida(m: Medida): string {
  return `${m.ancho}/${m.perfil} R${m.rin}`;
}

/** Clave canónica para comparar medidas ("225/50 R16"), venga el formato que venga. */
export function claveMedida(s: string): string {
  const p = parseMedida(s);
  if (p) return formatoMedida(p);
  return s.trim().toUpperCase().replace(/\s+/g, ' ');
}

export function calcularMedida(m: Medida): CalculoMedida {
  const costadoMm = (m.ancho * m.perfil) / 100;
  const diametroMm = m.rin * 25.4 + 2 * costadoMm;
  const circunferenciaMm = Math.PI * diametroMm;
  const vueltasPorKm = circunferenciaMm > 0 ? 1000000 / circunferenciaMm : 0;
  return { medida: m, costadoMm, diametroMm, circunferenciaMm, vueltasPorKm };
}

/** Ancho de rin recomendado (en pulgadas), regla de taller redondeada a 0.5". */
export function rinRecomendadoPara(anchoMm: number): RinRecomendado {
  const aMedia = (x: number) => Math.round(x * 2) / 2;
  return {
    min: aMedia((anchoMm * 0.7) / 25.4),
    max: aMedia((anchoMm * 0.85) / 25.4),
  };
}

export function formatoRinRecomendado(r: RinRecomendado): string {
  return `${r.min.toFixed(1)}–${r.max.toFixed(1)} in`;
}

/** Velocidad real cuando el tablero marca `tablero` km/h. */
export function velocidadAlTablero(original: Medida, alternativa: Medida, tablero: number): number {
  const o = calcularMedida(original).diametroMm;
  const a = calcularMedida(alternativa).diametroMm;
  return o > 0 ? tablero * (a / o) : tablero;
}

export function compararMedidas(
  original: Medida,
  alternativa: Medida,
  opciones: OpcionesSemaforo = {},
): Comparacion {
  const o = calcularMedida(original);
  const a = calcularMedida(alternativa);
  const difDiametroMm = a.diametroMm - o.diametroMm;
  const difDiametroPct = (difDiametroMm / o.diametroMm) * 100;
  const difAnchoMm = alternativa.ancho - original.ancho;
  const difCostadoMm = a.costadoMm - o.costadoMm;
  const cambioAlturaCocheMm = difDiametroMm / 2;
  const velocidadReal100 = o.diametroMm > 0 ? 100 * (a.diametroMm / o.diametroMm) : 100;
  const semaforo = evaluarSemaforo(original, alternativa, opciones);

  const nivelVeredicto: NivelVeredicto =
    semaforo.nivel === 'verde' ? 'ok' : semaforo.nivel === 'amarillo' ? 'precaucion' : 'no';
  const tituloVeredicto =
    semaforo.nivel === 'verde'
      ? 'Sí le queda'
      : semaforo.nivel === 'amarillo'
        ? 'Con precaución'
        : 'No recomendada';
  const veredicto: Veredicto = {
    nivel: nivelVeredicto,
    icono: semaforo.emoji,
    titulo: tituloVeredicto,
    detalle: semaforo.detalle,
  };

  const avisos: string[] = [];
  if (Math.abs(difAnchoMm) > UMBRAL_VERDE_ANCHO_MM) {
    avisos.push('Revisar que no roce con salpicadera o suspensión y que el rin la soporte.');
  }
  avisos.push('Respeta el índice de carga y velocidad de la original o mayor.');

  return {
    original: o,
    alternativa: a,
    difDiametroMm,
    difDiametroPct,
    difAnchoMm,
    difCostadoMm,
    cambioAlturaCocheMm,
    velocidadReal100,
    rinRecomendado: rinRecomendadoPara(alternativa.ancho),
    semaforo,
    diferenciaMm: difDiametroMm,
    diferenciaPct: difDiametroPct,
    diferenciaAnchoMm: difAnchoMm,
    velocidadReal: velocidadReal100,
    veredicto,
    avisos,
  };
}

// --- Texto en español sencillo (vista cliente) ---
// Prohibido: "%", "perfil", "diámetro", "índice", "aspect ratio". Siempre en cm con 1 decimal.
function cm1(mm: number): string {
  return (Math.abs(mm) / 10).toFixed(1);
}

export function textoCliente(comp: Comparacion): string[] {
  const frases: string[] = [];
  const difD = comp.difDiametroMm;
  const difA = comp.difAnchoMm;
  const difC = comp.difCostadoMm;

  // Altura total y cuánto sube/baja el coche (la mitad).
  if (Math.abs(difD) < 3) {
    frases.push('Es prácticamente igual de alta que la tuya; tu coche queda prácticamente igual.');
  } else if (difD > 0) {
    frases.push(
      `Es ${cm1(difD)} cm más alta que la tuya; tu coche queda ${Math.round(Math.abs(comp.cambioAlturaCocheMm))} mm más alto.`,
    );
  } else {
    frases.push(
      `Es ${cm1(difD)} cm más baja que la tuya; tu coche queda ${Math.round(Math.abs(comp.cambioAlturaCocheMm))} mm más bajo.`,
    );
  }

  // Ancho.
  if (Math.abs(difA) < 3) {
    frases.push('Es prácticamente igual de ancha que la tuya.');
  } else if (difA > 0) {
    frases.push(`Es ${cm1(difA)} cm más ancha: pisa un poco más de piso.`);
  } else {
    frases.push(`Es ${cm1(difA)} cm más angosta que la tuya.`);
  }

  // Costado (solo si el cambio se nota).
  if (difC >= 3) {
    frases.push('Tiene más llanta entre el rin y el piso: más cómoda en baches.');
  } else if (difC <= -3) {
    frases.push('Tiene menos costado: se siente más firme y deportiva.');
  }

  // Velocímetro.
  if (Math.abs(comp.velocidadReal100 - 100) >= 1) {
    frases.push(`Cuando tu tablero marque 100, irás a ${Math.round(comp.velocidadReal100)} km/h.`);
  } else {
    frases.push('Tu velocímetro no cambia.');
  }

  return frases;
}

// --- Generador de alternativas (WEB-BRIEF03) ---

export interface Alternativa {
  medida: Medida;
  comparacion: Comparacion;
  puntaje: number; // |difDiametroPct| × 10 + |difAnchoMm| / 10 (+5 si no hay existencia conocida)
  tieneExistencia: boolean;
  requiereCambiarRines: boolean;
}

export interface OpcionesAlternativas {
  incluirOtroRin?: boolean;
  // Medidas con existencia (claves canónicas, ver claveMedida). Sin este dato el
  // puntaje no suma el +5 y tieneExistencia queda en false (existencia desconocida).
  existentes?: ReadonlySet<string>;
}

/**
 * Alternativas del mismo rin (ancho 135–335 de 10 en 10, perfil 25–85 de 5 en 5),
 * más otro rin (±1, ±2) si `incluirOtroRin`. Se queda con |dif. de diámetro| ≤ 4%
 * y ancho ≤ 30 mm (las rojas no salen en la lista), ordenadas por puntaje.
 * Devuelve el arreglo completo ordenado; la pantalla muestra las primeras 12 y "ver más" agrega de 12 en 12.
 */
export function alternativas(original: Medida, opciones: OpcionesAlternativas = {}): Alternativa[] {
  const incluirOtroRin = opciones.incluirOtroRin ?? false;
  const existentes = opciones.existentes;
  const rines = incluirOtroRin
    ? [original.rin, original.rin - 1, original.rin + 1, original.rin - 2, original.rin + 2]
    : [original.rin];

  const salida: Alternativa[] = [];
  for (const rin of rines) {
    if (rin < 12 || rin > 30) continue;
    for (let ancho = 135; ancho <= 335; ancho += 10) {
      for (let perfil = 25; perfil <= 85; perfil += 5) {
        if (ancho === original.ancho && perfil === original.perfil && rin === original.rin) continue;
        const m: Medida = { ancho, perfil, rin };
        const comp = compararMedidas(original, m, { permitirOtroRin: incluirOtroRin });
        if (Math.abs(comp.difDiametroPct) > UMBRAL_AMARILLO_PCT) continue;
        if (Math.abs(comp.difAnchoMm) > UMBRAL_AMARILLO_ANCHO_MM) continue;
        const tieneExistencia = existentes ? existentes.has(formatoMedida(m)) : false;
        const puntaje =
          Math.abs(comp.difDiametroPct) * 10 + Math.abs(comp.difAnchoMm) / 10 + (!existentes || tieneExistencia ? 0 : 5);
        salida.push({
          medida: m,
          comparacion: comp,
          puntaje,
          tieneExistencia,
          requiereCambiarRines: rin !== original.rin,
        });
      }
    }
  }

  salida.sort((a, b) => {
    if (a.puntaje !== b.puntaje) return a.puntaje - b.puntaje;
    const pctA = Math.abs(a.comparacion.difDiametroPct);
    const pctB = Math.abs(b.comparacion.difDiametroPct);
    if (pctA !== pctB) return pctA - pctB;
    const anchoA = Math.abs(a.comparacion.difAnchoMm);
    const anchoB = Math.abs(b.comparacion.difAnchoMm);
    if (anchoA !== anchoB) return anchoA - anchoB;
    return formatoMedida(a.medida).localeCompare(formatoMedida(b.medida));
  });
  return salida;
}

/** Genera medidas candidatas del mismo rin dentro de ±3%, anchos de 10 en 10, perfiles de 5 en 5, ±40mm de ancho. */
export function generarCandidatas(original: Medida): Medida[] {
  const base = calcularMedida(original);
  const candidatos: Medida[] = [];
  for (let ancho = original.ancho - 40; ancho <= original.ancho + 40; ancho += 10) {
    if (ancho < 125 || ancho > 355) continue;
    for (let perfil = original.perfil - 25; perfil <= original.perfil + 25; perfil += 5) {
      if (perfil < 25 || perfil > 95) continue;
      if (ancho === original.ancho && perfil === original.perfil) continue;
      const m = { ancho, perfil, rin: original.rin };
      const d = calcularMedida(m).diametroMm;
      const diffPct = Math.abs(((d - base.diametroMm) / base.diametroMm) * 100);
      if (diffPct <= 3) candidatos.push(m);
    }
  }
  // ordenar por diferencia absoluta
  candidatos.sort((a, b) => {
    const da = Math.abs(calcularMedida(a).diametroMm - base.diametroMm);
    const db = Math.abs(calcularMedida(b).diametroMm - base.diametroMm);
    return da - db;
  });
  return candidatos;
}

export function fmtMm(n: number): string {
  return n.toFixed(1);
}

export function fmtPct(n: number): string {
  const sign = n > 0 ? '+' : '';
  return `${sign}${n.toFixed(1)}%`;
}
