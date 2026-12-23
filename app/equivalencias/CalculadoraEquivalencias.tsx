'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import WaIcon from '@/components/WaIcon';
import {
  alternativas,
  calcularMedida,
  claveMedida,
  compararMedidas,
  formatoMedida,
  formatoRinRecomendado,
  parseMedida,
  rinRecomendadoPara,
  textoCliente,
  velocidadAlTablero,
  UMBRAL_AMARILLO_ANCHO_MM,
  UMBRAL_AMARILLO_PCT,
  UMBRAL_VERDE_ANCHO_MM,
  UMBRAL_VERDE_PCT,
  fmtMm,
  fmtPct,
  type Alternativa,
  type CalculoMedida,
  type Comparacion,
  type NivelSemaforo,
} from '@/lib/medidas-equivalencia';
import { formatoMXN } from '@/lib/meses-mp';

type Vista = 'cliente' | 'mecanico';

interface PrecioInfo {
  estado: 'ok' | 'sin';
  precio?: number;
}

interface Props {
  initialMedida?: string;
  initialVista?: string;
}

function precioNum(p: number | string): number {
  return typeof p === 'string' ? parseFloat(p) : p;
}

function firmado(n: number, dec = 1): string {
  return `${n > 0 ? '+' : ''}${n.toFixed(dec)}`;
}

const RANGO_COLOR: Record<NivelSemaforo, number> = { verde: 0, amarillo: 1, rojo: 2 };

function clasesSemaforo(nivel: NivelSemaforo): string {
  if (nivel === 'verde') return 'bg-emerald-50 border-emerald-200 text-emerald-900';
  if (nivel === 'amarillo') return 'bg-amber-50 border-amber-200 text-amber-900';
  return 'bg-red-50 border-red-200 text-red-900';
}

// Dibujo a escala hecho a mano: de perfil se ven las dos alturas (con la línea
// punteada a la altura de la original) y debajo, de frente, los dos anchos.
function Dibujo({ original, alternativa }: { original: CalculoMedida; alternativa: CalculoMedida }) {
  const maxD = Math.max(original.diametroMm, alternativa.diametroMm);
  const escala = maxD > 0 ? 58 / maxD : 0;
  const rOrig = original.diametroMm * escala;
  const rAlt = alternativa.diametroMm * escala;
  const sueloPerfil = 112;
  const cx1 = 82;
  const cx2 = 238;
  const rimOrig = (original.medida.rin * 25.4 * escala) / 2;
  const rimAlt = (alternativa.medida.rin * 25.4 * escala) / 2;
  const anchoEscala = 0.3; // px por mm, solo para el frente

  const llantaPerfil = (cx: number, r: number, rim: number, borde: string, relleno: string) => (
    <g>
      <circle cx={cx} cy={sueloPerfil - r} r={r} fill={relleno} stroke={borde} strokeWidth="6" />
      <circle cx={cx} cy={sueloPerfil - r} r={rim} fill="#ffffff" stroke={borde} strokeWidth="2" />
      <line x1={cx - rim} y1={sueloPerfil - r} x2={cx + rim} y2={sueloPerfil - r} stroke={borde} strokeWidth="2" />
      <line x1={cx} y1={sueloPerfil - r - rim} x2={cx} y2={sueloPerfil - r + rim} stroke={borde} strokeWidth="2" />
      <circle cx={cx} cy={sueloPerfil - r} r="6" fill={borde} />
    </g>
  );

  const frente = (cx: number, anchoMm: number, relleno: string, borde: string) => {
    const w = Math.max(18, anchoMm * anchoEscala);
    return (
      <g>
        <rect x={cx - w / 2} y={140} width={w} height={30} rx="9" fill={relleno} stroke={borde} strokeWidth="2" />
        <rect x={cx - w * 0.22} y={148} width={w * 0.44} height={14} rx="4" fill="#ffffff" opacity="0.55" />
      </g>
    );
  };

  return (
    <div>
      <svg
        viewBox="0 0 320 196"
        className="w-full h-auto"
        role="img"
        aria-label="Dibujo a escala comparando la altura y el ancho de las dos llantas"
      >
        <line x1="8" y1={sueloPerfil - rOrig} x2="312" y2={sueloPerfil - rOrig} stroke="#0f172a" strokeWidth="1.5" strokeDasharray="5 4" opacity="0.55" />
        <text x="310" y={sueloPerfil - rOrig - 5} textAnchor="end" fontSize="9" fill="#64748b">tu llanta</text>
        {llantaPerfil(cx1, rOrig, rimOrig, '#64748b', '#cbd5e1')}
        {llantaPerfil(cx2, rAlt, rimAlt, '#b91524', '#fecdd3')}
        <line x1="8" y1={sueloPerfil} x2="312" y2={sueloPerfil} stroke="#cbd5e1" strokeWidth="2" />
        <text x={cx1} y={sueloPerfil + 14} textAnchor="middle" fontSize="10" fill="#475569">Tu llanta</text>
        <text x={cx2} y={sueloPerfil + 14} textAnchor="middle" fontSize="10" fill="#475569">Alternativa</text>
        {frente(cx1, original.medida.ancho, '#94a3b8', '#64748b')}
        {frente(cx2, alternativa.medida.ancho, '#E11D2E', '#b91524')}
        <line x1="8" y1="170" x2="312" y2="170" stroke="#cbd5e1" strokeWidth="2" />
        <text x={cx1} y={185} textAnchor="middle" fontSize="10" fill="#475569">De frente: tu ancho</text>
        <text x={cx2} y={185} textAnchor="middle" fontSize="10" fill="#475569">De frente: su ancho</text>
      </svg>
    </div>
  );
}

