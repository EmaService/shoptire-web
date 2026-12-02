import type { Metadata } from 'next';
import { Montserrat, Inter, Roboto_Mono } from 'next/font/google';
import { Analytics } from '@vercel/analytics/react';
import { MapPin, Clock, Wrench, Tag, Search } from 'lucide-react';
import HeaderBrand from '@/components/HeaderBrand';
import SiteNav from '@/components/SiteNav';
import WaIcon from '@/components/WaIcon';
import './globals.css';

const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['700', '800'],
  variable: '--font-montserrat',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

const robotoMono = Roboto_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-roboto-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://tienda.62-169-16-78.sslip.io'),
  title: 'ShopTire Ajusco — Llantas en CDMX',
  description: 'Encuentra llantas de todas las medidas. Entrega rápida en CDMX. ShopTire Ajusco.',
  keywords: 'llantas, CDMX, ajusco, neumáticos, llantería, llantas baratas CDMX',
  icons: { icon: '/logo.svg', shortcut: '/logo.svg', apple: '/logo.svg' },
  openGraph: {
    title: 'ShopTire Ajusco — Llantas en CDMX',
    description: 'Busca tu medida y cotiza al instante.',
    locale: 'es_MX',
    type: 'website',
  },
};

const WA = 'https://wa.me/5215512899120';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${montserrat.variable} ${inter.variable} ${robotoMono.variable}`}>
      <body className="font-body bg-brand-canvas text-brand-ink antialiased">
        <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] bg-white px-4 py-2 rounded-full shadow-lift">
          Saltar al contenido
        </a>

        <header className="sticky top-0 z-50 bg-white/90 backdrop-blur border-b border-slate-200">
          <div className="relative max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
            <HeaderBrand />
            <SiteNav />
          </div>
        </header>

        <div id="contenido">{children}</div>

        <footer className="bg-white border-t border-slate-200 mt-16">
          <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
            <div className="space-y-3">
              <p className="font-heading text-lg font-extrabold">ShopTire <span className="text-brand-red">Ajusco</span></p>
              <p className="text-sm text-slate-500 leading-relaxed">
                Más de 10 años vendiendo llantas en CDMX. Montaje, balanceo, válvulas y nitrógeno gratis.
              </p>
            </div>
            <div className="space-y-3 text-sm text-slate-600">
              <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Tienda</p>
              <p className="flex gap-2"><MapPin className="w-4 h-4 mt-0.5 shrink-0 text-brand-red" />Huehuetán 286 esq. Tekal, Héroes de Padierna, CP 14200</p>
              <p className="flex gap-2"><Clock className="w-4 h-4 mt-0.5 shrink-0 text-brand-red" />Lun–Sáb 9:00 a 18:00</p>
              <a href="https://maps.app.goo.gl/Spvq6o1iNMJQrKLH6" target="_blank" rel="noopener noreferrer" className="inline-block font-semibold text-brand-red hover:underline">
                Ver en Google Maps →
              </a>
            </div>
            <div className="space-y-3 text-sm text-slate-600">
              <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Taller</p>
              <p className="flex gap-2"><Wrench className="w-4 h-4 mt-0.5 shrink-0 text-brand-red" />Tekal 85, Tlalpan · sin cita</p>
              <p>Alineación 4 planos · suspensión · amortiguadores</p>
            </div>
            <div className="space-y-3 text-sm">
              <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Explora</p>
              <a href="/catalogo" className="flex items-center gap-2 text-slate-600 hover:text-brand-ink"><Search className="w-4 h-4" />Catálogo</a>
              <a href="/promos" className="flex items-center gap-2 text-slate-600 hover:text-brand-ink"><Tag className="w-4 h-4" />Promociones</a>
              <a href={WA} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 font-semibold text-[#128C4B] hover:underline">
                <WaIcon className="w-4 h-4" />WhatsApp 55 1289 9120
              </a>
            </div>
          </div>
          <div className="border-t border-slate-200">
            <p className="max-w-7xl mx-auto px-4 py-5 text-xs text-slate-400">© {new Date().getFullYear()} ShopTire Ajusco · Tlalpan, CDMX</p>
          </div>
        </footer>

        <a
          href={WA}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Escríbenos por WhatsApp"
          className="fixed bottom-5 right-5 z-40 w-14 h-14 sm:w-auto sm:h-auto sm:pl-4 sm:pr-5 sm:py-3.5 flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white rounded-full shadow-lift font-bold text-sm transition-colors"
        >
          <WaIcon className="w-6 h-6 sm:w-5 sm:h-5" />
          <span className="hidden sm:inline">Escríbenos</span>
        </a>

        <Analytics />
      </body>
    </html>
  );
}
