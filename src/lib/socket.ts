import { io, type Socket } from 'socket.io-client'

let socket: Socket | null = null

export function getSocket(userId?: string): Socket {
  if (typeof window === 'undefined') {
    // SSR guard — socket.io cannot run server-side
    return null as unknown as Socket
  }

  if (!socket) {
    const rawUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'
    const url = rawUrl.startsWith('http') ? rawUrl : `https://${rawUrl}`

    socket = io(url, {
      auth: { userId },
      autoConnect: false,
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 10000,
    })
  }
  return socket
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect()
    socket = null
  }
}
