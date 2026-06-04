import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-gradient-to-br from-green-50 to-emerald-50">
      <div className="text-center">
        <p className="select-none text-8xl font-extrabold text-green-200">404</p>
        <h1 className="mt-2 text-2xl font-bold text-gray-900">Página no encontrada</h1>
        <p className="mt-2 text-muted-foreground">Esta quedada no existe o fue eliminada.</p>
      </div>
      <div className="flex gap-3">
        <Button asChild>
          <Link href="/explore">Ver quedadas</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/">Inicio</Link>
        </Button>
      </div>
    </div>
  )
}
