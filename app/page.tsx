import Image from 'next/image';
import { Wrench, Scale, Wind, Ruler, Store, Zap, Clock, Star, MapPin, Tag, ArrowRight } from 'lucide-react';
import TireSelectorDropdown from '@/components/TireSelectorDropdown';
import SearchBar from '@/components/SearchBar';
import WaIcon from '@/components/WaIcon';

const PERKS = [
  { icon: Wrench, title: 'Montaje', desc: 'Incluido en cada llanta.' },
  { icon: Scale, title: 'Balanceo', desc: 'Sin costo extra.' },
  { icon: Wind, title: 'Nitrógeno', desc: 'Inflado gratis.' },
  { icon: Ruler, title: 'Alineación', desc: 'Gratis llevando 2 o más.' },
];

const ENTREGAS = [
  { icon: Store, tag: 'Hoy mismo', title: 'En tienda', desc: 'Llantas físicas en sucursal. Te la instalamos al momento.', tone: 'bg-emerald-50 text-emerald-700' },
  { icon: Zap, tag: '~1 a 12 horas', title: 'Bodega express', desc: 'De nuestra bodega en CDMX. Muchas llegan el mismo día.', tone: 'bg-sky-50 text-sky-700' },
  { icon: Clock, tag: '12 a 24 horas', title: 'Sobre pedido', desc: 'Cualquier medida. Llega de 12 a 24 horas después de tu anticipo.', tone: 'bg-slate-100 text-slate-700' },
];

const FOTO_HERO = 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1920&q=80';
const FOTO_BANNER = 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1920&q=80';

const SPEED_LINES = [
  { top: '18%', width: '38%', dur: '3.2s', delay: '0s' },
  { top: '31%', width: '55%', dur: '4.1s', delay: '0.4s' },
  { top: '44%', width: '28%', dur: '3.7s', delay: '2.0s' },
  { top: '58%', width: '44%', dur: '2.9s', delay: '0.7s' },
  { top: '70%', width: '60%', dur: '3.0s', delay: '0.2s' },
  { top: '82%', width: '32%', dur: '2.4s', delay: '1.8s' },
];

const PROMOS_PREVIEW = ['compasal-r15a.jpg', 'compasal-r16.jpg', 'compasal-r17.jpg'];

