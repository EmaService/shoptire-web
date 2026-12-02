export default function Loading() {
  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <div className="h-10 w-48 bg-slate-200 rounded-full animate-pulse mb-5" />
      <div className="h-14 bg-white rounded-full animate-pulse mb-8 max-w-xl" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 9 }).map((_, i) => (
          <div key={i} className="bg-white rounded-[28px] h-48 animate-pulse" />
        ))}
      </div>
    </main>
  );
}
