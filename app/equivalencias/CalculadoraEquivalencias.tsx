'use client';

import { useMemo, useState } from 'react';
import { ArrowRightLeft, CheckCircle2, AlertTriangle, XCircle, Search, Calculator } from 'lucide-react';
import {
  parseMedida,
  compararMedidas,
  generarCandidatas,
  calcularMedida,
  formatoMedida,
  fmtMm,
  fmtPct,
  type Medida,
  type Comparacion,
} from '@/lib/medidas-equivalencia';
import { formatoMXN } from '@/lib/meses-mp';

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

interface CandidataConStock {
  medida: Medida;
  diffPct: number;
  diffMm: number;
  diametroMm: number;
  items: Llanta[];
}

function precioNum(p: number | string): number {
  return typeof p === 'string' ? parseFloat(p) : p;
}


export default function CalculadoraEquivalencias() {
  const [originalTxt, setOriginalTxt] = useState('265/50 R16');
  const [alternativaTxt, setAlternativaTxt] = useState('255/60 R16');

  const [candidatas, setCandidatas] = useState<CandidataConStock[]>([]);
  const [buscandoCandidatas, setBuscandoCandidatas] = useState(false);
  const [busquedaHecha, setBusquedaHecha] = useState(false);
  const [errorBusqueda, setErrorBusqueda] = useState('');

  const original = useMemo(() => parseMedida(originalTxt), [originalTxt]);
  const alternativa = useMemo(() => parseMedida(alternativaTxt), [alternativaTxt]);

  const comparacion: Comparacion | null = useMemo(() => {
    if (!original || !alternativa) return null;
    return compararMedidas(original, alternativa);
  }, [original, alternativa]);

  async function buscarQueLeQueda() {
    if (!original) return;
    setBuscandoCandidatas(true);
    setErrorBusqueda('');
    setBusquedaHecha(false);
    setCandidatas([]);
    try {
      const cands = generarCandidatas(original);
      const base = calcularMedida(original).diametroMm;
      const consultas = cands.map(async (m) => {
        const medidaStr = formatoMedida(m);
        const res = await fetch(`/api/catalog?medida=${encodeURIComponent(medidaStr)}&limit=5`);
        const data = await res.json();
        const items: Llanta[] = (data?.items || []).slice().sort((a: Llanta, b: Llanta) => precioNum(a.precio) - precioNum(b.precio));
        const diametroMm = calcularMedida(m).diametroMm;
        const diffMm = diametroMm - base;
        const diffPct = (diffMm / base) * 100;
        return { medida: m, diffPct, diffMm, diametroMm, items } as CandidataConStock;
      });
      const resultados = await Promise.all(consultas);
      const conStock = resultados.filter((r) => r.items.length > 0);
      conStock.sort((a, b) => Math.abs(a.diffPct) - Math.abs(b.diffPct));
      setCandidatas(conStock);
      setBusquedaHecha(true);
    } catch {
      setErrorBusqueda('No se pudo consultar el catálogo. Intenta de nuevo.');
    } finally {
      setBuscandoCandidatas(false);
    }
  }

  function iconoVeredicto(nivel: string) {
    if (nivel === 'ok') return <CheckCircle2 className="w-6 h-6 text-emerald-600" />;
    if (nivel === 'precaucion') return <AlertTriangle className="w-6 h-6 text-amber-600" />;
    return <XCircle className="w-6 h-6 text-red-600" />;
  }

  function clasesVeredicto(nivel: string) {
    if (nivel === 'ok') return 'bg-emerald-50 border-emerald-200 text-emerald-900';
    if (nivel === 'precaucion') return 'bg-amber-50 border-amber-200 text-amber-900';
    return 'bg-red-50 border-red-200 text-red-900';
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-card shadow-soft p-5 sm:p-6 space-y-5">
        <h2 className="font-heading font-bold text-lg text-brand-ink">Compara dos medidas</h2>
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-4 items-end">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Medida original</label>
            <input
              type="text"
              value={originalTxt}
              onChange={(e) => setOriginalTxt(e.target.value)}
              placeholder="Ej. 265/50 R16"
              className="w-full px-4 py-3 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-red min-h-[44px] font-mono"
            />
            <p className="text-xs text-slate-500 mt-1">La que trae tu coche hoy.</p>
          </div>
          <div className="hidden md:flex items-center justify-center pb-3 text-slate-400">
            <ArrowRightLeft className="w-6 h-6" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Medida alternativa</label>
            <input
              type="text"
              value={alternativaTxt}
              onChange={(e) => setAlternativaTxt(e.target.value)}
              placeholder="Ej. 255/60 R16"
              className="w-full px-4 py-3 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-red min-h-[44px] font-mono"
            />
            <p className="text-xs text-slate-500 mt-1">La que quieres poner.</p>
          </div>
        </div>

        {(!original || !alternativa) && (
          <p className="text-sm text-slate-500">
            Escribe las dos medidas para ver la comparación. Formatos válidos: 265/50 R16, 2655016, 265 50 16.
          </p>
        )}

        {comparacion && (
          <div className="space-y-4">
            <div className={`rounded-2xl border p-4 sm:p-5 ${clasesVeredicto(comparacion.veredicto.nivel)}`}>
              <div className="flex items-start gap-3">
                {iconoVeredicto(comparacion.veredicto.nivel)}
                <div>
                  <p className="font-heading font-bold text-lg">{comparacion.veredicto.icono} {comparacion.veredicto.titulo}</p>
                  <p className="text-sm mt-1">{comparacion.veredicto.detalle}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-slate-200 p-4">
                <p className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-3">Original</p>
                <p className="font-mono font-bold text-brand-ink text-lg mb-3">{formatoMedida(comparacion.original.medida)}</p>
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between gap-3"><dt className="text-slate-500">Ancho</dt><dd className="font-semibold tabular">{comparacion.original.medida.ancho} mm</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-slate-500">Perfil</dt><dd className="font-semibold tabular">{comparacion.original.medida.perfil}%</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-slate-500">Rin</dt><dd className="font-semibold tabular">{comparacion.original.medida.rin}&quot;</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-slate-500">Costado</dt><dd className="font-semibold tabular">{fmtMm(comparacion.original.costadoMm)} mm</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-slate-500">Diámetro total</dt><dd className="font-semibold tabular">{fmtMm(comparacion.original.diametroMm)} mm</dd></div>
                </dl>
              </div>
              <div className="rounded-2xl border border-slate-200 p-4">
                <p className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-3">Alternativa</p>
                <p className="font-mono font-bold text-brand-ink text-lg mb-3">{formatoMedida(comparacion.alternativa.medida)}</p>
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between gap-3"><dt className="text-slate-500">Ancho</dt><dd className="font-semibold tabular">{comparacion.alternativa.medida.ancho} mm</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-slate-500">Perfil</dt><dd className="font-semibold tabular">{comparacion.alternativa.medida.perfil}%</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-slate-500">Rin</dt><dd className="font-semibold tabular">{comparacion.alternativa.medida.rin}&quot;</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-slate-500">Costado</dt><dd className="font-semibold tabular">{fmtMm(comparacion.alternativa.costadoMm)} mm</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-slate-500">Diámetro total</dt><dd className="font-semibold tabular">{fmtMm(comparacion.alternativa.diametroMm)} mm</dd></div>
                </dl>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200">
                <p className="text-xs text-slate-500">Diferencia de diámetro</p>
                <p className="font-heading font-bold text-xl text-brand-ink mt-1">{comparacion.diferenciaMm >= 0 ? '+' : ''}{fmtMm(comparacion.diferenciaMm)} mm</p>
                <p className="text-sm text-slate-600">{fmtPct(comparacion.diferenciaPct)}</p>
              </div>
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200">
                <p className="text-xs text-slate-500">Diferencia de ancho</p>
                <p className="font-heading font-bold text-xl text-brand-ink mt-1">{comparacion.diferenciaAnchoMm >= 0 ? '+' : ''}{comparacion.diferenciaAnchoMm} mm</p>
                <p className="text-sm text-slate-600">{comparacion.diferenciaAnchoMm === 0 ? 'Mismo ancho' : comparacion.diferenciaAnchoMm > 0 ? 'Más ancha' : 'Más angosta'}</p>
              </div>
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200">
                <p className="text-xs text-slate-500">Velocímetro a 100 km/h</p>
                <p className="font-heading font-bold text-xl text-brand-ink mt-1">{comparacion.velocidadReal100.toFixed(1)} km/h</p>
                <p className="text-sm text-slate-600">Velocidad real aproximada</p>
              </div>
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200">
                <p className="text-xs text-slate-500">Mismo rin</p>
                <p className="font-heading font-bold text-xl text-brand-ink mt-1">{comparacion.original.medida.rin === comparacion.alternativa.medida.rin ? 'Sí' : 'No'}</p>
                <p className="text-sm text-slate-600">{comparacion.original.medida.rin === comparacion.alternativa.medida.rin ? 'Compatible en rin' : 'No se puede montar'}</p>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200">
              <p className="text-sm font-semibold text-brand-ink mb-2">Avisos</p>
              <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700">
                {comparacion.avisos.map((a) => <li key={a}>{a}</li>)}
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* Qué le queda */}
      <div className="bg-white rounded-card shadow-soft p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div>
            <h2 className="font-heading font-bold text-lg text-brand-ink">¿Qué le queda a mi coche?</h2>
            <p className="text-sm text-slate-600 mt-1">
              Busca medidas del mismo rin que queden dentro de ±3% y te muestra cuáles sí tenemos en catálogo.
            </p>
          </div>
          <button
            type="button"
            onClick={buscarQueLeQueda}
            disabled={!original || buscandoCandidatas}
            className="inline-flex items-center justify-center gap-2 bg-brand-ink hover:bg-slate-800 disabled:opacity-50 text-white font-bold px-5 py-3.5 rounded-full min-h-[44px] transition-colors"
          >
            <Search className="w-4 h-4" />
            {buscandoCandidatas ? 'Buscando...' : 'Buscar equivalentes'}
          </button>
        </div>

        {!original && <p className="text-sm text-slate-500">Escribe una medida original válida para buscar equivalentes.</p>}
        {errorBusqueda && <p className="text-sm text-red-600">{errorBusqueda}</p>}

        {busquedaHecha && candidatas.length === 0 && (
          <p className="text-sm text-slate-600">No encontramos medidas equivalentes en el catálogo para {original ? formatoMedida(original) : ''}.</p>
        )}

        {candidatas.length > 0 && (
          <div className="space-y-3">
            <p className="text-sm text-slate-500">{candidatas.length} medida(s) equivalente(s) disponibles en catálogo para {original ? formatoMedida(original) : ''}:</p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[760px]">
                <thead>
                  <tr className="border-b border-slate-200 text-left text-slate-500">
                    <th className="py-2 pr-3 font-semibold">Medida</th>
                    <th className="py-2 pr-3 font-semibold">Diferencia</th>
                    <th className="py-2 pr-3 font-semibold">Diámetro</th>
                    <th className="py-2 pr-3 font-semibold">Opción en catálogo</th>
                    <th className="py-2 pr-3 font-semibold">Precio</th>
                    <th className="py-2 pr-3 font-semibold">Disponibilidad</th>
                    <th className="py-2 font-semibold"></th>
                  </tr>
                </thead>
                <tbody>
                  {candidatas.map((c) => {
                    const mejor = c.items[0];
                    const medidaStr = formatoMedida(c.medida);
                    const precio = precioNum(mejor.precio);
                    return (
                      <tr key={medidaStr} className="border-b border-slate-100 align-top">
                        <td className="py-3 pr-3 font-mono font-semibold text-brand-ink">{medidaStr}</td>
                        <td className="py-3 pr-3 tabular">
                          <span className="text-emerald-700 font-medium">{fmtPct(c.diffPct)}</span>
                          <span className="text-slate-500"> ({c.diffMm >= 0 ? '+' : ''}{fmtMm(c.diffMm)} mm)</span>
                        </td>
                        <td className="py-3 pr-3 tabular">{fmtMm(c.diametroMm)} mm</td>
                        <td className="py-3 pr-3">
                          <p className="font-medium text-brand-ink">{mejor.modelo}</p>
                          {c.items.length > 1 && <p className="text-xs text-slate-500 mt-0.5">+{c.items.length - 1} opción(es) más</p>}
                        </td>
                        <td className="py-3 pr-3 font-semibold tabular">{formatoMXN(precio)}</td>
                        <td className="py-3 pr-3 text-slate-600">{mejor.disponibilidad}</td>
                        <td className="py-3">
                          <a
                            href={`/calculadora?medida=${encodeURIComponent(medidaStr)}&modelo=${encodeURIComponent(mejor.modelo)}&precio=${encodeURIComponent(String(precio))}&cantidad=4`}
                            className="inline-flex items-center gap-1.5 bg-white hover:bg-slate-50 text-brand-ink font-semibold px-3 py-2 rounded-full border border-slate-300 min-h-[44px] whitespace-nowrap"
                          >
                            <Calculator className="w-4 h-4" /> Cotizar a meses
                          </a>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
