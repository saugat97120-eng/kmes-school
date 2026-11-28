export default function CardSkeleton({ count = 3, type = "card" }) {
  const items = Array.from({ length: count }, (_, i) => i);

  if (type === "notice") {
    return (
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((i) => (
          <div
            key={i}
            className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="h-5 w-20 animate-pulse rounded-full bg-slate-200" />
                <div className="h-4 w-16 animate-pulse rounded bg-slate-200" />
              </div>
              <div className="mt-4 h-6 w-3/4 animate-pulse rounded bg-slate-200" />
              <div className="mt-3 space-y-2">
                <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
                <div className="h-4 w-5/6 animate-pulse rounded bg-slate-100" />
              </div>
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
              <div className="h-4 w-24 animate-pulse rounded bg-slate-200" />
              <div className="h-4 w-12 animate-pulse rounded bg-slate-200" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (type === "table") {
    return (
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs">
        <div className="h-11 bg-slate-50 border-b border-slate-200 animate-pulse" />
        <div className="divide-y divide-slate-100">
          {items.map((i) => (
            <div key={i} className="flex items-center justify-between p-4 animate-pulse">
              <div className="h-5 w-1/3 bg-slate-200 rounded" />
              <div className="h-5 w-20 bg-slate-100 rounded" />
              <div className="h-5 w-24 bg-slate-100 rounded" />
              <div className="h-8 w-16 bg-slate-200 rounded" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((i) => (
        <div
          key={i}
          className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-xs"
        >
          <div className="h-48 w-full animate-pulse bg-slate-200" />
          <div className="p-6">
            <div className="h-4 w-20 animate-pulse rounded bg-slate-200" />
            <div className="mt-3 h-5 w-4/5 animate-pulse rounded bg-slate-200" />
            <div className="mt-3 space-y-2">
              <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
              <div className="h-4 w-2/3 animate-pulse rounded bg-slate-100" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
