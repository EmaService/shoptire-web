// Tiempos de entrega que ve el cliente (Ray 2-dic-2026).
// Tienda = hoy; Águilas Inmediato ~1 h; Bodega Tlalpan ~30 min; Águilas+Uber ~12 h;
// todos los demás proveedores = de 12 a 24 h después del anticipo.
export type Tono = 'verde' | 'azul' | 'gris';
export interface Entrega { dias: number; label: string; corto: string; tono: Tono }

export const GRUPOS: Record<number, Entrega> = {
  0: { dias: 0, label: 'En tienda · llévatela hoy', corto: 'En tienda', tono: 'verde' },
  1: { dias: 1, label: 'Llega hoy · ~1 hora', corto: 'Llega hoy (~1 h)', tono: 'azul' },
  2: { dias: 2, label: 'Llega en ~12 horas', corto: '~12 horas', tono: 'azul' },
  3: { dias: 3, label: 'De 12 a 24 horas tras tu anticipo', corto: '12 a 24 h', tono: 'gris' },
  4: { dias: 4, label: 'Sobre pedido · ~5 días', corto: '~5 días', tono: 'gris' },
};

export function entregaPorDias(d: number | null | undefined): Entrega {
  return GRUPOS[d ?? 3] ?? GRUPOS[3];
}

export function entregaPorLetra(letra: string): Entrega {
  const l = (letra || '').toUpperCase();
  if (l === 'T') return GRUPOS[0];
  if (l === 'G') return { ...GRUPOS[1], label: 'Llega hoy · ~30 min', corto: 'Llega hoy (~30 min)' };
  if (l === 'A') return GRUPOS[1];
  if (l === 'C') return GRUPOS[2];
  if (l === 'E') return GRUPOS[4];
  return GRUPOS[3];
}

export const TONO_CLASES: Record<Tono, { chip: string; dot: string }> = {
  verde: { chip: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200', dot: 'bg-emerald-500' },
  azul:  { chip: 'bg-sky-50 text-sky-700 ring-1 ring-sky-200',             dot: 'bg-sky-500' },
  gris:  { chip: 'bg-slate-100 text-slate-600 ring-1 ring-slate-200',      dot: 'bg-slate-400' },
};
