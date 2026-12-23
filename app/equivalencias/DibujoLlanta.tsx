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

const SEDAN_CUERPO_D =
  'M40 150 C40 128 52 118 80 114 L170 106 C200 80 240 58 300 54 L400 54 C440 56 470 78 505 104 L580 112 C600 115 610 126 610 142 L610 166 L528 166 A50 50 0 0 0 428 166 L208 166 A50 50 0 0 0 108 166 L46 166 C42 162 40 158 40 150 Z';
const CAMIONETA_CUERPO_D =
  'M36 140 L36 96 C36 84 44 78 58 76 L108 72 L150 36 C156 30 164 28 174 28 L470 28 C484 28 492 34 500 44 L534 82 L590 90 C604 92 612 102 612 116 L612 150 L532 150 A56 56 0 0 0 420 150 L216 150 A56 56 0 0 0 104 150 L42 150 C38 148 36 144 36 140 Z';

interface IdsCoche {
  pintura: string;
  vidrio: string;
  bajos: string;
  sombra: string;
  rin: string;
}

function DefsCoche({ ids }: { ids: IdsCoche }) {
  return (
    <defs>
      <linearGradient id={ids.pintura} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#e8edf3" />
        <stop offset="0.45" stopColor="#cfd8e3" />
        <stop offset="1" stopColor="#9aa8b8" />
      </linearGradient>
      <linearGradient id={ids.vidrio} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#bfe3f7" />
        <stop offset="1" stopColor="#5f8fb3" />
      </linearGradient>
      <linearGradient id={ids.bajos} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#3b4250" />
        <stop offset="1" stopColor="#1c2028" />
      </linearGradient>
      <radialGradient id={ids.sombra} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#000" stopOpacity="0.28" />
        <stop offset="1" stopColor="#000" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={ids.rin} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#f3f4f6" />
        <stop offset="1" stopColor="#9ca3af" />
      </radialGradient>
    </defs>
  );
}

// Rueda del dibujo aprobado (vista.html): banda con muescas, costado, rin con 5 rayos y centro.
function RuedaCoche({ cx, cy, r, rinId }: { cx: number; cy: number; r: number; rinId: string }) {
  const rin = r * 0.58;
  const muescas = Array.from({ length: 28 }, (_, i) => {
    const a = (i / 28) * Math.PI * 2;
    return {
      x1: cx + Math.cos(a) * (r - 1),
      y1: cy + Math.sin(a) * (r - 1),
      x2: cx + Math.cos(a) * (r - 6),
      y2: cy + Math.sin(a) * (r - 6),
    };
  });
  const rayos = Array.from({ length: 5 }, (_, i) => {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    return `M${cx} ${cy} L${cx + Math.cos(a - 0.22) * rin * 0.92} ${cy + Math.sin(a - 0.22) * rin * 0.92} L${cx + Math.cos(a + 0.22) * rin * 0.92} ${cy + Math.sin(a + 0.22) * rin * 0.92} Z`;
  });
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="#1f2937" />
      {muescas.map((m, i) => (
        <line key={i} x1={m.x1} y1={m.y1} x2={m.x2} y2={m.y2} stroke="#4b5563" strokeWidth="2" />
      ))}
      <circle cx={cx} cy={cy} r={r * 0.8} fill="#374151" />
      <circle cx={cx} cy={cy} r={rin} fill={`url(#${rinId})`} stroke="#6b7280" strokeWidth="1.5" />
      {rayos.map((d, i) => (
        <path key={i} d={d} fill="#8b95a3" />
      ))}
      <circle cx={cx} cy={cy} r={rin * 0.22} fill="#4b5563" />
    </g>
  );
}

// Regla al piso: flecha vertical doble en verde, de la parte baja de la carrocería (ya movida) al piso.
function ReglaPiso({ x, desdeY, piso }: { x: number; desdeY: number; piso: number }) {
  return (
    <g stroke="#0f766e" strokeWidth="2" fill="none">
      <line x1={x} y1={desdeY} x2={x} y2={piso} />
      <path d={`M${x - 5} ${desdeY + 6} L${x} ${desdeY} L${x + 5} ${desdeY + 6} M${x - 5} ${piso - 6} L${x} ${piso} L${x + 5} ${piso - 6}`} />
    </g>
  );
}

