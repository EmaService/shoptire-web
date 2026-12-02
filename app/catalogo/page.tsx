import { SearchX, Ruler } from 'lucide-react';
import SearchBar from '@/components/SearchBar';
import LlantaCard from '@/components/LlantaCard';
import WaIcon from '@/components/WaIcon';
import { GRUPOS, TONO_CLASES } from '@/lib/entrega';

interface Llanta {
  tabla_origen: string;
  id: number;
  marca_col: string;
  modelo: string;
  medida: string;
  precio: string;
  stock: number;
  disponibilidad: string;
  entrega_dias: number;
}

interface PageProps {
  searchParams: { medida?: string; page?: string };
}

async function fetchLlantas(medida: string, page: string) {
  const BACKEND = process.env.BACKEND_URL || 'http://3.236.101.20:3000';
  const url = `${BACKEND}/web/catalog?medida=${encodeURIComponent(medida)}&page=${page}&limit=60`;
  try {
    const res = await fetch(url, { cache: 'no-store' });
    return res.json();
  } catch {
    return { ok: false, items: [], total: 0 };
  }
}

export async function generateMetadata({ searchParams }: PageProps) {
  const medida = searchParams.medida || '';
  return { title: medida ? `Llantas ${medida} — ShopTire Ajusco` : 'Catálogo — ShopTire Ajusco' };
}

export default async function CatalogoPage({ searchParams }: PageProps) {
  const medida = searchParams.medida || '';
  const page = searchParams.page || '1';

  const data = medida ? await fetchLlantas(medida, page) : null;
  const llantas: Llanta[] = data?.items || [];

  const grupos = [0, 1, 2, 3, 4]
    .map(d => ({ e: GRUPOS[d], items: llantas.filter(l => (l.entrega_dias ?? 3) === d) }))
    .filter(g => g.items.length > 0);

  return (
    <main className="min-h-[60vh]">
      <div className="max-w-6xl mx-auto px-4 pt-8 pb-4">
        <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight mb-5">
          {medida ? <>Llantas <span className="text-brand-red">{medida}</span></> : 'Catálogo'}
        </h1>
        <SearchBar defaultValue={medida} />
        {data && data.total > 0 && (
          <p className="text-sm text-slate-500 mt-3"><span className="font-bold text-brand-ink">{data.total}</span> llantas encontradas</p>
        )}
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6">
        {!medida && (
          <div className="bg-white rounded-card shadow-soft text-center py-16 px-6">
            <Ruler className="w-12 h-12 mx-auto text-brand-red mb-4" />
            <p className="text-xl font-heading font-bold mb-2">Escribe tu medida</p>
            <p className="text-slate-500 text-sm">La encuentras en el costado de tu llanta. Ejemplo: 205/60 R16</p>
          </div>
        )}

        {medida && llantas.length === 0 && (
          <div className="bg-white rounded-card shadow-soft text-center py-16 px-6">
            <SearchX className="w-12 h-12 mx-auto text-slate-400 mb-4" />
            <p className="text-xl font-heading font-bold mb-2">No encontramos {medida}</p>
            <p className="text-slate-500 text-sm mb-8">Revisa la medida o escríbenos y te la conseguimos.</p>
            <a
              href={`https://wa.me/5215512899120?text=${encodeURIComponent(`Hola, busco llantas ${medida}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold px-6 py-3.5 rounded-full transition-colors"
            >
              <WaIcon className="w-5 h-5" /> Preguntar por WhatsApp
            </a>
          </div>
        )}

        {grupos.map(({ e, items }) => (
          <section key={e.dias} className="mb-12">
            <div className="flex items-center gap-3 mb-5">
              <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${TONO_CLASES[e.tono].dot}`} />
              <h2 className="font-heading font-bold text-lg">{e.label}</h2>
              <span className="text-xs text-slate-400 font-mono">({items.length})</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {items.map(llanta => (
                <LlantaCard key={`${llanta.tabla_origen}-${llanta.id}`} llanta={llanta} />
              ))}
            </div>
          </section>
        ))}

        {data && data.pages > 1 && (
          <nav className="flex flex-wrap justify-center gap-2 mt-8" aria-label="Páginas">
            {Array.from({ length: Math.min(data.pages, 10) }, (_, i) => i + 1).map(p => (
              <a
                key={p}
                href={`/catalogo?medida=${encodeURIComponent(medida)}&page=${p}`}
                aria-current={String(p) === page ? 'page' : undefined}
                className={`w-11 h-11 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
                  String(p) === page ? 'bg-brand-ink text-white' : 'bg-white shadow-soft text-slate-600 hover:text-brand-ink'
                }`}
              >
                {p}
              </a>
            ))}
          </nav>
        )}
      </div>
    </main>
  );
}
