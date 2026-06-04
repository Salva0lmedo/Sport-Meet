import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

const sports = [
  { emoji: '⚽', label: 'Fútbol', value: 'FOOTBALL' },
  { emoji: '🏀', label: 'Básket', value: 'BASKETBALL' },
  { emoji: '🎾', label: 'Tenis', value: 'TENNIS' },
  { emoji: '🏓', label: 'Pádel', value: 'PADEL' },
  { emoji: '🏃', label: 'Running', value: 'RUNNING' },
  { emoji: '🚴', label: 'Ciclismo', value: 'CYCLING' },
]

export default async function LandingPage() {
  const session = await auth()
  if (session) redirect('/explore')

  return (
    <main className="min-h-screen bg-background">
      {/* Header */}
      <header className="container flex items-center justify-between py-6">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🏅</span>
          <span className="text-xl font-bold text-primary">SportMeet</span>
        </div>
        <div className="flex gap-3">
          <Button variant="ghost" asChild>
            <Link href="/login">Iniciar sesión</Link>
          </Button>
          <Button asChild>
            <Link href="/register">Registrarse</Link>
          </Button>
        </div>
      </header>

      {/* Hero */}
      <section className="container py-24 text-center">
        <div className="mx-auto max-w-3xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border bg-card px-4 py-1.5 text-sm text-muted-foreground">
            <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
            Red deportiva local en tiempo real
          </div>
          <h1 className="mb-6 text-5xl font-extrabold tracking-tight sm:text-6xl">
            Encuentra tu próxima{' '}
            <span className="text-primary">quedada deportiva</span>
          </h1>
          <p className="mb-10 text-xl text-muted-foreground">
            Crea o únete a partidos, rutas y entrenamientos cerca de ti. Chat en tiempo real,
            valoraciones y mapa interactivo.
          </p>
          <div className="flex justify-center gap-4">
            <Button size="lg" asChild>
              <Link href="/explore">Explorar quedadas</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/register">Crear cuenta gratis</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Sports grid */}
      <section className="container py-16">
        <h2 className="mb-8 text-center text-2xl font-bold">Todos los deportes</h2>
        <div className="flex flex-wrap justify-center gap-3">
          {sports.map((s) => (
            <Link
              key={s.value}
              href={`/explore?sport=${s.value}`}
              className="flex items-center gap-2 rounded-full border bg-card px-5 py-2.5 text-sm font-medium transition hover:border-primary/50 hover:bg-card/80"
            >
              <span className="text-xl">{s.emoji}</span>
              {s.label}
            </Link>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="container py-16">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            { icon: '📍', title: 'Por ubicación', desc: 'Filtra quedadas por distancia en mapa interactivo.' },
            { icon: '💬', title: 'Chat en tiempo real', desc: 'Coordina con los participantes directamente en la app.' },
            { icon: '⭐', title: 'Valoraciones', desc: 'Califica compañeros y construye tu reputación deportiva.' },
          ].map((f) => (
            <div key={f.title} className="rounded-2xl border bg-card p-8 shadow-sm">
              <div className="mb-4 text-4xl">{f.icon}</div>
              <h3 className="mb-2 text-lg font-semibold">{f.title}</h3>
              <p className="text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}
