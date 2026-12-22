'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Home, Search, Tag, Menu, X, Calculator, ArrowRightLeft } from 'lucide-react';
import WaIcon from './WaIcon';

const LINKS = [
  { href: '/', label: 'Inicio', icon: Home },
  { href: '/catalogo', label: 'Catálogo', icon: Search },
  { href: '/calculadora', label: 'Calculadora', icon: Calculator },
  { href: '/equivalencias', label: 'Equivalencias', icon: ArrowRightLeft },
  { href: '/promos', label: 'Promociones', icon: Tag },
];

export const WA_URL = 'https://wa.me/5215512899120';

export default function SiteNav() {
  const pathname = usePathname();
  const [abierto, setAbierto] = useState(false);
  useEffect(() => setAbierto(false), [pathname]);

  const activo = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

  return (
    <>
      {/* Escritorio */}
      <nav className="hidden md:flex items-center gap-1" aria-label="Principal">
        {LINKS.map(({ href, label }) => (
          <a
            key={href}
            href={href}
            aria-current={activo(href) ? 'page' : undefined}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
              activo(href) ? 'bg-brand-ink text-white' : 'text-slate-600 hover:text-brand-ink hover:bg-slate-100'
            }`}
          >
            {label}
            {href === '/promos' && <span className="ml-1.5 inline-block w-1.5 h-1.5 rounded-full bg-brand-red align-middle" />}
          </a>
        ))}
        <a
          href={WA_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-2 flex items-center gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white text-sm font-bold px-4 py-2.5 rounded-full transition-colors"
        >
          <WaIcon className="w-4 h-4" /> WhatsApp
        </a>
      </nav>

      {/* Móvil */}
      <div className="flex md:hidden items-center gap-2">
        <a
          href="/promos"
          className="flex items-center gap-1.5 bg-brand-red text-white text-xs font-bold px-3 py-2 rounded-full"
        >
          <Tag className="w-3.5 h-3.5" /> Promos
        </a>
        <button
          type="button"
          onClick={() => setAbierto(v => !v)}
          aria-expanded={abierto}
          aria-label={abierto ? 'Cerrar menú' : 'Abrir menú'}
          className="w-11 h-11 flex items-center justify-center rounded-full bg-slate-100 text-brand-ink"
        >
          {abierto ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {abierto && (
        <div className="md:hidden absolute left-0 right-0 top-full bg-white border-b border-slate-200 shadow-lift">
          <nav className="max-w-7xl mx-auto px-4 py-3 flex flex-col gap-1" aria-label="Menú móvil">
            {LINKS.map(({ href, label, icon: Icon }) => (
              <a
                key={href}
                href={href}
                aria-current={activo(href) ? 'page' : undefined}
                className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl text-base font-semibold ${
                  activo(href) ? 'bg-brand-ink text-white' : 'text-brand-ink hover:bg-slate-100'
                }`}
              >
                <Icon className="w-5 h-5" /> {label}
              </a>
            ))}
            <a
              href={WA_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 px-4 py-3.5 rounded-2xl text-base font-bold bg-[#25D366] text-white mt-1"
            >
              <WaIcon className="w-5 h-5" /> Escríbenos por WhatsApp
            </a>
          </nav>
        </div>
      )}
    </>
  );
}
