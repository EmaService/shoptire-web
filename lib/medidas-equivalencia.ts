// Cálculos de equivalencia de llantas.
// Fórmulas y umbrales según WEB-BRIEF01 (ShopTire).

export interface Medida {
  ancho: number;   // mm
  perfil: number;  // %
  rin: number;     // pulgadas
}

export interface CalculoMedida {
  medida: Medida;
  costadoMm: number;
  diametroMm: number;
}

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
  diferenciaMm: number;      // alternativa - original
  diferenciaPct: number;     // sobre original
  velocidadReal100: number;  // km/h reales cuando el velocímetro marca 100
  diferenciaAnchoMm: number; // alternativa - original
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

export function calcularMedida(m: Medida): CalculoMedida {
  const costadoMm = (m.ancho * m.perfil) / 100;
  const diametroMm = m.rin * 25.4 + 2 * costadoMm;
  return { medida: m, costadoMm, diametroMm };
}

export function compararMedidas(original: Medida, alternativa: Medida): Comparacion {
  const o = calcularMedida(original);
  const a = calcularMedida(alternativa);
  const diferenciaMm = a.diametroMm - o.diametroMm;
  const diferenciaPct = (diferenciaMm / o.diametroMm) * 100;
  const velocidadReal100 = 100 * (a.diametroMm / o.diametroMm);
  const diferenciaAnchoMm = a.medida.ancho - o.medida.ancho;
  const absPct = Math.abs(diferenciaPct);
  const mismoRin = o.medida.rin === a.medida.rin;

  let veredicto: Veredicto;
  if (!mismoRin || absPct > 5) {
    veredicto = {
      nivel: 'no',
      icono: '❌',
      titulo: 'No recomendada',
      detalle: !mismoRin
        ? 'El rin es distinto al de la llanta original; no se puede montar.'
        : `La diferencia de diámetro es de ${diferenciaPct >= 0 ? '+' : ''}${diferenciaPct.toFixed(1)}% (más de 5%).`,
    };
  } else if (absPct <= 3) {
    veredicto = {
      nivel: 'ok',
      icono: '✅',
      titulo: 'Sí le queda',
      detalle: `La diferencia de diámetro es de ${diferenciaPct >= 0 ? '+' : ''}${diferenciaPct.toFixed(1)}% (dentro de ±3%).`,
    };
  } else {
    veredicto = {
      nivel: 'precaucion',
      icono: '⚠️',
      titulo: 'Con precaución',
      detalle: `La diferencia de diámetro es de ${diferenciaPct >= 0 ? '+' : ''}${diferenciaPct.toFixed(1)}% (entre 3% y 5%). Revisa que no roce y considera el cambio en el velocímetro.`,
    };
  }

  const avisos: string[] = [];
  if (Math.abs(diferenciaAnchoMm) > 20) {
    avisos.push('Revisar que no roce con salpicadera o suspensión y que el rin la soporte.');
  }
  avisos.push('Respeta el índice de carga y velocidad de la original o mayor.');

  return {
    original: o,
    alternativa: a,
    diferenciaMm,
    diferenciaPct,
    velocidadReal100,
    diferenciaAnchoMm,
    veredicto,
    avisos,
  };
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
