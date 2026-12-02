'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';

interface Props {
  defaultValue?: string;
  autoFocus?: boolean;
  variant?: 'dark' | 'light';
}

export default function SearchBar({ defaultValue = '', autoFocus = false }: Props) {
  const [value, setValue] = useState(defaultValue);
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = value.trim();
    if (!q) return;
    router.push(`/catalogo?medida=${encodeURIComponent(q)}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      className="flex items-center gap-2 w-full max-w-xl bg-white rounded-full p-1.5 shadow-soft ring-1 ring-slate-200 focus-within:ring-2 focus-within:ring-brand-red"
    >
      <label htmlFor="buscar-medida" className="sr-only">Medida de tu llanta</label>
      <input
        id="buscar-medida"
        type="text"
        value={value}
        onChange={e => setValue(e.target.value)}
        autoFocus={autoFocus}
        placeholder="Ej: 205/60 R16"
        className="flex-1 min-w-0 bg-transparent px-4 py-2.5 text-base font-mono text-brand-ink placeholder:text-slate-400 focus:outline-none"
      />
      <button type="submit" className="bg-brand-red hover:bg-brand-redDark text-white px-5 py-3 rounded-full font-bold flex items-center gap-2 transition-colors">
        <Search className="w-5 h-5" />
        <span className="hidden sm:inline">Buscar</span>
      </button>
    </form>
  );
}
