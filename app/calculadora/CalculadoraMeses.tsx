'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Copy, Printer, Search, Check, MessageCircle } from 'lucide-react';
import {
  COMISION_MP,
  PLAZOS,
  type Plazo,
  type TipoPago,
  calcularTotal,
  formatoMXN,
  porcentajeMp,
  redondearArribaPeso,
} from '@/lib/meses-mp';

interface Llanta {
  id: number | string;
  tabla_origen: string;
  marca_col: string;
  modelo: string;
  medida: string;
  precio: number | string;
  stock: number;
  disponibilidad: string;
  entrega_dias: number;
}

function precioNum(p: number | string): number {
  return typeof p === 'string' ? parseFloat(p) : p;
}

function hoyMX(): string {
  return new Date().toLocaleDateString('es-MX', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function soloDigitos(s: string): string {
  return s.replace(/\D/g, '');
}

interface Props {
  initialMedida?: string;
  initialModelo?: string;
  initialPrecio?: number;
  initialCantidad?: number;
}

export default function CalculadoraMeses({ initialMedida, initialModelo, initialPrecio, initialCantidad }: Props) {
  const inicialNombre = [initialMedida, initialModelo].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
  const inicialCantidad = initialCantidad && initialCantidad >= 1 && initialCantidad <= 8 ? initialCantidad : 4;
  const inicialMonto = initialPrecio ? redondearArribaPeso(initialPrecio * inicialCantidad) : 0;
  // Llanta
  const [modoLlanta, setModoLlanta] = useState<'catalogo' | 'manual'>(initialMedida || initialModelo ? 'manual' : 'catalogo');
  const [query, setQuery] = useState(initialMedida || '');
  const [resultados, setResultados] = useState<Llanta[]>([]);
  const [buscando, setBuscando] = useState(false);
  const [llantaSel, setLlantaSel] = useState<Llanta | null>(null);
  const [mostrarResultados, setMostrarResultados] = useState(false);
  const [manualNombre, setManualNombre] = useState(inicialNombre);
  const debounceRef = useRef<number | null>(null);

  // Cálculo
  const [cantidad, setCantidad] = useState(inicialCantidad);
  const [monto, setMonto] = useState<number>(inicialMonto);
  const [terminal, setTerminal] = useState<'mp' | 'otra'>('mp');
  const [tipoPago, setTipoPago] = useState<TipoPago>('meses');
  const [plazo, setPlazo] = useState<Plazo>(6);
  const [porcentaje, setPorcentaje] = useState<string>(String(porcentajeMp(6)));
  const [porcentajeEditado, setPorcentajeEditado] = useState(false);

  // Cotización
  const [nombreCliente, setNombreCliente] = useState('');
  const [waCliente, setWaCliente] = useState('');
  const [copiado, setCopiado] = useState(false);

  // Buscar en catálogo
  useEffect(() => {
    if (modoLlanta !== 'catalogo') return;
    const q = query.trim();
    if (q.length < 3) {
      setResultados([]);
      return;
    }
    if (debounceRef.current) window.clearTimeout(debounceRef.current);
    debounceRef.current = window.setTimeout(async () => {
      setBuscando(true);
      try {
        const res = await fetch(`/api/catalog?medida=${encodeURIComponent(q)}&limit=12`);
        const data = await res.json();
        setResultados(data?.items || []);
        setMostrarResultados(true);
      } catch {
        setResultados([]);
      } finally {
        setBuscando(false);
      }
    }, 350);
    return () => {
      if (debounceRef.current) window.clearTimeout(debounceRef.current);
    };
  }, [query, modoLlanta]);

  // Al elegir llanta
  function seleccionarLlanta(l: Llanta) {
    setLlantaSel(l);
    setQuery(l.medida);
    setMostrarResultados(false);
    const p = precioNum(l.precio);
    setCantidad(4);
    setMonto(redondearArribaPeso(p * 4));
  }

  // Actualizar monto cuando cambia cantidad si hay llanta seleccionada
  useEffect(() => {
    if (llantaSel && modoLlanta === 'catalogo') {
      setMonto(redondearArribaPeso(precioNum(llantaSel.precio) * cantidad));
    }
  }, [cantidad, llantaSel, modoLlanta]);

  // Auto-llenar porcentaje MP al cambiar plazo/tipo/terminal (salvo edición manual)
  useEffect(() => {
    if (terminal !== 'mp') return;
    if (porcentajeEditado) return;
    if (tipoPago === 'contado') {
      setPorcentaje('0');
    } else if (tipoPago === 'tarjeta_1') {
      setPorcentaje(String(COMISION_MP));
    } else {
      setPorcentaje(String(porcentajeMp(plazo)));
    }
  }, [terminal, tipoPago, plazo, porcentajeEditado]);

  // Cuando cambia plazo o tipo o terminal a MP, resetear edición manual
  function onCambioPlazo(nuevoTipo: TipoPago, nuevoPlazo: Plazo | null) {
    setTipoPago(nuevoTipo);
    if (nuevoPlazo) setPlazo(nuevoPlazo);
    setPorcentajeEditado(false);
  }

  function onCambioTerminal(t: 'mp' | 'otra') {
    setTerminal(t);
    setPorcentajeEditado(false);
    if (t === 'mp') {
      if (tipoPago === 'contado') setPorcentaje('0');
      else if (tipoPago === 'tarjeta_1') setPorcentaje(String(COMISION_MP));
      else setPorcentaje(String(porcentajeMp(plazo)));
    }
    // si cambia a otra, mantiene el valor actual para que lo edite
  }

  function onCambioPorcentaje(v: string) {
    setPorcentaje(v);
    setPorcentajeEditado(true);
  }

  const porcentajeNum = Math.max(0, parseFloat(porcentaje) || 0);

  const resultado = useMemo(
    () => calcularTotal(monto, tipoPago, tipoPago === 'meses' ? plazo : null, porcentajeNum),
    [monto, tipoPago, plazo, porcentajeNum],
  );

  const resultadoContado = useMemo(() => redondearArribaPeso(Math.max(0, monto)), [monto]);
  const diferencia = Math.max(0, resultado.total - resultadoContado);

  // Tabla comparativa
  const filasTabla = useMemo(() => {
    const filas: { label: string; total: number; mensualidad: number | null; pagos: number; tipo: TipoPago; plazo: Plazo | null; pct: number }[] = [];
    const pctPara = (tp: TipoPago, pl: Plazo | null) => {
      if (terminal === 'mp') {
        if (tp === 'contado') return 0;
        if (tp === 'tarjeta_1') return COMISION_MP;
        return pl ? porcentajeMp(pl) : 0;
      }
      // otra terminal: usa el porcentaje ingresado
      if (tp === 'contado') return 0;
      return porcentajeNum;
    };
    const push = (label: string, tp: TipoPago, pl: Plazo | null) => {
      const pct = pctPara(tp, pl);
      const r = calcularTotal(monto, tp, pl, pct);
      filas.push({ label, total: r.total, mensualidad: r.mensualidad, pagos: r.pagos, tipo: tp, plazo: pl, pct });
    };
    push('Contado (efectivo/transferencia)', 'contado', null);
    push('Tarjeta en una sola exhibición', 'tarjeta_1', null);
    for (const p of PLAZOS) push(`${p} meses`, 'meses', p);
    return filas;
  }, [monto, terminal, porcentajeNum]);

  function nombreLlanta(): string {
    if (modoLlanta === 'catalogo' && llantaSel) {
      const base = (llantaSel.modelo || '').trim();
      const med = (llantaSel.medida || '').trim();
      const nombre = med && base.includes(med) ? base : `${med} ${base}`.trim();
      return `${cantidad} × ${nombre}`.trim();
    }
    const n = manualNombre.trim();
    if (n) return `${cantidad} × ${n}`.trim();
    return `${cantidad} llanta(s)`;
  }
  function lineaPago(): string {
    if (tipoPago === 'contado') {
      return `Precio de contado: ${formatoMXN(resultado.total)}`;
    }
    if (tipoPago === 'tarjeta_1') {
      return `Pago con tarjeta en una sola exhibición: ${formatoMXN(resultado.total)}`;
    }
    const p = plazo;
    const etiqueta = p === 3 ? `Pago con tarjeta a ${p} meses sin intereses` : `Pago diferido con tarjeta a ${p} meses`;
    return `${etiqueta}: ${formatoMXN(resultado.total)} â†’ ${p} pagos de ${formatoMXN(resultado.mensualidad ?? 0)}`;
  }

  function textoCotizacion(): string {
    const lineas = [
      '🛞 Cotización ShopTire',
    ];
    const nombre = nombreCliente.trim();
    if (nombre) lineas.push(`Cliente: ${nombre}`);
    lineas.push(`Llanta: ${nombreLlanta()}`);
    lineas.push(`Precio de contado: ${formatoMXN(resultadoContado)}`);
    if (tipoPago !== 'contado') {
      lineas.push(lineaPago());
    }
    lineas.push(`Precios con IVA incluido, válidos hoy (${hoyMX()}).`);
    lineas.push('ShopTire · Huehuetán 286, Tlalpan · WhatsApp 55 1289 9120');
    return lineas.join('\n');
  }

  function abrirWhatsApp() {
    const texto = encodeURIComponent(textoCotizacion());
    const digitos = soloDigitos(waCliente);
    const url = digitos.length === 10
      ? `https://wa.me/52${digitos}?text=${texto}`
      : `https://wa.me/?text=${texto}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  async function copiarTexto() {
    try {
      await navigator.clipboard.writeText(textoCotizacion());
    } catch {
      const ta = document.createElement('textarea');
      ta.value = textoCotizacion();
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiado(true);
    window.setTimeout(() => setCopiado(false), 2000);
  }

  function imprimir() {
    window.print();
  }

  const nombreClienteLimpio = nombreCliente.trim();

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-card shadow-soft p-5 sm:p-6 space-y-5 print:hidden">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <h2 className="font-heading font-bold text-lg text-brand-ink">Datos de la llanta</h2>
          <div className="inline-flex rounded-full bg-slate-100 p-1 text-sm font-semibold">
            <button
              type="button"
              onClick={() => { setModoLlanta('catalogo'); setLlantaSel(null); }}
              className={`px-3 py-2 rounded-full min-h-[44px] ${modoLlanta === 'catalogo' ? 'bg-brand-ink text-white' : 'text-slate-600'}`}
            >
              Del catálogo
            </button>
            <button
              type="button"
              onClick={() => { setModoLlanta('manual'); setLlantaSel(null); }}
              className={`px-3 py-2 rounded-full min-h-[44px] ${modoLlanta === 'manual' ? 'bg-brand-ink text-white' : 'text-slate-600'}`}
            >
              Escribir otra
            </button>
          </div>
        </div>

        {modoLlanta === 'catalogo' ? (
          <div className="relative">
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Buscar por medida</label>
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => { setQuery(e.target.value); setLlantaSel(null); }}
                onFocus={() => resultados.length > 0 && setMostrarResultados(true)}
                placeholder="Ej. 205/55 R16"
                className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-red min-h-[44px]"
              />
            </div>
            {buscando && <p className="text-xs text-slate-500 mt-2">Buscando...</p>}
            {mostrarResultados && resultados.length > 0 && !llantaSel && (
              <div className="absolute z-20 mt-2 w-full bg-white border border-slate-200 rounded-2xl shadow-lift max-h-72 overflow-auto">
                {resultados.map((l) => (
                  <button
                    key={`${l.tabla_origen}-${l.id}`}
                    type="button"
                    onClick={() => seleccionarLlanta(l)}
                    className="w-full text-left px-4 py-3 hover:bg-slate-50 border-b border-slate-100 last:border-b-0 min-h-[44px]"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-brand-ink">{l.modelo}</p>
                        <p className="text-xs text-slate-500">{l.medida} · {l.disponibilidad}</p>
                      </div>
                      <span className="font-heading font-bold text-brand-ink shrink-0">{formatoMXN(precioNum(l.precio))}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
            {llantaSel && (
              <p className="text-sm text-emerald-700 mt-2 flex items-center gap-1.5">
                <Check className="w-4 h-4" /> Seleccionada: {llantaSel.modelo} ({formatoMXN(precioNum(llantaSel.precio))} c/u)
              </p>
            )}
          </div>
        ) : (
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Llanta (modelo y medida)</label>
            <input
              type="text"
              value={manualNombre}
              onChange={(e) => setManualNombre(e.target.value)}
              placeholder="Ej. 205/55 R16 Compasal Blazer HP"
              className="w-full px-4 py-3 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-red min-h-[44px]"
            />
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Cantidad</label>
            <input
              type="number"
              min={1}
              max={8}
              value={cantidad}
              onChange={(e) => setCantidad(Math.min(8, Math.max(1, parseInt(e.target.value || '1', 10))))}
              className="w-full px-4 py-3 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-red min-h-[44px]"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Monto de contado (MXN)</label>
            <input
              type="number"
              min={0}
              step="1"
              value={monto || ''}
              onChange={(e) => setMonto(Math.max(0, parseFloat(e.target.value || '0')))}
              placeholder="0"
              className="w-full px-4 py-3 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-red min-h-[44px]"
            />
            <p className="text-xs text-slate-500 mt-1">Puedes editarlo a mano.</p>
          </div>
        </div>
      </div>
      <div className="bg-white rounded-card shadow-soft p-5 sm:p-6 space-y-5 print:hidden">
        <h2 className="font-heading font-bold text-lg text-brand-ink">Forma de pago</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Terminal</label>
            <select
              value={terminal}
              onChange={(e) => onCambioTerminal(e.target.value as 'mp' | 'otra')}
              className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-brand-red min-h-[44px]"
            >
              <option value="mp">Mercado Pago</option>
              <option value="otra">Otra terminal</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Porcentaje total {terminal === 'mp' ? '(Mercado Pago)' : '(manual)'}
            </label>
            <div className="relative">
              <input
                type="number"
                min={0}
                step="0.01"
                value={porcentaje}
                onChange={(e) => onCambioPorcentaje(e.target.value)}
                className="w-full px-4 py-3 pr-10 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-red min-h-[44px]"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 font-semibold">%</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {terminal === 'mp'
                ? 'Se llena solo según el plazo. Puedes ajustarlo a mano para un caso puntual.'
                : 'Escribe el porcentaje total que cobra tu terminal para este plazo.'}
            </p>
          </div>
        </div>

        <div>
          <p className="block text-sm font-semibold text-slate-700 mb-2">Plazo</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {([
              { label: 'Contado', tipo: 'contado' as TipoPago, plazo: null },
              { label: '1 exhibición', tipo: 'tarjeta_1' as TipoPago, plazo: null },
              { label: '3 meses', tipo: 'meses' as TipoPago, plazo: 3 as Plazo },
              { label: '6 meses', tipo: 'meses' as TipoPago, plazo: 6 as Plazo },
              { label: '9 meses', tipo: 'meses' as TipoPago, plazo: 9 as Plazo },
              { label: '12 meses', tipo: 'meses' as TipoPago, plazo: 12 as Plazo },
            ]).map((op) => {
              const activo = tipoPago === op.tipo && (op.tipo !== 'meses' || plazo === op.plazo);
              return (
                <button
                  key={op.label}
                  type="button"
                  onClick={() => onCambioPlazo(op.tipo, op.plazo)}
                  className={`min-h-[44px] px-3 py-2 rounded-2xl text-sm font-semibold border transition-colors ${
                    activo ? 'bg-brand-ink text-white border-brand-ink' : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                  }`}
                >
                  {op.label}
                </button>
              );
            })}
          </div>
          {tipoPago === 'meses' && plazo === 3 && (
            <p className="text-xs text-emerald-700 mt-2 font-medium">3 meses: se puede decir &quot;sin intereses&quot;.</p>
          )}
          {tipoPago === 'meses' && plazo !== 3 && (
            <p className="text-xs text-slate-500 mt-2">De 6 a 12 meses se muestra como &quot;pago diferido con tarjeta&quot;.</p>
          )}
        </div>
      </div>

      {/* Resultado */}
      <div className="bg-brand-ink text-white rounded-card shadow-lift p-5 sm:p-6 print:bg-white print:text-brand-ink print:shadow-none print:border print:border-slate-200">
        <p className="text-xs font-bold uppercase tracking-widest text-white/70 print:text-slate-500">Resultado</p>
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <p className="text-sm text-white/80 print:text-slate-600">Total a pagar</p>
            <p className="font-heading text-3xl sm:text-4xl font-extrabold tabular mt-1">{formatoMXN(resultado.total)}</p>
          </div>
          <div>
            <p className="text-sm text-white/80 print:text-slate-600">Mensualidad</p>
            <p className="font-heading text-2xl sm:text-3xl font-extrabold tabular mt-1">
              {resultado.mensualidad ? `${resultado.pagos} pagos de ${formatoMXN(resultado.mensualidad)}` : '—'}
            </p>
          </div>
          <div>
            <p className="text-sm text-white/80 print:text-slate-600">Diferencia vs contado</p>
            <p className="font-heading text-2xl sm:text-3xl font-extrabold tabular mt-1">
              {diferencia > 0 ? `+${formatoMXN(diferencia)}` : formatoMXN(0)}
            </p>
          </div>
        </div>
        <p className="text-xs text-white/60 mt-4 print:text-slate-500">
          Cálculo con porcentaje total del {porcentajeNum.toFixed(2)}%. Precios con IVA incluido.
        </p>
      </div>

      {/* Tabla comparativa */}
      <div className="bg-white rounded-card shadow-soft p-5 sm:p-6 print:hidden">
        <h2 className="font-heading font-bold text-lg text-brand-ink mb-1">Comparativa de plazos</h2>
        <p className="text-sm text-slate-500 mb-4">
          {terminal === 'mp' ? 'Tasas de Mercado Pago.' : `Otra terminal (mismo porcentaje ${porcentajeNum.toFixed(2)}% aplicado a cada opción con tarjeta).`} Monto base: {formatoMXN(resultadoContado)}.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[520px]">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="py-2 pr-3 font-semibold">Plazo</th>
                <th className="py-2 pr-3 font-semibold">Porcentaje</th>
                <th className="py-2 pr-3 font-semibold">Total</th>
                <th className="py-2 pr-3 font-semibold">Mensualidad</th>
                <th className="py-2 font-semibold">Diferencia</th>
              </tr>
            </thead>
            <tbody>
              {filasTabla.map((f) => {
                const activo = tipoPago === f.tipo && (f.tipo !== 'meses' || plazo === f.plazo);
                const dif = Math.max(0, f.total - resultadoContado);
                return (
                  <tr key={f.label} className={`border-b border-slate-100 ${activo ? 'bg-slate-50' : ''}`}>
                    <td className="py-3 pr-3 font-medium text-brand-ink">
                      {f.label}
                      {activo && <span className="ml-2 text-[10px] uppercase tracking-wide bg-brand-red text-white px-2 py-0.5 rounded-full">Seleccionado</span>}
                    </td>
                    <td className="py-3 pr-3 tabular">{f.pct.toFixed(2)}%</td>
                    <td className="py-3 pr-3 font-semibold tabular">{formatoMXN(f.total)}</td>
                    <td className="py-3 pr-3 tabular">{f.mensualidad ? `${f.pagos} de ${formatoMXN(f.mensualidad)}` : '—'}</td>
                    <td className="py-3 tabular text-slate-600">{dif > 0 ? `+${formatoMXN(dif)}` : '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Cotización */}
      <div className="bg-white rounded-card shadow-soft p-5 sm:p-6 space-y-5 print:hidden">
        <h2 className="font-heading font-bold text-lg text-brand-ink">Cotización</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Nombre del cliente (opcional)</label>
            <input
              type="text"
              value={nombreCliente}
              onChange={(e) => setNombreCliente(e.target.value)}
              placeholder="Nombre"
              className="w-full px-4 py-3 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-red min-h-[44px]"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">WhatsApp del cliente (opcional, 10 dígitos)</label>
            <input
              type="tel"
              value={waCliente}
              onChange={(e) => setWaCliente(soloDigitos(e.target.value).slice(0, 10))}
              placeholder="5512345678"
              className="w-full px-4 py-3 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-red min-h-[44px]"
            />
            <p className="text-xs text-slate-500 mt-1">Si lo dejas vacío, WhatsApp te dejará elegir el contacto.</p>
          </div>
        </div>

        <div>
          <p className="text-sm font-semibold text-slate-700 mb-2">Vista previa del mensaje</p>
          <pre className="whitespace-pre-wrap bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm text-slate-700 font-body leading-relaxed">{textoCotizacion()}</pre>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={abrirWhatsApp}
            className="inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold px-5 py-3.5 rounded-full min-h-[44px] transition-colors"
          >
            <MessageCircle className="w-5 h-5" /> Mandar por WhatsApp
          </button>
          <button
            type="button"
            onClick={imprimir}
            className="inline-flex items-center justify-center gap-2 bg-brand-ink hover:bg-slate-800 text-white font-bold px-5 py-3.5 rounded-full min-h-[44px] transition-colors"
          >
            <Printer className="w-5 h-5" /> Imprimir
          </button>
          <button
            type="button"
            onClick={copiarTexto}
            className="inline-flex items-center justify-center gap-2 bg-white hover:bg-slate-50 text-brand-ink font-bold px-5 py-3.5 rounded-full min-h-[44px] border border-slate-300 transition-colors"
          >
            {copiado ? <Check className="w-5 h-5 text-emerald-600" /> : <Copy className="w-5 h-5" />}
            {copiado ? 'Copiado' : 'Copiar texto'}
          </button>
        </div>
      </div>

      {/* Hoja imprimible */}
      <div className="hidden print:block bg-white text-brand-ink p-6">
        <div className="flex items-center justify-between gap-4 border-b border-slate-300 pb-4 mb-4">
          <div>
            <p className="font-heading text-2xl font-extrabold">ShopTire <span className="text-brand-red">Ajusco</span></p>
            <p className="text-sm text-slate-600">Huehuetán 286, Tlalpan · WhatsApp 55 1289 9120</p>
          </div>
          <div className="text-right text-sm text-slate-600">
            <p>Cotización</p>
            <p>{hoyMX()}</p>
          </div>
        </div>
        {nombreClienteLimpio && <p className="text-sm mb-3"><span className="font-semibold">Cliente:</span> {nombreClienteLimpio}</p>}
        <div className="space-y-2 text-sm">
          <p><span className="font-semibold">Llanta:</span> {nombreLlanta()}</p>
          <p><span className="font-semibold">Precio de contado:</span> {formatoMXN(resultadoContado)}</p>
          {tipoPago !== 'contado' && <p><span className="font-semibold">Opción seleccionada:</span> {lineaPago().replace(/^Pago (con tarjeta|diferido con tarjeta) /, '')}</p>}
          <p><span className="font-semibold">Total a pagar:</span> {formatoMXN(resultado.total)}</p>
          {resultado.mensualidad && <p><span className="font-semibold">Mensualidad:</span> {resultado.pagos} pagos de {formatoMXN(resultado.mensualidad)}</p>}
        </div>
        <div className="mt-6 pt-4 border-t border-slate-200 text-xs text-slate-500 space-y-1">
          <p>Precios con IVA incluido, válidos hoy ({hoyMX()}).</p>
          <p>ShopTire · Huehuetán 286, Tlalpan · WhatsApp 55 1289 9120</p>
        </div>
      </div>
    </div>
  );
}