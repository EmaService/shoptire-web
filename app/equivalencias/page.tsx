import type { Metadata } from 'next';
import CalculadoraEquivalencias from './CalculadoraEquivalencias';

export const metadata: Metadata = {
  title: 'Equivalencias de llantas — ShopTire Ajusco',
  description: 'Compara medidas de llantas, revisa diferencias de diámetro y velocímetro, y encuentra equivalentes disponibles en ShopTire.',
};

export default function EquivalenciasPage() {
  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-widest text-brand-red mb-2">Herramienta</p>
        <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-brand-ink">
          Equivalencias de llantas
        </h1>
        <p className="text-slate-600 mt-2 max-w-2xl">
          Compara una medida original con una alternativa y revisa si le queda a tu coche. También puedes ver qué medidas equivalentes tenemos disponibles.
        </p>
      </div>
      <CalculadoraEquivalencias />
    </main>
  );
}
