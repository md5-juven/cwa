import { Skeleton } from '@/components/ui/skeleton'

function PageHeaderSkeleton({ titleWidth = 'w-40', subtitleWidth = 'w-64' }: {
  titleWidth?: string
  subtitleWidth?: string
}) {
  return (
    <div className="mb-5 flex flex-col gap-2">
      <Skeleton className={`h-7 max-w-full bg-muted ${titleWidth}`} />
      <Skeleton className={`h-4 max-w-full bg-muted ${subtitleWidth}`} />
    </div>
  )
}

function FieldSkeleton({ withHint = true }: { withHint?: boolean }) {
  return (
    <div className="flex flex-col gap-2">
      <Skeleton className="h-3.5 w-24 bg-muted" />
      <Skeleton className="h-12 w-full rounded-lg bg-muted" />
      {withHint ? <Skeleton className="h-3 w-16 bg-muted" /> : null}
    </div>
  )
}

/** Home / dashboard lazy-load placeholder */
export function HomeFallback() {
  return (
    <div className="page-shell flex flex-col gap-4" aria-busy="true" aria-label="Loading dashboard">
      <PageHeaderSkeleton titleWidth="w-36" subtitleWidth="w-56" />
      <div className="flex gap-2">
        <Skeleton className="size-12 shrink-0 rounded-lg bg-muted" />
        <Skeleton className="h-12 flex-1 rounded-lg bg-muted" />
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Skeleton className="h-[108px] rounded-xl bg-muted" />
        <Skeleton className="h-[108px] rounded-xl bg-muted" />
        <Skeleton className="h-[108px] rounded-xl bg-muted" />
      </div>
      <div className="rounded-xl border bg-card p-4 sm:p-6">
        <Skeleton className="mb-2 h-4 w-28 bg-muted" />
        <Skeleton className="mb-4 h-3 w-48 max-w-full bg-muted" />
        <div className="mx-auto flex h-[220px] w-full max-w-[260px] flex-col items-center justify-center gap-3">
          <Skeleton className="size-[148px] rounded-full bg-muted" />
          <div className="flex gap-4">
            <Skeleton className="h-2.5 w-16 bg-muted" />
            <Skeleton className="h-2.5 w-20 bg-muted" />
          </div>
        </div>
      </div>
      <div className="rounded-xl border bg-card p-4 sm:p-6">
        <Skeleton className="mb-2 h-4 w-36 bg-muted" />
        <Skeleton className="mb-4 h-3 w-52 max-w-full bg-muted" />
        <div className="flex h-[240px] items-end gap-2">
          <Skeleton className="h-[40%] flex-1 rounded-t-md bg-muted" />
          <Skeleton className="h-[70%] flex-1 rounded-t-md bg-muted" />
          <Skeleton className="h-[55%] flex-1 rounded-t-md bg-muted" />
          <Skeleton className="h-[85%] flex-1 rounded-t-md bg-muted" />
          <Skeleton className="h-[45%] flex-1 rounded-t-md bg-muted" />
          <Skeleton className="h-[60%] flex-1 rounded-t-md bg-muted" />
        </div>
      </div>
    </div>
  )
}

/** Form lazy-load placeholder for the personal step layout */
export function FormFallback() {
  return (
    <div className="page-shell flex flex-col gap-4" aria-busy="true" aria-label="Loading form">
      <PageHeaderSkeleton titleWidth="w-36" subtitleWidth="w-72" />

      {/* Step switch */}
      <div className="grid grid-cols-2 gap-2 rounded-xl border bg-muted/40 p-1.5">
        <Skeleton className="h-14 rounded-lg bg-muted" />
        <Skeleton className="h-14 rounded-lg bg-muted" />
      </div>

      {/* Fields matching personal step */}
      <div className="flex flex-col gap-5">
        <FieldSkeleton />
        <FieldSkeleton />
        <FieldSkeleton />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-3.5 w-20 bg-muted" />
          <Skeleton className="h-12 w-full rounded-lg bg-muted" />
          <Skeleton className="h-3 w-16 bg-muted" />
        </div>
      </div>

      <Skeleton className="mt-1 h-14 w-full rounded-lg bg-muted" />
    </div>
  )
}
