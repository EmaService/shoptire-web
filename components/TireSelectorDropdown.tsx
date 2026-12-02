'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Lock } from 'lucide-react';

interface Parsed { ancho: string; perfil: string; rin: string; }

function parseMedida(m: string): Parsed | null {
  const match = m.trim().match(/^(\d{3})\/(\d{2,3})\s*[Rr](\d{2})$/);
  if (!match) return null;
  return { ancho: match[1], perfil: match[2], rin: match[3] };
}

interface StepSelectProps {
  step: number;
  label: string;
  suffix: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  hint: string;
  disabled: boolean;
  done: boolean;
}

function StepSelect({ step, label, suffix, value, onChange, options, hint, disabled, done }: StepSelectProps) {
  return (
    <div className={`relative flex-1 min-w-0 rounded-2xl border-2 p-3 sm:p-4 transition-all duration-200 ${
      disabled
        ? 'bg-slate-50 border-slate-200 opacity-60'
        : done
          ? 'bg-red-50 border-brand-red'
          : 'bg-white border-slate-200 hover:border-slate-400'
    }`}>

      {/* Número de paso */}
      <div className={`absolute -top-3 -left-1 w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-extrabold border-2 ${
        done
          ? 'bg-brand-red border-brand-red text-white'
          : disabled
            ? 'bg-slate-100 border-slate-200 text-slate-400'
            : 'bg-white border-slate-300 text-slate-600'
      }`}>
        {done ? '✓' : step}
      </div>

      {/* Label */}
      <p className={`text-[10px] font-bold uppercase tracking-[0.15em] mb-2 ${
        done ? 'text-brand-red' : disabled ? 'text-slate-400' : 'text-slate-500'
      }`}>
        {label}
      </p>

      {/* Select */}
      {disabled ? (
        <div className="flex items-center gap-2 h-9">
          <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="text-slate-400 text-xs font-mono">{hint}</span>
        </div>
      ) : (
        <div className="relative">
          <select
            value={value}
            onChange={e => onChange(e.target.value)}
            className={`w-full appearance-none bg-transparent text-lg sm:text-2xl font-mono font-extrabold pr-7 focus:outline-none cursor-pointer leading-none ${
              value ? 'text-brand-ink' : 'text-slate-400'
            }`}
          >
            <option value="" className="text-slate-500 text-base">{hint}</option>
            {options.map(o => (
              <option key={o} value={o} className="text-brand-ink text-base">{o}</option>
            ))}
          </select>
          <svg
            className={`absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none ${value ? 'text-brand-red' : 'text-slate-400'}`}
            fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      )}

      {/* Suffix (mm, %, ″) */}
      {!disabled && (
        <p className={`hidden sm:block text-[10px] mt-1.5 font-mono ${value ? 'text-brand-red/80' : 'text-slate-400'}`}>
          {suffix}
        </p>
      )}
    </div>
  );
}

interface Props { medidas?: string[]; }

export default function TireSelectorDropdown({ medidas = [] }: Props) {
  const router = useRouter();

  const allParsed: Parsed[] = [];
  try {
    for (const m of medidas) {
      const p = parseMedida(m);
      if (p) allParsed.push(p);
    }
  } catch { /* silencioso */ }

  const [ancho,  setAncho]  = useState('');
  const [perfil, setPerfil] = useState('');
  const [rin,    setRin]    = useState('');

  const anchos   = Array.from(new Set(allParsed.map(p => p.ancho))).sort((a, b) => +a - +b);
  const perfiles = ancho
    ? Array.from(new Set(allParsed.filter(p => p.ancho === ancho).map(p => p.perfil))).sort((a, b) => +a - +b)
    : [];
  const rines = (ancho && perfil)
    ? Array.from(new Set(allParsed.filter(p => p.ancho === ancho && p.perfil === perfil).map(p => p.rin))).sort((a, b) => +a - +b)
    : [];

  const handleAncho  = (v: string) => { setAncho(v); setPerfil(''); setRin(''); };
  const handlePerfil = (v: string) => { setPerfil(v); setRin(''); };

  const complete = !!(ancho && perfil && rin);
  const medida   = complete ? `${ancho}/${perfil} R${rin}` : '';

  const handleSearch = () => {
    if (complete) router.push(`/catalogo?medida=${encodeURIComponent(medida)}`);
  };

  if (!allParsed.length) {
    return (
      <p className="text-sm text-slate-500">
        No se pudieron cargar las medidas.{' '}
        <a href="/catalogo" className="text-brand-red hover:underline">Ir al catálogo →</a>
      </p>
    );
  }

  return (
    <div className="w-full max-w-xl space-y-3">

      {/* ── Pasos ── */}
      <div className="flex gap-2 sm:gap-3 items-stretch">

        <StepSelect
          step={1} label="Ancho" suffix="milímetros"
          value={ancho} onChange={handleAncho}
          options={anchos} hint="Elige" disabled={false} done={!!ancho}
        />

        {/* Separador / */}
        <div className="hidden sm:flex items-center pb-5 shrink-0 text-slate-400 font-bold text-xl select-none">/</div>

        <StepSelect
          step={2} label="Perfil" suffix="porcentaje"
          value={perfil} onChange={handlePerfil}
          options={perfiles} hint={ancho ? 'Elige' : '—'}
          disabled={!ancho} done={!!perfil}
        />

        {/* Separador R */}
        <div className="hidden sm:flex items-center pb-5 shrink-0 text-slate-400 font-bold text-base font-mono select-none">R</div>

        <StepSelect
          step={3} label="Rin" suffix="pulgadas"
          value={rin} onChange={setRin}
          options={rines} hint={perfil ? 'Elige' : '—'}
          disabled={!perfil} done={!!rin}
        />
      </div>

      {/* ── Botón buscar + preview ── */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={handleSearch}
          disabled={!complete}
          className={`w-full sm:w-auto justify-center flex items-center gap-2.5 px-6 py-3.5 rounded-full font-bold text-base transition-all ${
            complete
              ? 'bg-brand-red hover:bg-brand-redDark text-white'
              : 'bg-slate-200 text-slate-400 cursor-not-allowed'
          }`}
        >
          <Search className="w-5 h-5" />
          Buscar llantas
        </button>

        {complete && (
          <p className="font-mono text-sm text-slate-500">
            <span className="text-brand-ink font-bold text-base">{medida}</span>
            <span className="ml-2 text-[11px] text-emerald-600">● lista</span>
          </p>
        )}
        {!complete && (
          <p className="text-xs text-slate-500">
            {!ancho ? 'Empieza eligiendo el ancho' : !perfil ? 'Ahora el perfil' : 'Selecciona el rin'}
          </p>
        )}
      </div>
    </div>
  );
}
