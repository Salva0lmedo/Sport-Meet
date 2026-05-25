import { PrismaClient, Sport, Level } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const user1 = await prisma.user.upsert({
    where: { email: 'demo@sportmeet.app' },
    update: {},
    create: {
      email: 'demo@sportmeet.app',
      name: 'Demo User',
      bio: 'Passionate about sports and meeting new people!',
      favoriteSports: [Sport.FOOTBALL, Sport.BASKETBALL, Sport.RUNNING],
    },
  })

  const events = [
    {
      title: 'Fútbol 7 en Retiro',
      description: 'Partido amistoso en los campos de Retiro. Todos los niveles bienvenidos.',
      sport: Sport.FOOTBALL,
      level: Level.CASUAL,
      date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      locationName: 'Parque del Retiro, Madrid',
      latitude: 40.4153,
      longitude: -3.6844,
      maxPlayers: 14,
      creatorId: user1.id,
    },
    {
      title: 'Pádel dobles mixtos',
      description: 'Buscamos pareja para jugar dobles mixtos. Nivel intermedio.',
      sport: Sport.PADEL,
      level: Level.INTERMEDIATE,
      date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      locationName: 'Club Pádel Madrid Norte',
      latitude: 40.4637,
      longitude: -3.6927,
      maxPlayers: 4,
      creatorId: user1.id,
    },
    {
      title: 'Running matutino por el Manzanares',
      description: '10km a ritmo suave por el río. Salida desde Puente de Segovia.',
      sport: Sport.RUNNING,
      level: Level.CASUAL,
      date: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
      locationName: 'Puente de Segovia, Madrid',
      latitude: 40.4067,
      longitude: -3.7194,
      maxPlayers: 20,
      creatorId: user1.id,
    },
  ]

  for (const event of events) {
    await prisma.event.create({ data: event })
  }

  console.log('Seed completed:', { user: user1.email, events: events.length })
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
