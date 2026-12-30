// ─── Card de carregamento ─────────────────────────────────────────────────────
// Mesmas medidas do ProductCard, para nada pular de lugar quando os produtos chegam

export default function SkeletonCard() {
  return (
    <div className="rounded-[3px] bg-ink-900/50 border-b-[8px] border-ink-800">
      <div className="relative aspect-[4/3] rounded-t-[3px] shimmer-bg">
        <div className="absolute right-4 -bottom-5 h-10 w-28 rounded-[3px] bg-ink-800 -rotate-3" />
      </div>
      <div className="p-4 pt-8">
        <div className="h-6 w-3/4 rounded shimmer-bg mb-3" />
        <div className="h-4 w-full rounded shimmer-bg mb-2" />
        <div className="h-4 w-2/3 rounded shimmer-bg mb-4" />
        <div className="h-4 w-24 rounded shimmer-bg" />
      </div>
    </div>
  );
}
