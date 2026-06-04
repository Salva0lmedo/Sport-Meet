'use client'

import Link from 'next/link'
import Image from 'next/image'
import { signOut } from 'next-auth/react'
import type { User } from 'next-auth'
import { NotificationBell } from './NotificationBell'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { MapPin, Plus, User as UserIcon } from 'lucide-react'

interface NavbarProps {
  user?: User
}

export function Navbar({ user }: NavbarProps) {
  return (
    <header className="sticky top-0 z-50 border-b bg-card/80 backdrop-blur-sm">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/explore" className="flex items-center gap-2 font-bold text-primary">
            <span className="text-xl">🏅</span>
            <span className="hidden sm:block">SportMeet</span>
          </Link>
          <nav className="hidden items-center gap-4 md:flex">
            <Link
              href="/explore"
              className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <MapPin className="h-4 w-4" />
              Explorar
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <Button size="sm" asChild>
            <Link href="/events/create">
              <Plus className="mr-1.5 h-4 w-4" />
              <span className="hidden sm:inline">Crear quedada</span>
              <span className="sm:hidden">Crear</span>
            </Link>
          </Button>

          <NotificationBell />

          {user && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className="flex items-center gap-2 rounded-full ring-2 ring-transparent transition hover:ring-primary"
                  aria-label="Menú de usuario"
                >
                  {user.image ? (
                    <Image
                      src={user.image}
                      alt={user.name ?? 'Avatar'}
                      width={32}
                      height={32}
                      className="rounded-full"
                    />
                  ) : (
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/20 text-sm font-semibold text-primary">
                      {user.name?.[0] ?? <UserIcon className="h-4 w-4" />}
                    </div>
                  )}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <div className="px-2 py-1.5 text-sm font-medium">{user.name}</div>
                <div className="max-w-[172px] truncate px-2 pb-1.5 text-xs text-muted-foreground">
                  {user.email}
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/profile">Mi perfil</Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="text-destructive"
                  onClick={() => signOut({ callbackUrl: '/' })}
                >
                  Cerrar sesión
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </header>
  )
}
