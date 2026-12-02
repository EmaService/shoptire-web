'use client';

import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

type Sucursal = 'ajusco' | 'tlalpan';

export default function HeaderBrand() {
  const pathname = usePathname();
  const [sucursal, setSucursal] = useState<Sucursal>('ajusco');

  useEffect(() => {
    if (pathname !== '/buen-fin') {
      setSucursal('ajusco');
      return;
    }
    const actual = document.documentElement.dataset.buenFinSucursal;
    if (actual === 'tlalpan' || actual === 'ajusco') setSucursal(actual);
    const alCambiar = (evento: Event) => {
      const detalle = (evento as CustomEvent<Sucursal>).detail;
      if (detalle === 'tlalpan' || detalle === 'ajusco') setSucursal(detalle);
    };
    window.addEventListener('buenfin-sucursal', alCambiar);
    return () => window.removeEventListener('buenfin-sucursal', alCambiar);
  }, [pathname]);

  const nombre = pathname === '/buen-fin' && sucursal === 'tlalpan' ? 'Tlalpan' : 'Ajusco';

  return (
    <a href="/" className="flex items-center gap-3" aria-label={`ShopTire ${nombre} — inicio`}>
      <Image src="/logo.svg" alt="" width={40} height={40} className="rounded-full bg-white ring-1 ring-slate-200" priority />
      <div className="leading-none">
        <p className="font-heading text-lg font-extrabold tracking-tight text-brand-ink">
          ShopTire <span className="text-brand-red">{nombre}</span>
        </p>
        <p className="text-[11px] text-slate-500 mt-1 uppercase tracking-widest">Llantas · CDMX</p>
      </div>
    </a>
  );
}
