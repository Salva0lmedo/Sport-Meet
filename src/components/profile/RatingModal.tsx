'use client'

import { useState } from 'react'
import { Star } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { cn } from '@/lib/utils'

interface RatingModalProps {
  open: boolean
  onClose: () => void
  ratedId: string
  ratedName: string | null
}

const LABELS = ['', 'Muy malo', 'Malo', 'Regular', 'Bueno', 'Excelente']

export function RatingModal({ open, onClose, ratedId, ratedName }: RatingModalProps) {
  const [score, setScore] = useState(0)
  const [hovered, setHovered] = useState(0)
  const [comment, setComment] = useState('')
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const active = hovered || score

  const handleClose = () => {
    setScore(0)
    setHovered(0)
    setComment('')
    onClose()
  }

  const handleSubmit = async () => {
    if (!score) return
    setLoading(true)

    const res = await fetch('/api/ratings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ score, comment: comment.trim() || undefined, ratedId }),
    })

    setLoading(false)

    if (res.ok) {
      toast({ title: '¡Valoración enviada!' })
      handleClose()
    } else {
      const err = await res.json()
      toast({ title: 'Error', description: err.error, variant: 'destructive' })
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) handleClose() }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Valorar a {ratedName ?? 'este usuario'}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="flex justify-center gap-1">
            {[1, 2, 3, 4, 5].map((s) => (
              <button
                key={s}
                onMouseEnter={() => setHovered(s)}
                onMouseLeave={() => setHovered(0)}
                onClick={() => setScore(s)}
                className="rounded p-1 transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500"
                aria-label={`${s} estrella${s !== 1 ? 's' : ''}`}
              >
                <Star
                  className={cn(
                    'h-9 w-9 transition-colors',
                    s <= active ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                  )}
                />
              </button>
            ))}
          </div>
          <p className="text-center text-sm font-medium text-muted-foreground">
            {score > 0 ? LABELS[score] : 'Selecciona una puntuación'}
          </p>

          <div>
            <Textarea
              placeholder="Comentario opcional..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              maxLength={200}
              rows={3}
            />
            <p className="mt-1 text-right text-xs text-muted-foreground">{comment.length}/200</p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={loading}>
            Cancelar
          </Button>
          <Button onClick={handleSubmit} disabled={!score || loading}>
            {loading ? 'Enviando...' : 'Enviar valoración'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
