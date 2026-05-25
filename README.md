# 🏅 SportMeet

> Red social deportiva local. Crea y únete a quedadas deportivas por ubicación y deporte, con chat en tiempo real.

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue?style=flat-square&logo=typescript)
![Prisma](https://img.shields.io/badge/Prisma-5-2D3748?style=flat-square&logo=prisma)
![Socket.io](https://img.shields.io/badge/Socket.io-4-010101?style=flat-square&logo=socket.io)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-38B2AC?style=flat-square&logo=tailwind-css)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Railway-336791?style=flat-square&logo=postgresql)

---

## ✨ Funcionalidades

- **Mapa interactivo** — Explora quedadas cerca de ti filtradas por deporte y distancia (Mapbox GL JS)
- **Chat en tiempo real** — Coordinación instantánea entre participantes via Socket.io
- **Autenticación** — Email o Google OAuth (NextAuth v5)
- **Crear quedadas** — Deporte, nivel (casual/intermedio/competitivo), ubicación en mapa, máx. jugadores
- **Unirse/salir** — Con notificaciones en tiempo real al organizador
- **Perfiles** — Deportes favoritos, historial, valoraciones entre usuarios
- **Notificaciones** — Badge en tiempo real via Socket.io

## 🛠 Stack

| Capa | Tecnología |
|------|-----------|
| Frontend | Next.js 16 (App Router) + TypeScript |
| Estilos | Tailwind CSS + shadcn/ui |
| Base de datos | PostgreSQL + Prisma ORM |
| Tiempo real | Socket.io (custom Express server) |
| Mapas | Mapbox GL JS |
| Auth | NextAuth v5 (Auth.js) |
| Deploy | Vercel (app) + Railway (PostgreSQL) |

## 🚀 Instalación local

### 1. Clona e instala dependencias

```bash
git clone https://github.com/tu-usuario/sportmeet.git
cd sportmeet
npm install
```

### 2. Configura variables de entorno

```bash
cp .env.example .env.local
```

Edita `.env.local`:

```env
# Database — Railway PostgreSQL
DATABASE_URL="postgresql://user:pass@host:port/db"

# NextAuth
AUTH_SECRET="openssl rand -base64 32"
NEXTAUTH_URL="http://localhost:3000"

# Google OAuth — console.cloud.google.com
AUTH_GOOGLE_ID="tu-google-client-id"
AUTH_GOOGLE_SECRET="tu-google-client-secret"

# Mapbox — account.mapbox.com
NEXT_PUBLIC_MAPBOX_TOKEN="pk.eyJ1..."

# App
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### 3. Configura la base de datos

```bash
npm run db:push    # Crea las tablas en PostgreSQL
npm run db:seed    # Datos de prueba (Madrid)
```

### 4. Arranca

```bash
npm run dev        # http://localhost:3000
```

## 🗂 Estructura del proyecto

```
src/
├── app/
│   ├── (auth)/           # Login, register
│   ├── (dashboard)/      # Explore, events, profile
│   └── api/              # REST endpoints
├── components/
│   ├── map/              # EventMap, LocationPicker
│   ├── events/           # EventCard, CreateEventForm, JoinButton
│   ├── chat/             # ChatWindow, MessageBubble
│   ├── profile/          # ProfileCard, EventHistory
│   └── ui/               # shadcn/ui components
├── hooks/                # useSocket, useGeolocation, useNotifications
├── lib/                  # prisma, auth, validations, utils
└── types/                # TypeScript types

prisma/
└── schema.prisma         # Modelos: User, Event, Participation, Message, Rating, Notification

server.js                 # Custom Express + Socket.io server
```

## 🗺 API Endpoints

```
GET    /api/events              Listar (filtros: sport, lat, lng, radius, date)
POST   /api/events              Crear quedada
GET    /api/events/:id          Detalle + participantes
PUT    /api/events/:id          Editar (solo creador)
DELETE /api/events/:id          Cancelar (solo creador)
POST   /api/events/:id/join     Unirse
DELETE /api/events/:id/join     Salir
GET    /api/events/:id/messages Historial chat (cursor-based)
GET    /api/users/:id           Perfil + stats
PUT    /api/users/:id           Actualizar perfil
GET    /api/notifications       Listar notificaciones
PUT    /api/notifications/read  Marcar todas leídas
```

## ⚡ Socket.io Events

| Evento (client → server) | Descripción |
|--------------------------|-------------|
| `join-event` | Entra a sala del evento |
| `leave-event` | Sale de sala |
| `send-message` | Envía mensaje (se persiste en DB) |
| `join-notifications` | Suscribe a notificaciones personales |

| Evento (server → client) | Descripción |
|--------------------------|-------------|
| `new-message` | Mensaje nuevo con sender info |
| `participant-joined` | Alguien se unió al evento |
| `participant-left` | Alguien salió del evento |
| `event-cancelled` | Evento cancelado |
| `new-notification` | Notificación personal |

## 🚢 Deploy

### Vercel

```bash
vercel --prod
```

Añade todas las variables de `.env.example` en Vercel Dashboard → Settings → Environment Variables.

### Railway (PostgreSQL)

1. railway.app → New Project → PostgreSQL
2. Copia `DATABASE_URL` al panel de Vercel
3. Ejecuta `npm run db:push` apuntando a Railway

## 📱 Deportes soportados

⚽ Fútbol · 🏀 Baloncesto · 🎾 Tenis · 🏸 Pádel · 🏐 Voleibol · 🏃 Running · 🚴 Ciclismo · 🏊 Natación · 🏸 Bádminton · 🏅 Otro

## 📄 Licencia

MIT
