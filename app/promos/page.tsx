import Image from 'next/image';
import WaIcon from '@/components/WaIcon';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Promociones — ShopTire Ajusco',
  description: 'Llantas Compasal al mejor precio. Montaje, balanceo, válvulas y nitrógeno gratis.',
  openGraph: {
    title: 'Promociones ShopTire Ajusco',
    description: 'Llantas Compasal al mejor precio con instalación gratis.',
    images: ['/promos/compasal-r15a.jpg'],
  },
};

const WA_NUMBER = '5215570601568';
const WA_MSG = encodeURIComponent('Hola, vi las promociones de Compasal y me interesa cotizar');

// Ray 2-dic: carteles Compasal. Para cambiar promos, cambia esta lista y los archivos de public/promos.
const PROMOS = [
  { file: 'compasal-r13.jpg', rin: '13' },
  { file: 'compasal-r14.jpg', rin: '14' },
  { file: 'compasal-r15a.jpg', rin: '15' },
  { file: 'compasal-r15b.jpg', rin: '15' },
  { file: 'compasal-r16.jpg', rin: '16' },
  { file: 'compasal-r17.jpg', rin: '17' },
  { file: 'compasal-r19.jpg', rin: '19' },
  { file: 'compasal-carga.jpg', rin: '14, 15 y 16 de carga' },
];
const waRin = (rin: string) => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(`Hola, vi la promoción Compasal rin ${rin}`)}`;
const WA_LINK = `https://wa.me/${WA_NUMBER}?text=${WA_MSG}`;

export default function PromosPage() {
  return (
    <main className="max-w-6xl mx-auto px-4 pt-8">
      <div className="mb-6">
        <span className="inline-block bg-brand-yellow text-brand-ink text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full mb-3">Promociones</span>
        <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight">Llantas Compasal al mejor precio</h1>
        <p className="text-slate-500 mt-2">Montaje, balanceo, válvulas y nitrógeno gratis. Alineación gratis llevando 2 o más.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {PROMOS.map((p, i) => (
          <div key={p.file} className="bg-white rounded-card shadow-soft overflow-hidden flex flex-col">
            <a href={`/promos/${p.file}`} target="_blank" rel="noopener noreferrer" aria-label={`Ver cartel rin ${p.rin} en grande`}>
              <Image
                src={`/promos/${p.file}`}
                alt={`Llantas Compasal rin ${p.rin} — ShopTire Ajusco`}
                width={1024}
                height={1536}
                className="w-full h-auto"
                priority={i < 2}
              />
            </a>
            <a
              href={waRin(p.rin)}
              target="_blank"
              rel="noopener noreferrer"
              className="m-4 flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1ebe5c] text-white font-bold text-sm py-3.5 rounded-full transition-colors"
            >
              <WaIcon className="w-5 h-5" /> Cotizar rin {p.rin}
            </a>
          </div>
        ))}
      </div>

      <div className="text-center mt-10">
        <a href={WA_LINK} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-[#128C4B] font-bold hover:underline">
          <WaIcon className="w-5 h-5" /> ¿Otra medida? Escríbenos
        </a>
      </div>
    </main>
  );
}
