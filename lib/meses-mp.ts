// Tasas de Mercado Pago para pagos diferidos.
// Fuente: /home/ubuntu/llantera-agente/lib/meses-mp.js (bot de WhatsApp, decisi?n de Ray 12-dic).
// Si las tasas cambian en el bot, se deben actualizar aqu? tambi?n. NO usar otras tasas.

export const COMISION_MP = 2.52; // % que se cobra siempre que se paga con tarjeta

// Tasas por plazo (ya con IVA), adem?s de la comisi?n.
export const TASAS_PLAZO_MP: Record<number, number> = {
  3: 3.25,
  6: 5.34,
  9: 8.47,
  12: 11.6,
};

export const PLAZOS = [3, 6, 9, 12] as const;
export type Plazo = (typeof PLAZOS)[number];

export type TipoPago = 'contado' | 'tarjeta_1' | 'meses';

export function redondearArribaPeso(n: number): number {
  return Math.ceil(n - 1e-9);
}

/** Porcentaje total que aplica Mercado Pago para un plazo dado. */
export function porcentajeMp(plazo: Plazo): number {
  return COMISION_MP + (TASAS_PLAZO_MP[plazo] ?? 0);
}

export interface ResultadoCalculo {
  total: number;
  mensualidad: number | null; // null si no es a meses
  pagos: number; // 1 para contado/una exhibici?n, N para meses
  porcentajeAplicado: number;
}

export function calcularTotal(
  contado: number,
  tipo: TipoPago,
  plazo: Plazo | null,
  porcentajeTotal: number,
): ResultadoCalculo {
  const base = Math.max(0, contado);
  if (tipo === 'contado') {
    return { total: redondearArribaPeso(base), mensualidad: null, pagos: 1, porcentajeAplicado: 0 };
  }
  const p = Math.max(0, porcentajeTotal);
  const divisor = 1 - p / 100;
  const total = divisor > 0 ? redondearArribaPeso(base / divisor) : redondearArribaPeso(base);
  if (tipo === 'tarjeta_1' || !plazo) {
    return { total, mensualidad: null, pagos: 1, porcentajeAplicado: p };
  }
  const mensualidad = redondearArribaPeso(total / plazo);
  return { total, mensualidad, pagos: plazo, porcentajeAplicado: p };
}

export function calcularConMp(contado: number, tipo: TipoPago, plazo: Plazo | null): ResultadoCalculo {
  let porcentaje = 0;
  if (tipo === 'tarjeta_1') porcentaje = COMISION_MP;
  if (tipo === 'meses' && plazo) porcentaje = porcentajeMp(plazo);
  return calcularTotal(contado, tipo, plazo, porcentaje);
}

export function formatoMXN(n: number): string {
  return n.toLocaleString('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 });
}

export function etiquetaPlazo(tipo: TipoPago, plazo: Plazo | null): string {
  if (tipo === 'contado') return 'Contado (efectivo/transferencia)';
  if (tipo === 'tarjeta_1') return 'Tarjeta en una sola exhibici?n';
  return `Tarjeta a ${plazo} meses`;
}
