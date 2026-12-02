import { entregaPorDias, TONO_CLASES } from '@/lib/entrega';

interface Llanta {
  tabla_origen: string;
  id: number;
  marca_col: string;
  modelo: string;
  medida: string;
  precio: string | number;
  stock: number;
  disponibilidad: string;
  entrega_dias: number;
}

export default function LlantaCard({ llanta }: { llanta: Llanta }) {
  const precio = typeof llanta.precio === 'string' ? parseFloat(llanta.precio) : llanta.precio;
  const precioFmt = precio.toLocaleString('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 });
  const e = entregaPorDias(llanta.entrega_dias);
  const t = TONO_CLASES[e.tono];

  return (
    <a
      href={`/llanta/${llanta.tabla_origen}/${llanta.id}`}
      className="group bg-white rounded-card shadow-soft hover:shadow-lift p-5 flex flex-col gap-4 transition-shadow duration-200"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-bold text-brand-red uppercase tracking-widest truncate">{llanta.marca_col}</p>
          <p className="text-sm text-slate-600 mt-1 leading-snug line-clamp-2">{llanta.modelo}</p>
        </div>
        <span className={`flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full shrink-0 ${t.chip}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${t.dot}`} />
          {e.corto}
        </span>
      </div>

      <div className="flex items-end justify-between mt-auto gap-2">
        <div>
          <span className="font-mono text-sm font-medium text-slate-700 bg-slate-100 px-2.5 py-1 rounded-full">{llanta.medida}</span>
          <p className="font-mono text-[10px] text-slate-400 mt-1.5 px-1">Cód. {llanta.tabla_origen}-{llanta.id}</p>
        </div>
        <span className="font-heading text-2xl font-extrabold text-brand-ink tabular">{precioFmt}</span>
      </div>

      <span className="text-sm text-center font-bold text-white bg-brand-ink group-hover:bg-brand-red rounded-full py-3 transition-colors">
        Ver y apartar
      </span>
    </a>
  );
}