function urlWhatsApp(texto: string): string {
  return `https://wa.me/525512899120?text=${encodeURIComponent(texto)}`;
}

function TarjetaAlternativa({
  alt,
  vista,
  originalFmt,
  medidasCargando,
  precioInfo,
}: {
  alt: Alternativa;
  vista: Vista;
  originalFmt: string;
  medidasCargando: boolean;
  precioInfo?: PrecioInfo;
}) {
  const comp = alt.comparacion;
  const medidaFmt = formatoMedida(alt.medida);
  const waUrl = urlWhatsApp(`Hola, mi medida es ${originalFmt}, ¿tienen la ${medidaFmt}?`);

  const bloqueExistencia = () => {
    if (medidasCargando) {
      return (
        <div className="space-y-2" aria-label="Consultando existencia">
          <div className="h-11 rounded-full bg-slate-100 animate-pulse" />
          <span className="sr-only">Consultando existencia y precio…</span>
        </div>
      );
    }
    if (!alt.tieneExistencia) {
      return (
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold px-5 py-3 rounded-full min-h-[44px] transition-colors"
        >
          <WaIcon className="w-5 h-5" /> Pregúntanos por WhatsApp
        </a>
      );
    }
    if (!precioInfo) {
      return (
        <div className="space-y-2" aria-label="Consultando precio">
          <div className="h-11 rounded-full bg-slate-100 animate-pulse" />
          <span className="sr-only">Consultando precio…</span>
        </div>
      );
    }
    if (precioInfo.estado === 'ok' && typeof precioInfo.precio === 'number') {
      return (
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <p className="font-heading font-bold text-brand-ink">
            La tenemos desde <span className="tabular-nums">{formatoMXN(precioInfo.precio)}</span>
          </p>
          <a
            href={`/catalogo?medida=${encodeURIComponent(medidaFmt)}`}
            className="inline-flex items-center justify-center gap-2 bg-brand-ink hover:bg-brand-red text-white font-bold px-5 py-3 rounded-full min-h-[44px] transition-colors"
          >
            Ver llantas
          </a>
        </div>
      );
    }
    return (
      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold px-5 py-3 rounded-full min-h-[44px] transition-colors"
      >
        <WaIcon className="w-5 h-5" /> Pregúntanos por WhatsApp
      </a>
    );
  };

  const filasTecnicas: [string, string][] = [
    ['Diámetro', `${fmtMm(comp.alternativa.diametroMm)} mm (${firmado(comp.difDiametroMm)} mm, ${fmtPct(comp.difDiametroPct)})`],
    ['Costado', `${fmtMm(comp.alternativa.costadoMm)} mm (${firmado(comp.difCostadoMm)} mm)`],
    ['Circunferencia', `${fmtMm(comp.alternativa.circunferenciaMm)} mm`],
    ['Vueltas por km', comp.alternativa.vueltasPorKm.toLocaleString('es-MX', { maximumFractionDigits: 1 })],
    ['Ancho', `${comp.alternativa.medida.ancho} mm (${firmado(comp.difAnchoMm, 0)} mm)`],
    ['Cambio de altura del coche', `${firmado(comp.cambioAlturaCocheMm)} mm`],
    [
      'Velocímetro',
      `a 60: ${velocidadAlTablero(comp.original.medida, comp.alternativa.medida, 60).toFixed(1)} km/h · a 100: ${comp.velocidadReal100.toFixed(1)} km/h · a 120: ${velocidadAlTablero(comp.original.medida, comp.alternativa.medida, 120).toFixed(1)} km/h`,
    ],
    ['Rin recomendado', formatoRinRecomendado(comp.rinRecomendado)],
    ['Semáforo', `${comp.semaforo.emoji} ${comp.semaforo.nivel} — ${comp.semaforo.detalle}`],
  ];

  return (
    <article className="bg-white rounded-card shadow-soft p-5 sm:p-6 space-y-4">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <p className="font-mono text-2xl font-extrabold text-brand-ink tabular-nums">{medidaFmt}</p>
          {alt.requiereCambiarRines && (
            <span className="inline-block mt-2 text-xs font-bold uppercase tracking-wide bg-amber-100 text-amber-900 px-2.5 py-1 rounded-full">
              Requiere cambiar rines
            </span>
          )}
        </div>
        <span className={`inline-flex items-center gap-1.5 text-sm font-bold px-3 py-2 rounded-full border ${clasesSemaforo(comp.semaforo.nivel)}`}>
          {comp.semaforo.emoji} {comp.semaforo.textoCliente}
        </span>
      </div>

      <ul className="space-y-1.5 text-slate-700 leading-relaxed">
        {textoCliente(comp).map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>

      <Dibujo original={comp.original} alternativa={comp.alternativa} />

      {vista === 'mecanico' && (
        <div className="rounded-2xl border border-slate-200 overflow-hidden">
          <dl>
            {filasTecnicas.map(([k, v], i) => (
              <div
                key={k}
                className={`flex justify-between gap-3 px-4 py-2.5 text-sm ${i < filasTecnicas.length - 1 ? 'border-b border-slate-100' : ''}`}
              >
                <dt className="text-slate-500 shrink-0">{k}</dt>
                <dd className="font-semibold tabular-nums text-brand-ink text-right">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {bloqueExistencia()}
    </article>
  );
}

function FichaTecnica({ titulo, calc, mostrarRin }: { titulo: string; calc: CalculoMedida; mostrarRin?: boolean }) {
  const filas: [string, string][] = [
    ['Ancho', `${calc.medida.ancho} mm`],
    ['Perfil', `${calc.medida.perfil}%`],
    ['Rin', `${calc.medida.rin}"`],
    ['Costado', `${fmtMm(calc.costadoMm)} mm`],
    ['Diámetro total', `${fmtMm(calc.diametroMm)} mm`],
    ['Circunferencia', `${fmtMm(calc.circunferenciaMm)} mm`],
    ['Vueltas por km', calc.vueltasPorKm.toLocaleString('es-MX', { maximumFractionDigits: 1 })],
  ];
  if (mostrarRin) {
    filas.push(['Rin recomendado', formatoRinRecomendado(rinRecomendadoPara(calc.medida.ancho))]);
  }
  return (
    <div className="rounded-2xl border border-slate-200 p-4">
      <p className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-3">{titulo}</p>
      <p className="font-mono font-bold text-brand-ink text-lg mb-3 tabular-nums">{formatoMedida(calc.medida)}</p>
      <dl className="space-y-2 text-sm">
        {filas.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-3">
            <dt className="text-slate-500">{k}</dt>
            <dd className="font-semibold tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export default function CalculadoraEquivalencias({ initialMedida, initialVista }: Props) {
  const [medidaTxt, setMedidaTxt] = useState(initialMedida || '');
  const [vista, setVista] = useState<Vista>(initialVista === 'mecanico' ? 'mecanico' : 'cliente');
  const [incluirOtroRin, setIncluirOtroRin] = useState(false);
  const [cantidadVisible, setCantidadVisible] = useState(12);

  const [medidasExistentes, setMedidasExistentes] = useState<Set<string> | null>(null);
  const [medidasError, setMedidasError] = useState(false);
  const [precios, setPrecios] = useState<Record<string, PrecioInfo>>({});
  const pedidosRef = useRef<Set<string>>(new Set());

  // Comparación manual (plegada, abajo)
  const [manualOriginalTxt, setManualOriginalTxt] = useState(initialMedida || '205/55 R16');
  const [manualAltTxt, setManualAltTxt] = useState('215/50 R16');

  const original = useMemo(() => parseMedida(medidaTxt), [medidaTxt]);
  const originalFmt = original ? formatoMedida(original) : '';
  const originalCalc = useMemo(() => (original ? calcularMedida(original) : null), [original]);

  const manualOriginal = useMemo(() => parseMedida(manualOriginalTxt), [manualOriginalTxt]);
  const manualAlt = useMemo(() => parseMedida(manualAltTxt), [manualAltTxt]);
  const comparacionManual: Comparacion | null = useMemo(() => {
    if (!manualOriginal || !manualAlt) return null;
    return compararMedidas(manualOriginal, manualAlt);
  }, [manualOriginal, manualAlt]);

  // /api/medidas una sola vez: existencia de todas las medidas.
  useEffect(() => {
    let vivo = true;
    fetch('/api/medidas')
      .then((r) => r.json())
      .then((d) => {
        if (!vivo) return;
        const arr: unknown[] = Array.isArray(d?.medidas) ? d.medidas : [];
        const set = new Set(arr.filter((m): m is string => typeof m === 'string').map(claveMedida));
        setMedidasExistentes(set);
        if (!d?.ok) setMedidasError(true);
      })
      .catch(() => {
        if (!vivo) return;
        setMedidasExistentes(new Set());
        setMedidasError(true);
      });
    return () => {
      vivo = false;
    };
  }, []);

  // Al cambiar medida, vista u otro-rin se vuelve a mostrar la primera tanda de 12.
  useEffect(() => {
    setCantidadVisible(12);
  }, [originalFmt, vista, incluirOtroRin]);

  const todas = useMemo<Alternativa[]>(() => {
    if (!original) return [];
    return alternativas(original, {
      incluirOtroRin: vista === 'mecanico' && incluirOtroRin,
      existentes: medidasExistentes ?? undefined,
    });
  }, [original, vista, incluirOtroRin, medidasExistentes]);

  // Orden final en pantalla: primero por color del semáforo; dentro del mismo
  // color, las que tenemos van primero y luego manda el puntaje.
  const ordenadas = useMemo(() => {
    const arr = [...todas];
    arr.sort((a, b) => {
      const c = RANGO_COLOR[a.comparacion.semaforo.nivel] - RANGO_COLOR[b.comparacion.semaforo.nivel];
      if (c !== 0) return c;
      if (medidasExistentes && a.tieneExistencia !== b.tieneExistencia) return a.tieneExistencia ? -1 : 1;
      if (a.puntaje !== b.puntaje) return a.puntaje - b.puntaje;
      return formatoMedida(a.medida).localeCompare(formatoMedida(b.medida));
    });
    return arr;
  }, [todas, medidasExistentes]);

  const visibles = ordenadas.slice(0, cantidadVisible);
  const visiblesKey = visibles.map((a) => formatoMedida(a.medida)).join('|');

  // Precio solo para las visibles con existencia, en tandas de máximo 6 en paralelo.
  useEffect(() => {
    if (!medidasExistentes) return;
    const pendientes = visibles.filter(
      (a) => a.tieneExistencia && !pedidosRef.current.has(formatoMedida(a.medida)),
    );
    if (pendientes.length === 0) return;
    pendientes.forEach((a) => pedidosRef.current.add(formatoMedida(a.medida)));

    let cancelado = false;
    (async () => {
      for (let i = 0; i < pendientes.length; i += 6) {
        const tanda = pendientes.slice(i, i + 6);
        const resultados = await Promise.all(
          tanda.map(async (a): Promise<{ key: string; info: PrecioInfo }> => {
            const key = formatoMedida(a.medida);
            try {
              const res = await fetch(`/api/catalog?medida=${encodeURIComponent(key)}&limit=1`);
              const data = await res.json();
              const item = Array.isArray(data?.items) ? data.items[0] : undefined;
              const precio = item ? precioNum(item.precio) : NaN;
              if (item && Number.isFinite(precio)) return { key, info: { estado: 'ok', precio } };
              return { key, info: { estado: 'sin' } };
            } catch {
              return { key, info: { estado: 'sin' } };
            }
          }),
        );
        if (cancelado) return;
        setPrecios((prev) => {
          const next = { ...prev };
          resultados.forEach((r) => {
            next[r.key] = r.info;
          });
          return next;
        });
      }
    })();
    return () => {
      cancelado = true;
    };
    // visiblesKey resume las visibles; medidasExistentes habilita la búsqueda.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visiblesKey, medidasExistentes]);

  function actualizarUrl(medidaValor: string, vistaValor: Vista) {
    const params = new URLSearchParams(window.location.search);
    const limpia = medidaValor.trim().replace(/\s+/g, '');
    if (limpia) params.set('medida', limpia);
    else params.delete('medida');
    params.set('vista', vistaValor);
    const qs = params.toString();
    window.history.replaceState(null, '', `${window.location.pathname}${qs ? `?${qs}` : ''}`);
  }

  function onCambioMedida(v: string) {
    setMedidaTxt(v);
    actualizarUrl(v, vista);
  }

  function onCambioVista(v: Vista) {
    setVista(v);
    actualizarUrl(medidaTxt, v);
  }

  const medidasCargando = medidasExistentes === null;

  const comoDecidimos: { nivel: NivelSemaforo; emoji: string; texto: string }[] =
    vista === 'cliente'
      ? [
          { nivel: 'verde', emoji: '🟢', texto: 'Le queda igual que la original: casi igual en alto y ancho.' },
          { nivel: 'amarillo', emoji: '🟡', texto: 'Le queda, pero revisamos que no roce: un poco distinta en alto o ancho.' },
          { nivel: 'rojo', emoji: '🔴', texto: 'No se la recomendamos: muy distinta en alto o ancho, o de otro tamaño de rin.' },
        ]
      : [
          {
            nivel: 'verde',
            emoji: '🟢',
            texto: `Verde: diámetro ≤ ±${UMBRAL_VERDE_PCT}% y ancho ±${UMBRAL_VERDE_ANCHO_MM} mm. Le queda igual que la original.`,
          },
          {
            nivel: 'amarillo',
            emoji: '🟡',
            texto: `Amarillo: diámetro entre ${UMBRAL_VERDE_PCT}% y ${UMBRAL_AMARILLO_PCT}% o ancho de ${UMBRAL_VERDE_ANCHO_MM + 1} a ${UMBRAL_AMARILLO_ANCHO_MM} mm. Le queda, pero revisamos que no roce.`,
          },
          {
            nivel: 'rojo',
            emoji: '🔴',
            texto: `Rojo: diámetro > ${UMBRAL_AMARILLO_PCT}%, ancho > ${UMBRAL_AMARILLO_ANCHO_MM} mm o rin distinto (vista cliente). No se la recomendamos.`,
          },
        ];

  return (
    <div className="space-y-6">
      {/* Arriba: una sola medida + switch de vista */}
      <div className="bg-white rounded-card shadow-soft p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end gap-4">
          <div className="flex-1 max-w-xl">
            <label htmlFor="medida-original" className="block text-sm font-semibold text-slate-700 mb-1.5">
              ¿Qué medida tiene tu llanta?
            </label>
            <input
              id="medida-original"
              type="text"
              value={medidaTxt}
              onChange={(e) => onCambioMedida(e.target.value)}
              placeholder="Ej. 205/55 R16"
              className="w-full px-4 py-3 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-red min-h-[44px] font-mono text-lg"
            />
            <p className="text-xs text-slate-500 mt-1.5">Viene escrita en el costado de tu llanta. Ejemplo: 205/55 R16.</p>
          </div>
          <div
            className="inline-flex rounded-full bg-slate-100 p-1 text-sm font-semibold shrink-0 self-start lg:self-auto"
            role="group"
            aria-label="Vista"
          >
            <button
              type="button"
              aria-pressed={vista === 'cliente'}
              onClick={() => onCambioVista('cliente')}
              className={`px-4 py-2 rounded-full min-h-[44px] ${vista === 'cliente' ? 'bg-brand-ink text-white' : 'text-slate-600'}`}
            >
              Cliente
            </button>
            <button
              type="button"
              aria-pressed={vista === 'mecanico'}
              onClick={() => onCambioVista('mecanico')}
              className={`px-4 py-2 rounded-full min-h-[44px] ${vista === 'mecanico' ? 'bg-brand-ink text-white' : 'text-slate-600'}`}
            >
              Mecánico
            </button>
          </div>
        </div>

        {vista === 'mecanico' && (
          <label className="flex items-center gap-3 text-sm font-semibold text-slate-700 min-h-[44px] cursor-pointer">
            <input
              type="checkbox"
              checked={incluirOtroRin}
              onChange={(e) => setIncluirOtroRin(e.target.checked)}
              className="w-5 h-5 accent-[#E11D2E]"
            />
            Incluir medidas con otro rin (plus size)
          </label>
        )}

        {!original && (
          <p className="text-sm text-slate-500">
            Escribe tu medida, por ejemplo 205/55 R16, 20555R16 o 205 55 16, y te mostramos las alternativas.
          </p>
        )}
      </div>

      {/* Tarjeta de la original */}
      {original && originalCalc && (
        <div className="bg-white rounded-card shadow-soft p-5 sm:p-6">
          <p className="text-xs font-bold uppercase tracking-widest text-brand-red mb-2">Tu llanta</p>
          <p className="font-mono text-3xl font-extrabold text-brand-ink tabular-nums">{originalFmt}</p>
          <p className="font-heading font-bold text-lg sm:text-xl text-brand-ink mt-2">
            Tu llanta mide {(originalCalc.diametroMm / 10).toFixed(1)} cm de alto y {(originalCalc.medida.ancho / 10).toFixed(1)} cm de ancho.
          </p>
          {vista === 'mecanico' && (
            <p className="text-sm text-slate-600 mt-2 tabular-nums">
              Diámetro total: {fmtMm(originalCalc.diametroMm)} mm · Costado: {fmtMm(originalCalc.costadoMm)} mm · Circunferencia:{' '}
              {fmtMm(originalCalc.circunferenciaMm)} mm · Vueltas por km:{' '}
              {originalCalc.vueltasPorKm.toLocaleString('es-MX', { maximumFractionDigits: 1 })}
            </p>
          )}
        </div>
      )}

      {/* Lista de alternativas */}
      {original && (
        <section className="space-y-4" aria-label="Alternativas">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
            <div>
              <h2 className="font-heading font-bold text-xl text-brand-ink">Alternativas para tu llanta</h2>
              <p className="text-sm text-slate-600 mt-1">
                {ordenadas.length} medida(s) ordenadas de mejor a peor para {originalFmt}. Las que tenemos van primero dentro de cada color.
              </p>
            </div>
            {ordenadas.length > cantidadVisible && (
              <button
                type="button"
                onClick={() => setCantidadVisible((n) => n + 12)}
                className="inline-flex items-center justify-center gap-2 bg-white hover:bg-slate-50 text-brand-ink font-bold px-5 py-3 rounded-full border border-slate-300 min-h-[44px] shrink-0 transition-colors"
              >
                Ver más alternativas
              </button>
            )}
          </div>

          {medidasError && (
            <p className="text-sm text-slate-600 bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3">
              No pudimos consultar la existencia en este momento. Pregúntanos por WhatsApp y te confirmamos al instante.
            </p>
          )}

          {ordenadas.length === 0 && (
            <div className="bg-white rounded-card shadow-soft p-5 sm:p-6 space-y-3">
              <p className="text-slate-700">
                No encontramos alternativas cercanas para {originalFmt}. Pregúntanos por WhatsApp: te conseguimos la medida o te
                recomendamos la opción más parecida.
              </p>
              <a
                href={urlWhatsApp(`Hola, busco llantas ${originalFmt}, ¿me recomiendan una alternativa?`)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold px-5 py-3 rounded-full min-h-[44px] transition-colors"
              >
                <WaIcon className="w-5 h-5" /> Pregúntanos por WhatsApp
              </a>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
            {visibles.map((a) => (
              <TarjetaAlternativa
                key={formatoMedida(a.medida)}
                alt={a}
                vista={vista}
                originalFmt={originalFmt}
                medidasCargando={medidasCargando}
                precioInfo={a.tieneExistencia ? precios[formatoMedida(a.medida)] : undefined}
              />
            ))}
          </div>

          {ordenadas.length > cantidadVisible && (
            <p className="text-sm text-slate-500">
              Mostrando {visibles.length} de {ordenadas.length}. Toca «Ver más alternativas» arriba para ver las siguientes.
            </p>
          )}
        </section>
      )}

      {/* Cómo decidimos */}
      <div className="bg-white rounded-card shadow-soft p-5 sm:p-6 space-y-3">
        <h2 className="font-heading font-bold text-lg text-brand-ink">Cómo decidimos</h2>
        <ul className="space-y-2">
          {comoDecidimos.map((c) => (
            <li key={c.nivel} className={`flex gap-2.5 rounded-2xl border px-4 py-3 text-sm ${clasesSemaforo(c.nivel)}`}>
              <span aria-hidden="true">{c.emoji}</span>
              <span>{c.texto}</span>
            </li>
          ))}
        </ul>
        <p className="text-sm text-slate-700 leading-relaxed">
          La alternativa debe tener la misma o mayor capacidad de carga y velocidad que la original. En tienda lo revisamos gratis.
        </p>
      </div>

      {/* Comparar dos medidas específicas (plegado) */}
      <details className="bg-white rounded-card shadow-soft p-5 sm:p-6">
        <summary className="font-heading font-bold text-lg text-brand-ink cursor-pointer min-h-[44px] flex items-center">
          Comparar dos medidas específicas
        </summary>
        <div className="space-y-4 mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="manual-original" className="block text-sm font-semibold text-slate-700 mb-1.5">
                Medida original
              </label>
              <input
                id="manual-original"
                type="text"
                value={manualOriginalTxt}
                onChange={(e) => setManualOriginalTxt(e.target.value)}
                placeholder="Ej. 205/55 R16"
                className="w-full px-4 py-3 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-red min-h-[44px] font-mono"
              />
            </div>
            <div>
              <label htmlFor="manual-alternativa" className="block text-sm font-semibold text-slate-700 mb-1.5">
                Medida alternativa
              </label>
              <input
                id="manual-alternativa"
                type="text"
                value={manualAltTxt}
                onChange={(e) => setManualAltTxt(e.target.value)}
                placeholder="Ej. 215/50 R16"
                className="w-full px-4 py-3 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-red min-h-[44px] font-mono"
              />
            </div>
          </div>

          {(!manualOriginal || !manualAlt) && (
            <p className="text-sm text-slate-500">
              Escribe las dos medidas para compararlas. Formatos válidos: 205/55 R16, 20555R16, 205 55 16.
            </p>
          )}

          {comparacionManual && (
            <div className="space-y-4">
              <div className={`rounded-2xl border p-4 sm:p-5 ${clasesSemaforo(comparacionManual.semaforo.nivel)}`}>
                <p className="font-heading font-bold text-lg">
                  {comparacionManual.semaforo.emoji} {comparacionManual.veredicto.titulo}
                </p>
                {vista === 'cliente' ? (
                  <p className="text-sm mt-1">{comparacionManual.semaforo.textoCliente}</p>
                ) : (
                  <p className="text-sm mt-1">{comparacionManual.semaforo.detalle}</p>
                )}
              </div>

              {vista === 'cliente' ? (
                <div className="space-y-4">
                  <ul className="space-y-1.5 text-slate-700 leading-relaxed">
                    {textoCliente(comparacionManual).map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                  <Dibujo original={comparacionManual.original} alternativa={comparacionManual.alternativa} />
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FichaTecnica titulo="Original" calc={comparacionManual.original} />
                    <FichaTecnica titulo="Alternativa" calc={comparacionManual.alternativa} mostrarRin />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200">
                      <p className="text-xs text-slate-500">Diferencia de diámetro</p>
                      <p className="font-heading font-bold text-xl text-brand-ink mt-1 tabular-nums">
                        {firmado(comparacionManual.difDiametroMm)} mm
                      </p>
                      <p className="text-sm text-slate-600 tabular-nums">{fmtPct(comparacionManual.difDiametroPct)}</p>
                    </div>
                    <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200">
                      <p className="text-xs text-slate-500">Diferencia de ancho</p>
                      <p className="font-heading font-bold text-xl text-brand-ink mt-1 tabular-nums">
                        {firmado(comparacionManual.difAnchoMm, 0)} mm
                      </p>
                      <p className="text-sm text-slate-600">
                        {comparacionManual.difAnchoMm === 0
                          ? 'Mismo ancho'
                          : comparacionManual.difAnchoMm > 0
                            ? 'Más ancha'
                            : 'Más angosta'}
                      </p>
                    </div>
                    <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200">
                      <p className="text-xs text-slate-500">Velocímetro a 100 km/h</p>
                      <p className="font-heading font-bold text-xl text-brand-ink mt-1 tabular-nums">
                        {comparacionManual.velocidadReal100.toFixed(1)} km/h
                      </p>
                      <p className="text-sm text-slate-600">Velocidad real aproximada</p>
                    </div>
                    <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200">
                      <p className="text-xs text-slate-500">Mismo rin</p>
                      <p className="font-heading font-bold text-xl text-brand-ink mt-1">
                        {comparacionManual.original.medida.rin === comparacionManual.alternativa.medida.rin ? 'Sí' : 'No'}
                      </p>
                      <p className="text-sm text-slate-600">
                        {comparacionManual.original.medida.rin === comparacionManual.alternativa.medida.rin
                          ? 'Compatible en rin'
                          : 'No se puede montar'}
                      </p>
                    </div>
                  </div>
                </>
              )}

              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200">
                <p className="text-sm font-semibold text-brand-ink mb-2">Avisos</p>
                <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700">
                  {(vista === 'cliente'
                    ? comparacionManual.avisos.filter((a) => !a.toLowerCase().includes('índice'))
                    : comparacionManual.avisos
                  ).map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </details>
    </div>
  );
}
