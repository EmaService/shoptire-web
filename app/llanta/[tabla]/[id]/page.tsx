import { notFound } from 'next/navigation';
import { ArrowLeft, Clock, Store, Truck, AlertCircle, CheckCircle2 } from 'lucide-react';
import ComprarForm from '@/components/ComprarForm';
import WaIcon from '@/components/WaIcon';
import { entregaPorLetra, TONO_CLASES } from '@/lib/entrega';

interface LlantaDetalle {
  tabla_origen: string;
  id: number;
  marca?: string;
  marca_col?: string;
  modelo: string;
  medida: string;
  precio: number;
  stock: number;
  disponibilidad: string;
}

async function fetchLlanta(tabla: string, id: string): Promise<LlantaDetalle | null> {
  const BACKEND = process.env.BACKEND_URL || 'http://3.236.101.20:3000';
  try {
    const res = await fetch(`${BACKEND}/web/llanta/${tabla}/${id}`, { cache: 'no-store' });
    const data = await res.json();
    return data.ok ? data.llanta : null;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: { tabla: string; id: string } }) {
  const llanta = await fetchLlanta(params.tabla, params.id);
  if (!llanta) return { title: 'Llanta no encontrada — ShopTire' };
  const marca = llanta.marca || llanta.marca_col || llanta.modelo.split(' ')[0];
  return {
    title: `${marca} ${llanta.medida} — ShopTire Ajusco`,
    description: `${llanta.modelo} ${llanta.medida}. Disponible en ShopTire Ajusco CDMX.`,
  };
}

export default async function LlantaDetallePage({ params }: { params: { tabla: string; id: string } }) {
  const llanta = await fetchLlanta(params.tabla, params.id);
  if (!llanta) notFound();

  const marca = llanta.marca || llanta.marca_col || llanta.modelo.split(' ')[0];
  const ent = entregaPorLetra(llanta.tabla_origen);
  const precioFmt = llanta.precio.toLocaleString('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 });
  const stockBajo = llanta.stock > 0 && llanta.stock <= 3;
  const cfg = TONO_CLASES[ent.tono];
  const Icon = ent.dias === 0 ? Store : ent.dias <= 2 ? Clock : Truck;

  return (
    <main>
      {/* Struct data — Google Product */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Product',
            name: `${marca} ${llanta.modelo} ${llanta.medida}`,
            description: `Llanta ${llanta.medida} ${llanta.modelo}. Disponible en ShopTire Ajusco, CDMX.`,
            brand: { '@type': 'Brand', name: marca },
            offers: {
              '@type': 'Offer',
              priceCurrency: 'MXN',
              price: llanta.precio,
              availability: 'https://schema.org/InStock',
              seller: { '@type': 'LocalBusiness', name: 'ShopTire Ajusco' },
            },
          }),
        }}
      />

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Back */}
        <a
          href="javascript:history.back()"
          className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-brand-ink mb-6 transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          Volver al catálogo
        </a>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* ── COLUMNA IZQUIERDA — info ── */}
          <div className="space-y-5">

            {/* Marca + Modelo */}
            <div>
              <p className="text-xs font-bold text-brand-red uppercase tracking-[0.2em] mb-1">{marca}</p>
              <h1 className="font-heading text-2xl font-extrabold text-brand-ink leading-tight">{llanta.modelo}</h1>
              <p className="text-xs text-slate-400 font-mono mt-1">Cód: {llanta.tabla_origen}-{llanta.id}</p>
            </div>

            {/* Card medida / precio */}
            <div className="bg-white shadow-soft rounded-card p-6 flex items-center justify-between">
              <div>
                <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-1.5">Medida</p>
                <p className="font-heading text-3xl font-extrabold text-brand-ink tracking-tight">{llanta.medida}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-1.5">Precio c/u</p>
                <p className="font-heading text-3xl font-extrabold text-brand-red">{precioFmt}</p>
              </div>
            </div>

            {/* Badge disponibilidad */}
            <div className="flex flex-wrap gap-2 items-center">
              <span className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-sm font-semibold ${cfg.chip}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                <Icon className="w-3.5 h-3.5" />
                {ent.label}
              </span>
              {stockBajo && (
                <span className="inline-flex items-center gap-1 text-xs text-amber-800 bg-amber-50 ring-1 ring-amber-200 px-2.5 py-1 rounded-full">
                  <AlertCircle className="w-3.5 h-3.5" />
                  Últimas {llanta.stock} disponibles
                </span>
              )}
            </div>

            {/* Por qué comprar aquí */}
            <div className="bg-white shadow-soft rounded-card p-5 space-y-3">
              <p className="text-sm font-bold text-brand-ink">¿Por qué comprar aquí?</p>
              <ul className="space-y-2">
                {[
                  'Precio directo de llantera, sin intermediarios',
                  'Montaje, balanceo y nitrógeno gratis en Ajusco',
                  'Soporte por WhatsApp antes y después de tu compra',
                ].map(item => (
                  <li key={item} className="flex items-start gap-2 text-sm text-slate-600">
                    <CheckCircle2 className="w-4 h-4 text-brand-red shrink-0 mt-0.5" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* WhatsApp alternativo */}
            <a
              href={`https://wa.me/5215512899120?text=${encodeURIComponent(`Hola, me interesa la llanta ${llanta.modelo} ${llanta.medida}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full bg-[#25D366] hover:bg-[#1ebe5d] text-white py-3.5 rounded-full font-semibold text-sm transition-colors"
            >
              <WaIcon className="w-5 h-5" />
              Preguntar por WhatsApp
            </a>
          </div>

          {/* ── COLUMNA DERECHA — formulario ── */}
          <div className="bg-white shadow-soft rounded-card p-6 h-fit">
            <h2 className="font-heading text-lg font-bold text-brand-ink mb-5">Apartar llanta</h2>
            <ComprarForm llanta={{ ...llanta, marca_col: marca }} />
          </div>

        </div>
      </div>
    </main>
  );
}
