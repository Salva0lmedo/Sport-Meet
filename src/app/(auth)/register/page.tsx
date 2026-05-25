'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function RegisterPage() {
  const [loading, setLoading] = useState(false)

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-green-50 to-emerald-50">
      <div className="w-full max-w-sm space-y-6 rounded-2xl border bg-white p-8 shadow-lg">
        <div className="text-center">
          <span className="text-4xl">🏅</span>
          <h1 className="mt-2 text-2xl font-bold">Crear cuenta</h1>
          <p className="text-sm text-muted-foreground">Únete a la comunidad deportiva</p>
        </div>

        <Button
          className="w-full"
          onClick={() => { setLoading(true); signIn('google', { callbackUrl: '/explore' }) }}
          disabled={loading}
        >
          <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
            <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
          </svg>
          {loading ? 'Redirigiendo...' : 'Registrarse con Google'}
        </Button>

        <p className="text-center text-sm text-muted-foreground">
          ¿Ya tienes cuenta?{' '}
          <Link href="/login" className="font-medium text-green-600 hover:underline">
            Inicia sesión
          </Link>
        </p>
      </div>
    </div>
  )
}
