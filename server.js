const { createServer } = require('http')
const { Server } = require('socket.io')
const next = require('next')
const { PrismaClient } = require('@prisma/client')

const dev = process.env.NODE_ENV !== 'production'
const hostname = 'localhost'
const port = parseInt(process.env.PORT || '3000', 10)

const app = next({ dev, hostname, port })
const handle = app.getRequestHandler()
const prisma = new PrismaClient()

app.prepare().then(() => {
  const httpServer = createServer((req, res) => handle(req, res))

  const io = new Server(httpServer, {
    cors: {
      origin: process.env.NEXTAUTH_URL || 'http://localhost:3000',
      credentials: true,
    },
  })

  io.on('connection', (socket) => {
    const userId = socket.handshake.auth.userId

    socket.on('join-event', (eventId) => {
      socket.join(`event:${eventId}`)
      socket.to(`event:${eventId}`).emit('user-joined', { userId })
    })

    socket.on('leave-event', (eventId) => {
      socket.leave(`event:${eventId}`)
      socket.to(`event:${eventId}`).emit('user-left', { userId })
    })

    socket.on('send-message', async ({ eventId, content }) => {
      if (!userId || !content?.trim()) return

      try {
        const message = await prisma.message.create({
          data: { content: content.trim(), eventId, senderId: userId },
          include: {
            sender: { select: { id: true, name: true, image: true } },
          },
        })

        io.to(`event:${eventId}`).emit('new-message', message)
      } catch (err) {
        socket.emit('error', { message: 'Failed to send message' })
      }
    })

    socket.on('join-notifications', () => {
      if (userId) socket.join(`user:${userId}`)
    })

    socket.on('disconnect', () => {})
  })

  // Expose io for API routes via global
  global.io = io

  httpServer.listen(port, () => {
    console.log(`> Ready on http://${hostname}:${port}`)
  })
})
