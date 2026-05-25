import { Suspense } from 'react'
import { EventMap } from '@/components/map/EventMap'
import { EventFilters } from '@/components/events/EventFilters'
import { EventList } from '@/components/events/EventList'
import { Skeleton } from '@/components/ui/skeleton'

export default function ExplorePage({
  searchParams,
}: {
  searchParams: { sport?: string; lat?: string; lng?: string; radius?: string }
}) {
  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Explorar quedadas</h1>
        <EventFilters />
      </div>

      <div className="grid flex-1 grid-cols-1 gap-4 overflow-hidden lg:grid-cols-2">
        {/* Map */}
        <div className="relative overflow-hidden rounded-2xl border bg-white shadow-sm">
          <Suspense fallback={<Skeleton className="h-full w-full" />}>
            <EventMap searchParams={searchParams} />
          </Suspense>
        </div>

        {/* List */}
        <div className="overflow-y-auto">
          <Suspense fallback={<EventListSkeleton />}>
            <EventList searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </div>
  )
}

function EventListSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <Skeleton key={i} className="h-40 w-full rounded-2xl" />
      ))}
    </div>
  )
}