async function fetchMedidas(): Promise<string[]> {
  const BACKEND = process.env.BACKEND_URL || 'http://3.236.101.20:3000';
  try {
    const r = await fetch(`${BACKEND}/web/medidas`, { cache: 'no-store' });
    const data = await r.json();
    const all: unknown[] = Array.isArray(data.medidas) ? data.medidas : [];
    return all.filter(
      (m): m is string => typeof m === 'string' && /^\d{3}\/\d{2,3}\s*R\d{2}$/i.test(m.trim())
    );
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const medidas = await fetchMedidas();

  return (
    <main>
      {/* HERO */}
      <section className="max-w-7xl mx-auto px-4 pt-6 sm:pt-10">
        <div className="relative bg-brand-ink rounded-card shadow-lift overflow-hidden">
          <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url('${FOTO_HERO}')` }} aria-hidden="true" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/75 to-black/40" aria-hidden="true" />
          <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
            {SPEED_LINES.map((l, i) => (
              <div key={i} className="speed-line" style={{ top: l.top, width: l.width, animationDuration: l.dur, animationDelay: l.delay }} />
            ))}
            <div className="racing-stripe" style={{ right: '46%' }} />
            <div className="racing-stripe racing-stripe-2" style={{ right: 'calc(46% + 22px)' }} />
          </div>
          <div className="absolute top-0 left-0 right-0 h-1.5 checker" aria-hidden="true" />
          <div className="relative min-w-0 p-5 sm:p-10 lg:p-14 max-w-3xl">
            <a
              href="https://maps.app.goo.gl/Spvq6o1iNMJQrKLH6"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 self-start bg-white/10 hover:bg-white/20 backdrop-blur px-3.5 py-1.5 rounded-full mb-6 text-sm text-white transition-colors"
            >
              <Star className="w-4 h-4 fill-[#FFB400] text-[#FFB400]" />
              <span className="font-bold">4.6</span>
              <span className="text-white/70">· 983 reseñas en Google</span>
            </a>

            <h1 className="font-heading text-[2rem] sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.0] break-words mb-4 text-white uppercase italic">
              Las llantas que tu auto <span className="text-brand-red">merece.</span>
            </h1>
            <p className="text-white/80 text-lg max-w-lg mb-8 leading-relaxed">
              Busca tu medida y apártala en segundos. Montaje, balanceo y nitrógeno <strong className="text-brand-yellow">gratis</strong>.
            </p>

            <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-lift">
            <p className="text-xs font-semibold text-slate-500 mb-3 uppercase tracking-wider">Elige tu medida (viene en el costado de la llanta)</p>
            <TireSelectorDropdown medidas={medidas} />
            </div>
          </div>

        </div>
      </section>

      {/* PROMOCIONES */}
      <section className="max-w-7xl mx-auto px-4 mt-6">
        <div className="bg-white rounded-card shadow-soft p-5 sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
            <div>
              <span className="inline-flex items-center gap-1.5 bg-brand-yellow text-brand-ink text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full mb-2">
                <Tag className="w-3.5 h-3.5" /> Promociones
              </span>
              <h2 className="font-heading text-2xl sm:text-3xl font-extrabold uppercase italic">Compasal rin 13 al 19</h2>
            </div>
            <a href="/promos" className="inline-flex items-center gap-2 bg-brand-red hover:bg-brand-redDark text-white font-bold px-5 py-3 rounded-full transition-colors">
              Ver todas <ArrowRight className="w-4 h-4" />
            </a>
          </div>
          <div className="grid grid-cols-3 gap-2 sm:gap-4">
            {PROMOS_PREVIEW.map(f => (
              <a key={f} href="/promos" className="block rounded-2xl overflow-hidden ring-1 ring-slate-200 hover:ring-brand-red transition">
                <Image src={`/promos/${f}`} alt="Cartel de promoción Compasal" width={1024} height={1536} sizes="(min-width:1024px) 400px, 33vw" className="w-full h-auto" />
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* BENEFICIOS */}
      <section className="max-w-7xl mx-auto px-4 mt-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {PERKS.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="bg-white rounded-card shadow-soft p-5 sm:p-6 flex flex-col gap-3">
              <span className="w-11 h-11 rounded-full bg-red-50 text-brand-red flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </span>
              <div>
                <p className="font-heading font-bold">{title} <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full ml-1 align-middle">GRATIS</span></p>
                <p className="text-sm text-slate-500 mt-1">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CÓMO FUNCIONA */}
      <section className="max-w-7xl mx-auto px-4 mt-16">
        <h2 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight mb-6 uppercase italic flex items-center gap-3"><span className="w-1.5 h-8 bg-brand-red -skew-x-12 rounded-sm" aria-hidden="true" />¿Cómo funciona?</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { n: '1', title: 'Busca tu medida', desc: 'Escribe la medida del costado de tu llanta. Ej: 205/55 R16.' },
            { n: '2', title: 'Elige y aparta', desc: 'En tienda sin anticipo. Sobre pedido con un anticipo pequeño.' },
            { n: '3', title: 'Recoge e instala', desc: 'Pasa a Ajusco. Montaje, balanceo, válvulas y nitrógeno incluidos.' },
          ].map(s => (
            <div key={s.n} className="bg-white rounded-card shadow-soft p-6 sm:p-7">
              <span className="w-10 h-10 rounded-full bg-brand-ink text-white font-heading font-extrabold flex items-center justify-center mb-4">{s.n}</span>
              <h3 className="font-heading font-bold text-lg mb-2">{s.title}</h3>
              <p className="text-slate-500 text-sm leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ENTREGAS */}
      <section className="max-w-7xl mx-auto px-4 mt-16">
        <h2 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight mb-6 uppercase italic flex items-center gap-3"><span className="w-1.5 h-8 bg-brand-red -skew-x-12 rounded-sm" aria-hidden="true" />Tiempos de entrega</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {ENTREGAS.map(({ icon: Icon, tag, title, desc, tone }) => (
            <div key={title} className="bg-white rounded-card shadow-soft p-6 sm:p-7 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <span className="w-11 h-11 rounded-full bg-slate-100 flex items-center justify-center"><Icon className="w-5 h-5" /></span>
                <span className={`text-xs font-bold px-3 py-1 rounded-full ${tone}`}>{tag}</span>
              </div>
              <div>
                <h3 className="font-heading font-bold text-lg mb-1">{title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* BUSCAR */}
      <section className="max-w-7xl mx-auto px-4 mt-16">
        <div className="relative bg-brand-ink rounded-card p-8 sm:p-14 text-center overflow-hidden">
          <div className="absolute inset-0 bg-cover" style={{ backgroundImage: `url('${FOTO_BANNER}')`, backgroundPosition: 'center 40%' }} aria-hidden="true" />
          <div className="absolute inset-0 bg-black/75" aria-hidden="true" />
          <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
            {SPEED_LINES.slice(0, 5).map((l, i) => (
              <div key={i} className="speed-line" style={{ top: l.top, width: l.width, animationDuration: l.dur, animationDelay: l.delay }} />
            ))}
          </div>
          <div className="relative">
          <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-white mb-3">¿Ya sabes tu medida?</h2>
          <p className="text-slate-300 mb-8">Búscala y apártala en menos de 2 minutos.</p>
          <div className="flex justify-center"><SearchBar /></div>
          </div>
        </div>
      </section>

      {/* VISÍTANOS */}
      <section className="max-w-7xl mx-auto px-4 mt-16">
        <h2 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight mb-6 uppercase italic flex items-center gap-3"><span className="w-1.5 h-8 bg-brand-red -skew-x-12 rounded-sm" aria-hidden="true" />Visítanos</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-card shadow-soft p-6 sm:p-7 space-y-4">
            <p className="font-heading font-bold text-xl flex items-center gap-2"><Store className="w-5 h-5 text-brand-red" /> Tienda</p>
            <p className="flex gap-2 text-slate-600"><MapPin className="w-4 h-4 mt-1 shrink-0" />Huehuetán 286 esq. Tekal, Héroes de Padierna, CP 14200</p>
            <p className="flex gap-2 text-slate-600"><Clock className="w-4 h-4 mt-1 shrink-0" />Lun–Sáb 9:00 a 18:00 · Domingo cerrado</p>
            <a href="https://maps.app.goo.gl/Spvq6o1iNMJQrKLH6" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-brand-ink hover:bg-black text-white font-bold px-5 py-3 rounded-full transition-colors">
              Cómo llegar <ArrowRight className="w-4 h-4" />
            </a>
          </div>
          <div className="bg-white rounded-card shadow-soft p-6 sm:p-7 space-y-4">
            <p className="font-heading font-bold text-xl flex items-center gap-2"><Wrench className="w-5 h-5 text-brand-red" /> Taller mecánico</p>
            <p className="flex gap-2 text-slate-600"><MapPin className="w-4 h-4 mt-1 shrink-0" />Tekal 85, Tlalpan · sin cita</p>
            <ul className="grid grid-cols-2 gap-2 text-sm text-slate-600">
              <li>Alineación 4 planos</li><li>Balanceo</li><li>Rótulas y bieletas</li><li>Amortiguadores</li>
            </ul>
          </div>
        </div>
      </section>

      {/* WHATSAPP */}
      <section className="max-w-7xl mx-auto px-4 mt-16">
        <div className="bg-white rounded-card shadow-soft p-8 sm:p-12 text-center">
          <h2 className="font-heading text-2xl sm:text-3xl font-extrabold mb-3">¿Prefieres que te ayudemos?</h2>
          <p className="text-slate-500 mb-8 max-w-md mx-auto">Escríbenos por WhatsApp y te decimos qué llanta le queda a tu auto.</p>
          <a
            href="https://wa.me/5215512899120"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-3 bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold px-8 py-4 rounded-full transition-colors text-lg"
          >
            <WaIcon className="w-6 h-6" /> Escríbenos por WhatsApp
          </a>
        </div>
      </section>
    </main>
  );
}
