'use client';

// Ilustraciones de equivalencia (WEB-BRIEF04): llanta superpuesta con lupa de
// diferencia, corte de frente y mini-coche de altura. Todo SVG hecho a mano,
// a escala entre la original y la alternativa, sin librerías ni imágenes.

import { memo, useId, useMemo, useState, type CSSProperties } from 'react';
import type { CalculoMedida } from '@/lib/medidas-equivalencia';

export type VistaDibujo = 'cliente' | 'mecanico';

const MARCA = '#E11D2E';
const TINTA = '#0f172a';

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

function DibujoLlanta({
  original,
  alternativa,
  vista,
}: {
  original: CalculoMedida;
  alternativa: CalculoMedida;
  vista: VistaDibujo;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const [abierto, setAbierto] = useState(false);
  const gradId = `rin${uid}`;
  const clipId = `lupa${uid}`;
  const mecanico = vista === 'mecanico';

  const dAlt = alternativa.diametroMm;
  const dOrig = original.diametroMm;
  const difDiamMm = dAlt - dOrig;
  const difAnchoMm = alternativa.medida.ancho - original.medida.ancho;
  const cambioAlturaMm = difDiamMm / 2;

  // --- Perfil superpuesto ---
  // Escala única para ambas llantas: la mayor se dibuja con 400 unidades de diámetro.
  // El viewBox deja ≥12 % de margen sobre el diámetro dibujado por cada lado y
  // espacio calculado para la lupa (arriba), la cota (derecha) y los chips (abajo):
  // nada queda cortado. Ancho 640, alto según vista.
  const S = dAlt > 0 && dOrig > 0 ? 400 / Math.max(dAlt, dOrig) : 0; // unidades por mm
  const rAltOut = (dAlt * S) / 2;
  const rOrigOut = (dOrig * S) / 2;
  const rimAltR = ((alternativa.medida.rin * 25.4) * S) / 2;
  const rimOrigR = ((original.medida.rin * 25.4) * S) / 2;
  const cx = 255; // mismo eje vertical para ambas
  const suelo = 600; // misma línea de piso para ambas
  const cyAlt = suelo - rAltOut;
  const cyOrig = suelo - rOrigOut;
  const topAlt = suelo - 2 * rAltOut;
  const topMin = suelo - Math.max(dAlt, dOrig) * S;
  const cotaX = cx + Math.max(rAltOut, rOrigOut) + 38;
  const altoPerfil = mecanico ? 704 : 668;

  // Lupa ×6 del borde superior: con ambas apoyadas en el piso, la separación
  // entre los bordes arriba es |dif. de diámetro|.
  const sepMm = Math.abs(difDiamMm);
  const sepDraw = clamp(sepMm * S * 6, 0, 84);
  const lupaX = cx + 118;
  const lupaY = topMin - 104;
  const lupaR = 84;
  const yAltLine = lupaY + (dAlt >= dOrig ? -sepDraw / 2 : sepDraw / 2);
  const yOrigLine = lupaY + (dAlt >= dOrig ? sepDraw / 2 : -sepDraw / 2);

  // Muescas de la banda de rodamiento (28) y rayos del rin (5): generados una vez por medidas.
  const muescas = useMemo(() => {
    const banda = Math.max(6, rAltOut - rimAltR);
    const largo = clamp(banda * 0.55, 4, 9);
    return Array.from({ length: 28 }, (_, i) => {
      const a = (i / 28) * Math.PI * 2 - Math.PI / 2;
      const r1 = rAltOut - 2;
      const r0 = rAltOut - 2 - largo;
      return {
        x1: cx + Math.cos(a) * r0,
        y1: cyAlt + Math.sin(a) * r0,
        x2: cx + Math.cos(a) * r1,
        y2: cyAlt + Math.sin(a) * r1,
      };
    });
  }, [rAltOut, rimAltR, cyAlt]);

  const rayos = useMemo(
    () =>
      Array.from({ length: 5 }, (_, i) => {
        const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
        return {
          x2: cx + Math.cos(a) * rimAltR * 0.82,
          y2: cyAlt + Math.sin(a) * rimAltR * 0.82,
          ang: a,
        };
      }),
    [rimAltR, cyAlt],
  );

  const birlos = useMemo(
    () =>
      Array.from({ length: 5 }, (_, i) => {
        const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
        return {
          x: cx + Math.cos(a) * rimAltR * 0.1,
          y: cyAlt + Math.sin(a) * rimAltR * 0.1,
        };
      }),
    [rimAltR, cyAlt],
  );

  const chipDiamTexto = mecanico
    ? Math.abs(difDiamMm) < 3
      ? 'igual'
      : `${difDiamMm > 0 ? '+' : '-'}${Math.abs(difDiamMm).toFixed(1)} mm`
    : Math.abs(difDiamMm) < 3
      ? 'igual'
      : `${difDiamMm > 0 ? '+' : '-'}${(Math.abs(difDiamMm) / 10).toFixed(1)} cm`;
  const chipDiamColor = Math.abs(difDiamMm) < 3 ? '#475569' : difDiamMm > 0 ? '#047857' : '#b45309';
  const cotaTexto = mecanico ? `${dAlt.toFixed(1)} mm` : `${(dAlt / 10).toFixed(1)} cm`;

  // --- Corte de frente ---
  const maxAncho = Math.max(alternativa.medida.ancho, original.medida.ancho);
  const scaleF = maxAncho > 0 ? 300 / maxAncho : 0; // unidades por mm en el corte
  const wAltF = alternativa.medida.ancho * scaleF;
  const wOrigF = original.medida.ancho * scaleF;
  const hAltF = alternativa.costadoMm * scaleF;
  const hOrigF = original.costadoMm * scaleF;
  const cxF = 186;
  const baseYF = 30 + Math.max(hAltF, hOrigF);
  const cotaYF = baseYF + 40;
  const cotaTextoYF = cotaYF + 36;
  const altoFrente = mecanico ? cotaTextoYF + 18 : cotaTextoYF + 54;

  const siluetaFrente = (w: number, h: number) => {
    const wBase = w * 0.62;
    return [
      `M ${cxF - wBase / 2} ${baseYF}`,
      `C ${cxF - w / 2} ${baseYF} ${cxF - w / 2} ${baseYF - h * 0.62} ${cxF - w / 2} ${baseYF - h * 0.72}`,
      `Q ${cxF - w / 2} ${baseYF - h * 0.92} ${cxF - w * 0.34} ${baseYF - h * 0.97}`,
      `L ${cxF + w * 0.34} ${baseYF - h * 0.97}`,
      `Q ${cxF + w / 2} ${baseYF - h * 0.92} ${cxF + w / 2} ${baseYF - h * 0.72}`,
      `C ${cxF + w / 2} ${baseYF - h * 0.62} ${cxF + w / 2} ${baseYF} ${cxF + wBase / 2} ${baseYF}`,
      'Z',
    ].join(' ');
  };

  const chipAnchoTexto = mecanico
    ? Math.abs(difAnchoMm) < 3
      ? 'igual'
      : `${difAnchoMm > 0 ? '+' : '-'}${Math.abs(difAnchoMm)} mm`
    : Math.abs(difAnchoMm) < 3
      ? 'igual'
      : `${difAnchoMm > 0 ? '+' : '-'}${(Math.abs(difAnchoMm) / 10).toFixed(1)} cm`;
  const chipAnchoColor = Math.abs(difAnchoMm) < 3 ? '#475569' : difAnchoMm > 0 ? '#047857' : '#b45309';
  const frenteTexto = mecanico
    ? `${alternativa.medida.ancho} mm`
    : `${(alternativa.medida.ancho / 10).toFixed(1)} cm`;
  const captionFrente =
    difAnchoMm > 2 ? 'Más ancha = pisa más piso' : difAnchoMm < -2 ? 'Más angosta = un poco más ligera' : 'Igual de ancha que la tuya';

  // --- Mini-coche (solo vista cliente): las llantas nunca se mueven del piso;
  // lo único que sube o baja es la carrocería (desplazamiento = cambio × 1.5 px,
  // tope ±8 px, 0 si el cambio es menor a 1 mm), dejando siempre un hueco de
  // salpicadera de 2 a 6 px sobre la llanta.
  const sueloMini = 196;
  const radioBase = 40;
  const deltaRadio = dOrig > 0 ? clamp(radioBase * (dAlt / dOrig - 1) * 3, -4, 4) : 0;
  const rRueda = radioBase + deltaRadio;
  const desplBase = Math.abs(cambioAlturaMm) < 1 ? 0 : clamp(-cambioAlturaMm * 1.5, -8, 8);
  let dyCoche = desplBase;
  const archTop0 = sueloMini - 2 * radioBase - 4; // hueco de 4 px sobre la llanta original
  const hueco = sueloMini - 2 * rRueda - (archTop0 + dyCoche);
  if (hueco < 2) dyCoche -= 2 - hueco;
  else if (hueco > 6) dyCoche += hueco - 6;
  const mostrarFantasma = desplBase !== 0;
  const textoCoche =
    Math.abs(cambioAlturaMm) < 0.75
      ? 'Tu coche queda prácticamente igual'
      : cambioAlturaMm > 0
        ? `Tu coche queda ${Math.round(cambioAlturaMm)} mm más alto`
        : `Tu coche queda ${Math.round(Math.abs(cambioAlturaMm))} mm más bajo`;
  // Carrocería con arcos de salpicadera de radio 44 sobre las ruedas originales (centros x=88 y x=262, y=156).
  const cuerpoCoche = [
    'M 24 172',
    'L 30 142 Q 34 130 60 128',
    'L 112 124 Q 138 98 178 94',
    'L 226 96 Q 258 100 278 120',
    'L 306 132 Q 334 138 340 154',
    'L 338 172',
    'L 303 172 A 44 44 0 0 0 221 172',
    'L 129 172 A 44 44 0 0 0 47 172',
    'Z',
  ].join(' ');

  const estiloAnim = { '--dibujo-desde': (dOrig > 0 && dAlt > 0 ? dOrig / dAlt : 1).toFixed(4) } as CSSProperties;

  return (
    <div className="space-y-3">
      {/* Perfil superpuesto con lupa y cotas */}
      <svg
        viewBox={`0 0 640 ${altoPerfil}`}
        className="w-full h-auto"
        role="img"
        aria-label="Dibujo superpuesto: la llanta alternativa sólida y tu llanta como contorno punteado, con una lupa en el borde superior"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d1d5db" />
            <stop offset="100%" stopColor="#9ca3af" />
          </linearGradient>
          <clipPath id={clipId}>
            <circle cx={lupaX} cy={lupaY} r={lupaR} />
          </clipPath>
        </defs>

        {/* Alternativa sólida: banda, costado y rin con rayos */}
        <g className="dibujo-alt-anim" style={estiloAnim}>
          <circle cx={cx} cy={cyAlt} r={rAltOut} fill="#1f2937" />
          {muescas.map((m, i) => (
            <line key={i} x1={m.x1} y1={m.y1} x2={m.x2} y2={m.y2} stroke="#9ca3af" strokeWidth="4" strokeLinecap="round" opacity="0.6" />
          ))}
          <circle cx={cx} cy={cyAlt} r={rimAltR + (rAltOut - rimAltR) * 0.8} fill="#374151" />
          <circle cx={cx} cy={cyAlt} r={rimAltR} fill={`url(#${gradId})`} stroke="#6b7280" strokeWidth="3" />
          {rayos.map((r, i) => (
            <line
              key={i}
              x1={cx}
              y1={cyAlt}
              x2={r.x2}
              y2={r.y2}
              stroke="#9ca3af"
              strokeWidth={Math.max(9, rimAltR * 0.2)}
              strokeLinecap="round"
            />
          ))}
          <circle cx={cx} cy={cyAlt} r={rimAltR * 0.78} fill="none" stroke="#9ca3af" strokeWidth="3" />
          <circle cx={cx} cy={cyAlt} r={Math.max(10, rimAltR * 0.17)} fill="#d1d5db" stroke="#6b7280" strokeWidth="3" />
          {birlos.map((b, i) => (
            <circle key={i} cx={b.x} cy={b.y} r={Math.max(2.5, rimAltR * 0.038)} fill="#374151" />
          ))}
        </g>

        {/* Original como contorno punteado, misma escala y mismo piso */}
        <g fill="none" stroke={MARCA}>
          <circle cx={cx} cy={cyOrig} r={rOrigOut} strokeWidth="4" strokeDasharray="12 9" />
          <circle cx={cx} cy={cyOrig} r={rimOrigR} strokeWidth="3.5" strokeDasharray="10 8" opacity="0.85" />
        </g>

        {/* Piso */}
        <line x1="19" y1={suelo} x2={cotaX - 24} y2={suelo} stroke="#9ca3af" strokeWidth="4" />

        {/* Cota vertical de la altura total de la alternativa */}
        <g stroke={TINTA} strokeWidth="3.5">
          <line x1={cotaX} y1={topAlt} x2={cotaX} y2={suelo} />
          <line x1={cotaX - 10} y1={topAlt} x2={cotaX + 10} y2={topAlt} />
          <line x1={cotaX - 10} y1={suelo} x2={cotaX + 10} y2={suelo} />
        </g>
        <text
          x={cotaX + 36}
          y={(topAlt + suelo) / 2}
          transform={`rotate(-90 ${cotaX + 36} ${(topAlt + suelo) / 2})`}
          textAnchor="middle"
          fontSize="30"
          fontWeight="700"
          fill={TINTA}
        >
          {cotaTexto}
        </text>
        <text
          x={cotaX}
          y={suelo + 38}
          textAnchor="middle"
          fontSize="29"
          fontWeight="800"
          fill={chipDiamColor}
          stroke="#ffffff"
          strokeWidth="6"
          style={{ paintOrder: 'stroke' }}
        >
          {chipDiamTexto}
        </text>

        {mecanico && (
          <>
            {/* Cota horizontal del diámetro de rin, bajo la llanta */}
            <g stroke={TINTA} strokeWidth="3">
              <line x1={cx - rimAltR} y1={suelo + 34} x2={cx + rimAltR} y2={suelo + 34} />
              <line x1={cx - rimAltR} y1={suelo + 26} x2={cx - rimAltR} y2={suelo + 42} />
              <line x1={cx + rimAltR} y1={suelo + 26} x2={cx + rimAltR} y2={suelo + 42} />
            </g>
            <text x={cx} y={suelo + 68} textAnchor="middle" fontSize="24" fill={TINTA}>
              {`${(alternativa.medida.rin * 25.4).toFixed(1)} mm`}
            </text>
          </>
        )}

        {/* Lupa ×6 del borde superior */}
        <line x1={lupaX - 6} y1={lupaY + lupaR - 8} x2={cx + 24} y2={topMin + 10} stroke="#374151" strokeWidth="3" />
        <circle cx={lupaX} cy={lupaY} r={lupaR} fill="#ffffff" />
        <g clipPath={`url(#${clipId})`}>
          <path
            d={`M ${lupaX - lupaR} ${yAltLine} Q ${lupaX} ${yAltLine - 6} ${lupaX + lupaR} ${yAltLine}`}
            fill="none"
            stroke="#1f2937"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d={`M ${lupaX - lupaR} ${yOrigLine} Q ${lupaX} ${yOrigLine - 6} ${lupaX + lupaR} ${yOrigLine}`}
            fill="none"
            stroke={MARCA}
            strokeWidth="7"
            strokeDasharray="14 9"
            strokeLinecap="round"
          />
          {sepMm >= 2 && (
            <g stroke={TINTA} strokeWidth="3">
              <line x1={lupaX + 54} y1={yAltLine} x2={lupaX + 54} y2={yOrigLine} />
              <line x1={lupaX + 46} y1={yAltLine} x2={lupaX + 62} y2={yAltLine} />
              <line x1={lupaX + 46} y1={yOrigLine} x2={lupaX + 62} y2={yOrigLine} />
            </g>
          )}
        </g>
        {sepMm >= 2 ? (
          <text
            x={lupaX}
            y={lupaY + sepDraw / 2 + 36}
            textAnchor="middle"
            fontSize="27"
            fontWeight="700"
            fill={TINTA}
            stroke="#ffffff"
            strokeWidth="6"
            style={{ paintOrder: 'stroke' }}
          >
            {`${sepMm.toFixed(1)} mm`}
          </text>
        ) : (
          <>
            <text x={lupaX} y={lupaY + 22} textAnchor="middle" fontSize="25" fontWeight="700" fill={TINTA} textLength="148" lengthAdjust="spacingAndGlyphs">
              prácticamente
            </text>
            <text x={lupaX} y={lupaY + 56} textAnchor="middle" fontSize="25" fontWeight="700" fill={TINTA}>
              igual
            </text>
          </>
        )}
        <circle cx={lupaX} cy={lupaY} r={lupaR} fill="none" stroke={TINTA} strokeWidth="4" />
      </svg>

      <button
        type="button"
        onClick={() => setAbierto((v) => !v)}
        aria-expanded={abierto}
        aria-controls={`frente-${uid}`}
        className="lg:hidden w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full border border-slate-300 bg-white hover:bg-slate-50 font-bold text-brand-ink px-4 py-2.5 transition-colors"
      >
        {abierto ? 'Ocultar frente y coche' : 'Ver de frente y en tu coche'}
      </button>
      <div id={`frente-${uid}`} className="dibujo-desplegable" data-abierto={abierto}>
        <div>
          <div className="flex flex-wrap gap-3 items-start">
        {/* Corte de frente */}
        <svg
          viewBox={`0 0 372 ${altoFrente}`}
          className="flex-1 min-w-[260px] w-full h-auto"
          role="img"
          aria-label="Corte de frente comparando el ancho de las dos llantas"
          preserveAspectRatio="xMidYMid meet"
        >
          {/* Ceja del rin: barrilete y pestañas */}
          <rect x={cxF - wAltF * 0.31 - 10} y={baseYF} width={wAltF * 0.62 + 20} height="16" fill="#9ca3af" />
          <rect x={cxF - wAltF * 0.31 - 15} y={baseYF - 28} width="14" height="44" rx="5" fill="#9ca3af" stroke="#6b7280" strokeWidth="2" />
          <rect x={cxF + wAltF * 0.31 + 1} y={baseYF - 28} width="14" height="44" rx="5" fill="#9ca3af" stroke="#6b7280" strokeWidth="2" />
          {/* Alternativa sólida */}
          <path d={siluetaFrente(wAltF, hAltF)} fill="#1f2937" stroke="#111827" strokeWidth="3" />
          {[-0.21, -0.07, 0.07, 0.21].map((f) => (
            <line
              key={f}
              x1={cxF + wAltF * f}
              y1={baseYF - hAltF * 0.97 + 5}
              x2={cxF + wAltF * f}
              y2={baseYF - hAltF * 0.97 + 19}
              stroke="#6b7280"
              strokeWidth="4"
              strokeLinecap="round"
            />
          ))}
          {/* Original punteada */}
          <path d={siluetaFrente(wOrigF, hOrigF)} fill="none" stroke={MARCA} strokeWidth="4" strokeDasharray="10 7" />
          {/* Cota horizontal del ancho */}
          <g stroke={TINTA} strokeWidth="3.5">
            <line x1={cxF - wAltF / 2} y1={cotaYF} x2={cxF + wAltF / 2} y2={cotaYF} />
            <line x1={cxF - wAltF / 2} y1={cotaYF - 9} x2={cxF - wAltF / 2} y2={cotaYF + 9} />
            <line x1={cxF + wAltF / 2} y1={cotaYF - 9} x2={cxF + wAltF / 2} y2={cotaYF + 9} />
          </g>
          <text x={cxF - 72} y={cotaTextoYF} textAnchor="middle" fontSize="29" fontWeight="700" fill={TINTA}>
            {frenteTexto}
          </text>
          <text
            x={cxF + 88}
            y={cotaTextoYF}
            textAnchor="middle"
            fontSize="29"
            fontWeight="800"
            fill={chipAnchoColor}
            stroke="#ffffff"
            strokeWidth="6"
            style={{ paintOrder: 'stroke' }}
          >
            {chipAnchoTexto}
          </text>
          {!mecanico && (
            <text x={cxF} y={cotaTextoYF + 36} textAnchor="middle" fontSize="25" fill="#334155" textLength="330" lengthAdjust="spacingAndGlyphs">
              {captionFrente}
            </text>
          )}
        </svg>

        {/* Mini-coche de altura (solo vista cliente): llantas fijas al piso, solo se mueve la carrocería */}
        {!mecanico && (
          <svg
            viewBox="0 0 400 238"
            className="flex-1 min-w-[260px] w-full h-auto"
            role="img"
            aria-label="Dibujo de un coche con la altura de la alternativa comparada con la original"
            preserveAspectRatio="xMidYMid meet"
          >
            <line x1="6" y1="196" x2="394" y2="196" stroke="#9ca3af" strokeWidth="3" />
            {/* Fantasma: solo el contorno de la carrocería en su posición original (sin llantas ni ventanas) */}
            {mostrarFantasma && (
              <path
                d={cuerpoCoche}
                transform="translate(16 0)"
                fill="none"
                stroke={MARCA}
                strokeWidth="2"
                strokeDasharray="9 7"
                strokeLinejoin="round"
                opacity={0.6}
              />
            )}
            {/* Carrocería subida/bajada con sus arcos de salpicadera */}
            <g transform={`translate(16 ${dyCoche})`}>
              <path d={cuerpoCoche} fill="#e2e8f0" stroke="#374151" strokeWidth="4" strokeLinejoin="round" />
              <path d="M 150 121 Q 172 102 200 101 L 224 103 Q 248 107 264 121 L 150 121 Z" fill="#bae6fd" stroke="#94a3b8" strokeWidth="3" strokeLinejoin="round" />
              <path d="M 198 124 L 202 168" stroke="#94a3b8" strokeWidth="3" />
              <path d="M 216 134 L 230 134" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
              <path d="M 324 144 L 336 148" stroke="#f59e0b" strokeWidth="5" strokeLinecap="round" />
            </g>
            {/* Llantas encima, siempre completas y tocando el piso (crecen/encogen según la alternativa) */}
            {[
              { x: 278 },
              { x: 104 },
            ].map((rueda, i) => (
              <g key={i}>
                <circle cx={rueda.x} cy={sueloMini - rRueda} r={rRueda} fill="#1f2937" />
                <circle cx={rueda.x} cy={sueloMini - rRueda} r={rRueda * 0.55} fill={`url(#${gradId})`} stroke="#6b7280" strokeWidth="3" />
                <circle cx={rueda.x} cy={sueloMini - rRueda} r={Math.max(5, rRueda * 0.17)} fill="#d1d5db" stroke="#6b7280" strokeWidth="2" />
              </g>
            ))}
            {/* Flechita de altura a la derecha del coche */}
            {Math.abs(cambioAlturaMm) >= 1 && (
              <>
                <text
                  x="378"
                  y="106"
                  textAnchor="middle"
                  fontSize="21"
                  fontWeight="700"
                  fill={cambioAlturaMm > 0 ? '#047857' : '#b45309'}
                  textLength="44"
                  lengthAdjust="spacingAndGlyphs"
                >
                  {`${Math.round(Math.abs(cambioAlturaMm))} mm`}
                </text>
                <line x1="378" y1="124" x2="378" y2="154" stroke={cambioAlturaMm > 0 ? '#047857' : '#b45309'} strokeWidth="4" strokeLinecap="round" />
                {cambioAlturaMm > 0 ? (
                  <path d="M 378 116 L 370 130 L 386 130 Z" fill="#047857" />
                ) : (
                  <path d="M 378 162 L 370 148 L 386 148 Z" fill="#b45309" />
                )}
              </>
            )}
            <text
              x="200"
              y="226"
              textAnchor="middle"
              fontSize="26"
              fontWeight="600"
              fill={TINTA}
              textLength="340"
              lengthAdjust="spacingAndGlyphs"
            >
              {textoCoche}
            </text>
          </svg>
        )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default memo(DibujoLlanta);
