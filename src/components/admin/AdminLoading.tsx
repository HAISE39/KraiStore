export function AdminLoading({ label = "Memuat data..." }: { label?: string }) {
  return (
    <div className="space-y-5" role="status" aria-live="polite">
      <div className="space-y-2.5">
        <div className="h-3 w-24 animate-pulse rounded-full bg-brand/25" />
        <div className="h-8 w-64 max-w-full animate-pulse rounded-2xl bg-white/[0.06]" />
        <div className="h-4 w-96 max-w-full animate-pulse rounded-full bg-white/[0.04]" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-[132px] animate-pulse rounded-2xl border border-white/[0.06] bg-white/[0.03]"
          />
        ))}
      </div>
      <div className="h-[320px] animate-pulse rounded-3xl border border-white/[0.06] bg-white/[0.025]" />
      <span className="sr-only">{label}</span>
    </div>
  );
}
