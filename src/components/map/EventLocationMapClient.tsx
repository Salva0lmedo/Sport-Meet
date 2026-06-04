'use client'

import dynamic from 'next/dynamic'
import { Skeleton } from '@/components/ui/skeleton'

const EventLocationMap = dynamic(
  () => import('./EventLocationMap').then((m) => m.EventLocationMap),
  { ssr: false, loading: () => <Skeleton className="h-52 w-full rounded-xl" /> }
)

export { EventLocationMap }
