export function SkeletonCard() {
  return (
    <div className="card p-5" aria-hidden>
      <div className="flex gap-4">
        <div className="skeleton w-14 h-14 rounded-2xl shrink-0" />
        <div className="flex-1 space-y-2.5 pt-1">
          <div className="skeleton h-4 w-2/3" />
          <div className="skeleton h-3 w-1/2" />
          <div className="skeleton h-3 w-1/3" />
        </div>
      </div>
      <div className="skeleton h-3 w-full mt-4" />
      <div className="skeleton h-3 w-5/6 mt-2" />
    </div>
  );
}

export function SkeletonTile() {
  return (
    <div className="stat-tile" aria-hidden>
      <div className="skeleton h-7 w-12" />
      <div className="skeleton h-3 w-20 mt-2" />
    </div>
  );
}

export function SkeletonRow() {
  return (
    <div className="card p-4 mb-3 flex gap-3 items-center" aria-hidden>
      <div className="skeleton w-11 h-11 rounded-xl shrink-0" />
      <div className="flex-1 space-y-2">
        <div className="skeleton h-4 w-1/2" />
        <div className="skeleton h-3 w-2/3" />
      </div>
      <div className="skeleton h-6 w-16 rounded-full" />
    </div>
  );
}