// Dibujos aprobados en docs/briefs/coches-equivalencias/ (WEB-BRIEF06), sin rediseñar:
// la carrocería es el SVG tal cual; solo se le pone prefijo único a los ids de gradiente.
function CocheSedan({ dy }: { dy: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const ids: IdsCoche = {
    pintura: `pintura${uid}`,
    vidrio: `vidrio${uid}`,
    bajos: `bajos${uid}`,
    sombra: `sombra${uid}`,
    rin: `rin${uid}`,
  };
  return (
    <svg
      viewBox="0 0 640 240"
      className="w-full h-auto"
      role="img"
      aria-label="Dibujo de un sedán con la altura de la alternativa comparada con la original"
      preserveAspectRatio="xMidYMid meet"
    >
      <DefsCoche ids={ids} />
      <line x1="10" y1="212" x2="630" y2="212" stroke="#9ca3af" strokeWidth="2" />
      <ellipse cx="318" cy="213" rx="290" ry="9" fill={`url(#${ids.sombra})`} />
      <g transform={`translate(0 ${dy})`}>
        <path d="M70 168 L590 168 L585 182 L76 182 Z" fill={`url(#${ids.bajos})`} />
        <path fill={`url(#${ids.pintura})`} stroke="#2b3340" strokeWidth="2.5" strokeLinejoin="round" d={SEDAN_CUERPO_D} />
        <path d="M60 128 L600 128" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="2" />
        <path d="M58 140 L606 140" stroke="#7b8a9c" strokeOpacity="0.5" strokeWidth="1.2" />
        <path fill={`url(#${ids.vidrio})`} stroke="#2b3340" strokeWidth="2" d="M192 104 C220 82 252 66 298 64 L330 64 L330 104 Z" />
        <path fill={`url(#${ids.vidrio})`} stroke="#2b3340" strokeWidth="2" d="M342 64 L398 64 C432 66 458 82 486 104 L342 104 Z" />
        <rect x="330" y="62" width="12" height="44" fill="#2b3340" />
        <path d="M206 108 L206 162 M338 108 L338 162 M468 108 L470 150" stroke="#2b3340" strokeOpacity="0.6" strokeWidth="1.6" fill="none" />
        <rect x="290" y="118" width="22" height="5" rx="2.5" fill="#2b3340" opacity="0.7" />
        <rect x="422" y="118" width="22" height="5" rx="2.5" fill="#2b3340" opacity="0.7" />
        <path d="M470 104 L474 95 L488 95 L490 105 Z" fill="#2b3340" />
        <path d="M582 118 L606 124 L606 136 L586 132 Z" fill="#fff4c2" stroke="#2b3340" strokeWidth="1.5" />
        <path d="M44 124 L62 120 L62 134 L44 138 Z" fill="#e11d2e" stroke="#2b3340" strokeWidth="1.5" />
        <path d="M590 152 L612 150 L612 166 L590 166 Z" fill="#2b3340" opacity="0.85" />
        <path d="M38 152 L60 152 L60 166 L44 166 Z" fill="#2b3340" opacity="0.85" />
        <path d="M109 166 A49 49 0 0 1 207 166 Z" fill="#141820" />
        <path d="M429 166 A49 49 0 0 1 527 166 Z" fill="#141820" />
      </g>
      {dy !== 0 && (
        <path d={SEDAN_CUERPO_D} fill="none" stroke={MARCA} strokeWidth="1.6" strokeDasharray="6 4" strokeLinejoin="round" opacity={0.7} />
      )}
      <RuedaCoche cx={158} cy={170} r={42} rinId={ids.rin} />
      <RuedaCoche cx={478} cy={170} r={42} rinId={ids.rin} />
      <ReglaPiso x={318} desdeY={182 + dy} piso={212} />
    </svg>
  );
}

function CocheCamioneta({ dy }: { dy: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const ids: IdsCoche = {
    pintura: `pintura${uid}`,
    vidrio: `vidrio${uid}`,
    bajos: `bajos${uid}`,
    sombra: `sombra${uid}`,
    rin: `rin${uid}`,
  };
  return (
    <svg
      viewBox="0 0 640 240"
      className="w-full h-auto"
      role="img"
      aria-label="Dibujo de una camioneta con la altura de la alternativa comparada con la original"
      preserveAspectRatio="xMidYMid meet"
    >
      <DefsCoche ids={ids} />
      <line x1="10" y1="212" x2="630" y2="212" stroke="#9ca3af" strokeWidth="2" />
      <ellipse cx="318" cy="213" rx="290" ry="9" fill={`url(#${ids.sombra})`} />
      <g transform={`translate(0 ${dy})`}>
        <path d="M70 152 L588 152 L582 166 L76 166 Z" fill={`url(#${ids.bajos})`} />
        <path fill={`url(#${ids.pintura})`} stroke="#2b3340" strokeWidth="2.5" strokeLinejoin="round" d={CAMIONETA_CUERPO_D} />
        <path d="M44 106 L606 106" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="2" />
        <path d="M42 122 L610 122" stroke="#7b8a9c" strokeOpacity="0.5" strokeWidth="1.2" />
        <path fill={`url(#${ids.vidrio})`} stroke="#2b3340" strokeWidth="2" d="M124 72 L160 40 L238 40 L238 72 Z" />
        <path fill={`url(#${ids.vidrio})`} stroke="#2b3340" strokeWidth="2" d="M250 40 L360 40 L360 72 L250 72 Z" />
        <path fill={`url(#${ids.vidrio})`} stroke="#2b3340" strokeWidth="2" d="M372 40 L466 40 C476 40 482 44 488 52 L512 80 L372 76 Z" />
        <rect x="238" y="38" width="12" height="36" fill="#2b3340" />
        <rect x="360" y="38" width="12" height="40" fill="#2b3340" />
        <path d="M170 24 L470 24" stroke="#2b3340" strokeWidth="4" strokeLinecap="round" />
        <path d="M244 76 L244 146 M366 78 L366 146 M500 84 L500 140" stroke="#2b3340" strokeOpacity="0.6" strokeWidth="1.6" fill="none" />
        <rect x="316" y="94" width="24" height="5" rx="2.5" fill="#2b3340" opacity="0.7" />
        <rect x="436" y="94" width="24" height="5" rx="2.5" fill="#2b3340" opacity="0.7" />
        <path d="M496 80 L499 68 L513 68 L515 81 Z" fill="#2b3340" />
        <path d="M584 96 L610 102 L610 116 L588 112 Z" fill="#fff4c2" stroke="#2b3340" strokeWidth="1.5" />
        <path d="M38 88 L56 86 L56 108 L38 110 Z" fill="#e11d2e" stroke="#2b3340" strokeWidth="1.5" />
        <path d="M586 132 L614 130 L614 150 L586 150 Z" fill="#2b3340" opacity="0.85" />
        <path d="M34 130 L62 130 L62 150 L40 150 Z" fill="#2b3340" opacity="0.85" />
        <path d="M100 150 A60 60 0 0 1 220 150" fill="none" stroke="#2b3340" strokeWidth="6" />
        <path d="M416 150 A60 60 0 0 1 536 150" fill="none" stroke="#2b3340" strokeWidth="6" />
        <path d="M105 150 A55 55 0 0 1 215 150 Z" fill="#141820" />
        <path d="M421 150 A55 55 0 0 1 531 150 Z" fill="#141820" />
      </g>
      {dy !== 0 && (
        <path d={CAMIONETA_CUERPO_D} fill="none" stroke={MARCA} strokeWidth="1.6" strokeDasharray="6 4" strokeLinejoin="round" opacity={0.7} />
      )}
      <RuedaCoche cx={160} cy={164} r={48} rinId={ids.rin} />
      <RuedaCoche cx={476} cy={164} r={48} rinId={ids.rin} />
      <ReglaPiso x={318} desdeY={166 + dy} piso={212} />
    </svg>
  );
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
  const sepDraw = clamp(sepMm * S * 6, 0, 72);
  const lupaX = cx + 118;
  const lupaY = topMin - 100;
  const lupaR = 92;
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

  // --- Mini-coche (solo vista cliente, WEB-BRIEF06): dibujos aprobados sedan/camioneta
  // según la medida ORIGINAL; solo se mueve la carrocería (tope ±8, 0 si el cambio < 1 mm).
  const esCamioneta = (original.medida.ancho >= 235 && original.medida.perfil >= 60) || dOrig >= 700;
  const alturaTipicaCm = esCamioneta ? 21 : 15;
  const dyCoche = Math.abs(cambioAlturaMm) < 1 ? 0 : clamp(-cambioAlturaMm * 1.5, -8, 8);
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
            y={lupaY + sepDraw / 2 + 32}
            textAnchor="middle"
            fontSize="24"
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
            <text x={lupaX} y={lupaY + 22} textAnchor="middle" fontSize="24" fontWeight="700" fill={TINTA} textLength="140" lengthAdjust="spacingAndGlyphs">
              prácticamente
            </text>
            <text x={lupaX} y={lupaY + 56} textAnchor="middle" fontSize="24" fontWeight="700" fill={TINTA}>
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

        {/* Mini-coche de altura (solo vista cliente): dibujo aprobado, textos en HTML debajo */}
        {!mecanico && (
          <div className="flex-1 min-w-[260px]">
            {esCamioneta ? <CocheCamioneta dy={dyCoche} /> : <CocheSedan dy={dyCoche} />}
            <p className="text-center text-slate-700 leading-relaxed mt-1">
              {Math.abs(cambioAlturaMm) < 1 ? (
                'Tu coche queda prácticamente igual'
              ) : (
                <>
                  Tu coche queda{' '}
                  <strong className="text-brand-ink">
                    {Math.round(Math.abs(cambioAlturaMm))} mm {cambioAlturaMm > 0 ? 'más alto' : 'más bajo'}
                  </strong>
                </>
              )}
            </p>
            <p className="text-center text-sm text-slate-500 leading-relaxed">
              {Math.abs(cambioAlturaMm) < 1 ? (
                <>Del piso a tu coche: {alturaTipicaCm.toFixed(1)} cm, sin cambio</>
              ) : (
                <>
                  Del piso a tu coche: {alturaTipicaCm.toFixed(1)} cm →{' '}
                  <strong className="text-brand-ink">{(alturaTipicaCm + cambioAlturaMm / 10).toFixed(1)} cm</strong>
                </>
              )}
            </p>
          </div>
        )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default memo(DibujoLlanta);
