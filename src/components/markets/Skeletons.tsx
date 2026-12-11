/** Shimmering placeholders while market data loads (static with reduced motion). */

export function SkeletonBlock({ className = '' }: { className?: string }) {
  return <span aria-hidden="true" className={`skeleton block ${className}`} />;
}

export function SkeletonStatCard() {
  return (
    <div aria-hidden="true" className="rounded-3xl border border-line bg-white p-6">
      <SkeletonBlock className="h-5 w-32" />
      <SkeletonBlock className="mt-4 h-9 w-40" />
      <SkeletonBlock className="mt-3 h-5 w-24" />
    </div>
  );
}

export function SkeletonListRows({ rows = 5 }: { rows?: number }) {
  return (
    <ul aria-hidden="true" className="grid gap-4">
      {Array.from({ length: rows }, (_, i) => (
        <li key={i} className="flex items-center gap-3">
          <SkeletonBlock className="h-9 w-9 rounded-full" />
          <SkeletonBlock className="h-5 flex-1" />
          <SkeletonBlock className="h-5 w-16" />
        </li>
      ))}
    </ul>
  );
}

/** One placeholder row per column of the market table. */
export function SkeletonTableRows({ rows = 10, columns }: { rows?: number; columns: number }) {
  return (
    <>
      {Array.from({ length: rows }, (_, r) => (
        <tr key={r} aria-hidden="true" className="border-b border-line">
          {Array.from({ length: columns }, (_, c) => (
            <td key={c} className="px-3 py-5">
              <SkeletonBlock className={c === 2 ? 'h-5 w-40' : 'h-5 w-full min-w-10'} />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

export function SkeletonCoinCards({ count = 6 }: { count?: number }) {
  return (
    <ul aria-hidden="true" className="grid gap-3">
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="flex items-center gap-3 rounded-3xl border border-line p-4">
          <SkeletonBlock className="h-10 w-10 rounded-full" />
          <div className="flex-1">
            <SkeletonBlock className="h-5 w-28" />
            <SkeletonBlock className="mt-2 h-4 w-16" />
          </div>
          <SkeletonBlock className="h-8 w-20" />
        </li>
      ))}
    </ul>
  );
}
