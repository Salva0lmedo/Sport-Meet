const { createServer } = require('http')
const { Server } = require('socket.io')
const next = require('next')
const { PrismaClient } = require('@prisma/client')

const dev = process.env.NODE_ENV !== 'production'
const hostname = 'localhost'
const port = parseInt(process.env.PORT || '3000', 10)

// Validate required env vars at startup
;['DATABASE_URL', 'AUTH_SECRET', 'AUTH_GOOGLE_ID', 'AUTH_GOOGLE_SECRET'].forEach((key) => {
  if (!process.env[key]) {
    console.error(`❌ Missing required environment variable: ${key}`)
    process.exit(1)
  }
})

// Singleton Prisma — shared with Next.js API routes via globalThis
if (!globalThis.__prisma) {
  globalThis.__prisma = new PrismaClient({
    log: dev ? ['error', 'warn'] : ['error'],
  })
}
const prisma = globalThis.__prisma

function parseCookies(cookieHeader) {
  const cookies = {}
  if (!cookieHeader) return cookies
  cookieHeader.split(';').forEach((pair) => {
    const [key, ...val] = pair.trim().split('=')
    if (key) cookies[key.trim()] = decodeURIComponent(val.join('='))
  })
  return cookies
}

const app = next({ dev, hostname, port })
const handle = app.getRequestHandler()

app.prepare().then(() => {
  const httpServer = createServer((req, res) => handle(req, res))

  const io = new Server(httpServer, {
    cors: {
      origin: process.env.NEXTAUTH_URL || 'http://localhost:3000',
      credentials: true,
    },
  })

  // Auth middleware — validate session via DB cookie (server controls userId)
  io.use(async (socket, next) => {
    try {
      const cookies = parseCookies(socket.handshake.headers.cookie)
      const sessionToken =
        cookies['next-auth.session-token'] ||
        cookies['__Secure-next-auth.session-token']

      if (!sessionToken) return next(new Error('Unauthorized'))

      const session = await prisma.session.findUnique({
        where: { sessionToken },
        include: { user: { select: { id: true } } },
      })

      if (!session || session.expires < new Date()) {
        return next(new Error('Unauthorized'))
      }

      socket.data.userId = session.user.id
      next()
    } catch {
      next(new Error('Unauthorized'))
    }
  })

  io.on('connection', (socket) => {
    const userId = socket.data.userId

    socket.on('join-event', (eventId) => {
      socket.join(`event:${eventId}`)
    })

    socket.on('leave-event', (eventId) => {
      socket.leave(`event:${eventId}`)
    })

    socket.on('typing', ({ eventId }) => {
      socket.to(`event:${eventId}`).emit('user-typing', { userId })
    })

    socket.on('stop-typing', ({ eventId }) => {
      socket.to(`event:${eventId}`).emit('user-stop-typing', { userId })
    })

    socket.on('send-message', async ({ eventId, content }) => {
      if (!content?.trim()) return

      const trimmed = content.trim().slice(0, 1000)

      try {
        const message = await prisma.message.create({
          data: { content: trimmed, eventId, senderId: userId },
          include: {
            sender: { select: { id: true, name: true, image: true } },
          },
        })

        io.to(`event:${eventId}`).emit('new-message', message)
        socket.to(`event:${eventId}`).emit('user-stop-typing', { userId })
      } catch {
        socket.emit('error', { message: 'Failed to send message' })
      }
    })

    socket.on('join-notifications', () => {
      socket.join(`user:${userId}`)
    })

    socket.on('disconnect', () => {})
  })

  global.io = io

  httpServer.listen(port, () => {
    console.log(`> Ready on http://${hostname}:${port}`)
  })
})
