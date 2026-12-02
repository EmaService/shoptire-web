import Image from 'next/image';

export default function HeaderBrand() {
  return (
    <a href="/" className="flex items-center gap-3" aria-label="ShopTire Ajusco — inicio">
      <Image src="/logo.svg" alt="" width={40} height={40} className="rounded-full bg-white ring-1 ring-slate-200" priority />
      <div className="leading-none">
        <p className="font-heading text-lg font-extrabold tracking-tight text-brand-ink">
          ShopTire <span className="text-brand-red">Ajusco</span>
        </p>
        <p className="text-[11px] text-slate-500 mt-1 uppercase tracking-widest">Llantas · CDMX</p>
      </div>
    </a>
  );
}
