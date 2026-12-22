import type { Metadata } from 'next';
import CalculadoraMeses from './CalculadoraMeses';

export const metadata: Metadata = {
  title: 'Calculadora de pagos ? ShopTire Ajusco',
  description: 'Calcula pagos con tarjeta a meses para tus llantas. Cotiza y manda por WhatsApp.',
};

interface Props {
  searchParams: { medida?: string; modelo?: string; precio?: string; cantidad?: string };
}

export default function CalculadoraPage({ searchParams }: Props) {
  const precio = searchParams.precio ? parseFloat(searchParams.precio) : undefined;
  const cantidad = searchParams.cantidad ? parseInt(searchParams.cantidad, 10) : undefined;
  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-widest text-brand-red mb-2">Herramienta</p>
        <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-brand-ink">
          Calculadora de pagos
        </h1>
        <p className="text-slate-600 mt-2 max-w-2xl">
          Calcula el total y la mensualidad según la terminal y el plazo. Puedes mandar la cotización por WhatsApp, imprimirla o copiarla.
        </p>
      </div>
      <CalculadoraMeses
        initialMedida={searchParams.medida}
        initialModelo={searchParams.modelo}
        initialPrecio={precio && Number.isFinite(precio) ? precio : undefined}
        initialCantidad={cantidad && Number.isFinite(cantidad) ? cantidad : undefined}
      />
    </main>
  );
}
