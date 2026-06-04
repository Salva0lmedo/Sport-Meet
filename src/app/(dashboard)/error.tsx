'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-6">
      <div className="text-center">
        <p className="text-5xl">😵</p>
        <h2 className="mt-4 text-xl font-bold">Algo salió mal</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {error.digest ? `Código: ${error.digest}` : 'Error inesperado al cargar la página.'}
        </p>
      </div>
      <div className="flex gap-3">
        <Button onClick={reset}>Reintentar</Button>
        <Button variant="outline" asChild>
          <Link href="/explore">Ir a explorar</Link>
        </Button>
      </div>
    </div>
  )
}
