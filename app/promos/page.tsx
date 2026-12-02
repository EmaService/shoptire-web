import Image from 'next/image';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Promociones — ShopTire Ajusco',
  description: 'Llantas Compasal al mejor precio. Montaje, balanceo, válvulas y nitrógeno gratis.',
  openGraph: {
    title: '🔥 Promociones ShopTire Ajusco',
    description: 'Llantas Compasal al mejor precio con instalación gratis.',
    images: ['/promos/compasal-r15a.jpg'],
  },
};

const WA_NUMBER = '5215570601568';
const WA_MSG = encodeURIComponent('Hola, vi las promociones de Compasal y me interesa cotizar 😊');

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
    <main className="min-h-screen bg-black">

      {/* Header */}
      <div className="text-center pt-8 pb-4 px-4">
        <div className="flex items-center justify-center gap-3 mb-2">
          <Image src="/logo.svg" alt="ShopTire Ajusco" width={48} height={48} />
          <h1 className="text-white text-2xl font-bold">ShopTire Ajusco</h1>
        </div>
        <p className="text-gray-400 text-sm">Héroes de Padierna, CDMX · Lun–Sáb 9am–6pm</p>
      </div>

      {/* Carteles Compasal */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 px-3 pb-6 max-w-6xl mx-auto">
        {PROMOS.map((p, i) => (
          <div key={p.file} className="w-full rounded-xl overflow-hidden shadow-lg bg-neutral-900 flex flex-col">
            <a href={`/promos/${p.file}`} target="_blank" rel="noopener noreferrer">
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
              className="m-3 text-center bg-[#25D366] hover:bg-[#1ebe5c] text-white font-bold text-sm py-3 rounded-xl transition-all active:scale-95"
            >
              Cotizar por WhatsApp
            </a>
          </div>
        ))}
      </div>

      {/* Botón WhatsApp sticky */}
      <div className="sticky bottom-0 bg-black/90 backdrop-blur border-t border-white/10 py-4 px-4">
        <a
          href={WA_LINK}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-3 bg-[#25D366] hover:bg-[#1ebe5c] text-white font-bold text-base py-4 px-6 rounded-2xl w-full max-w-lg mx-auto transition-all active:scale-95"
        >
          <svg className="w-6 h-6 shrink-0" viewBox="0 0 24 24" fill="currentColor">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
          </svg>
          Cotizar por WhatsApp
        </a>
        <p className="text-center text-gray-500 text-xs mt-2">
          ✅ Instalación · Balanceo · Válvulas · Nitrógeno — todo gratis
        </p>
      </div>

    </main>
  );
}
