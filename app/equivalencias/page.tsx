import type { Metadata } from 'next';
import CalculadoraEquivalencias from './CalculadoraEquivalencias';

export const metadata: Metadata = {
  title: 'Medidas alternativas para tu llanta — ShopTire Ajusco',
  description:
    'Medidas alternativas para tu llanta: escribe tu medida y te mostramos las que le quedan, con su precio y disponibilidad en ShopTire.',
};

interface Props {
  searchParams: { medida?: string; vista?: string };
}

export default function EquivalenciasPage({ searchParams }: Props) {
  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-widest text-brand-red mb-2">Herramienta</p>
        <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-brand-ink">
          Medidas alternativas para tu llanta
        </h1>
        <p className="text-slate-600 mt-2 max-w-2xl">
          Escribe la medida de tu llanta y te mostramos las alternativas que le quedan, con su precio y si la tenemos.
        </p>
      </div>
      <CalculadoraEquivalencias initialMedida={searchParams.medida} initialVista={searchParams.vista} />
    </main>
  );
}
