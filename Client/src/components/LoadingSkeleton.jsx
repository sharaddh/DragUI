export function Skeleton({ className = "" }) {
  return <span aria-hidden="true" className={`ui-skeleton ${className}`}/>;
}

export function ProjectCardSkeleton() {
  return <div className="ui-card space-y-4 p-5" aria-hidden="true">
    <Skeleton className="size-10"/>
    <Skeleton className="h-4 w-2/3"/>
    <Skeleton className="h-3"/>
    <Skeleton className="h-6 w-1/3"/>
  </div>;
}

export function RowsSkeleton({ count = 3 }) {
  return <div role="status" aria-label="Loading" className="space-y-5 p-5">
    {Array.from({ length:count }, (_, i) => <div key={i} className="flex items-center gap-3">
      <Skeleton className="size-9"/>
      <div className="flex-1 space-y-2"><Skeleton className="h-3 w-2/3"/><Skeleton className="h-3 w-2/5"/></div>
      <Skeleton className="h-5 w-12"/>
    </div>)}
  </div>;
}

export function PageSkeleton({ studio = false }) {
  return <div role="status" aria-label={studio ? "Opening studio" : "Loading workspace"} className="ui-shell flex">
    {!studio && <div className="ui-card hidden w-56 rounded-none lg:block"><RowsSkeleton count={5}/></div>}
    <div className="flex-1 p-5">
      <div className="mb-7 flex justify-between"><Skeleton className="h-7 w-36"/><Skeleton className="h-7 w-20"/></div>
      {studio ? <div className="grid gap-5 lg:grid-cols-[215px_1fr_260px]">
        <div className="ui-card hidden lg:block"><RowsSkeleton count={6}/></div>
        <Skeleton className="h-[75dvh]"/>
        <div className="ui-card hidden lg:block"><RowsSkeleton count={4}/></div>
      </div> : <>
        <Skeleton className="mb-5 h-52"/>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{[1,2,3,4].map(i => <ProjectCardSkeleton key={i}/>)}</div>
      </>}
    </div>
  </div>;
}
