import type { Server } from 'socket.io'

/** Returns the global Socket.IO server instance. Undefined before server.js initializes. */
export function getIO(): Server | undefined {
  return (global as Record<string, unknown>).io as Server | undefined
}
