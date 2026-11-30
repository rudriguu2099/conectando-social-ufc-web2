import axios from 'axios'
import { Info, Send } from 'lucide-react'
import { type FormEvent, useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createDemand } from '@/service/projetos/projects.service'
import type { DemandPayload } from '@/service/projetos/types'

type DemandForm = DemandPayload

const emptyForm: DemandForm = {
  title: '',
  problem: '',
  affected: '',
  currentSituation: '',
  expectedOutcome: '',
  availability: '',
}

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError<{ error?: string }>(error)) {
    return error.response?.data.error ?? 'Não foi possível enviar a demanda. Tente novamente.'
  }
  return 'Não foi possível enviar a demanda. Tente novamente.'
}

export default function DemandFormDialog({ onCreated }: { onCreated: () => Promise<void> }) {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState<DemandForm>(emptyForm)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function updateField(field: keyof DemandForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return

    const payload = {
      title: form.title.trim(),
      problem: form.problem.trim(),
      affected: form.affected.trim(),
      currentSituation: form.currentSituation?.trim(),
      expectedOutcome: form.expectedOutcome.trim(),
      availability: form.availability?.trim(),
    }
    if (!payload.title || !payload.problem || !payload.affected || !payload.expectedOutcome) {
      setError('Preencha todos os campos obrigatórios.')
      return
    }

    setIsSubmitting(true)
    setError(null)
    try {
      await createDemand(payload)
      setForm(emptyForm)
      setOpen(false)
      await onCreated()
    } catch (requestError: unknown) {
      setError(getErrorMessage(requestError))
    } finally {
      setIsSubmitting(false)
    }
  }

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen)
    if (!nextOpen) setError(null)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger className="inline-flex h-9 items-center gap-2 rounded-md bg-sky-800 px-4 font-sans text-sm font-medium text-white transition-colors hover:bg-sky-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-700 focus-visible:ring-offset-2">
        <span aria-hidden="true" className="text-lg leading-none">
          +
        </span>
        Nova demanda
      </DialogTrigger>
      <DialogContent>
        <div className="mb-5">
          <DialogTitle className="text-xl font-bold">Nova demanda</DialogTitle>
          <DialogDescription className="mt-1 text-sm text-slate-600">
            Conte o problema da sua organização. Um professor revisa a demanda antes de ela aparecer
            na vitrine.
          </DialogDescription>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="flex items-start gap-3 bg-slate-100 p-3 text-sm text-slate-800">
            <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <p>
              <strong className="block font-semibold">Descreva o problema, não a solução</strong>A
              equipe vai propor a solução junto com vocês.
            </p>
          </div>

          <div className="space-y-1">
            <Label htmlFor="demand-title">Título da demanda *</Label>
            <Input
              id="demand-title"
              required
              maxLength={120}
              placeholder="Ex.: Site para divulgar as oficinas"
              value={form.title}
              onChange={(event) => updateField('title', event.target.value)}
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="demand-problem">Qual é o problema? *</Label>
            <textarea
              id="demand-problem"
              required
              maxLength={2000}
              rows={3}
              className="w-full resize-y rounded-md border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              value={form.problem}
              onChange={(event) => updateField('problem', event.target.value)}
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="demand-affected">Quem é afetado por ele? *</Label>
            <textarea
              id="demand-affected"
              required
              maxLength={2000}
              rows={2}
              className="w-full resize-y rounded-md border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              value={form.affected}
              onChange={(event) => updateField('affected', event.target.value)}
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="demand-current">Como vocês lidam com isso hoje?</Label>
            <textarea
              id="demand-current"
              maxLength={2000}
              rows={2}
              className="w-full resize-y rounded-md border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              value={form.currentSituation}
              onChange={(event) => updateField('currentSituation', event.target.value)}
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="demand-outcome">O que seria um bom resultado? *</Label>
            <textarea
              id="demand-outcome"
              required
              maxLength={2000}
              rows={2}
              className="w-full resize-y rounded-md border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              value={form.expectedOutcome}
              onChange={(event) => updateField('expectedOutcome', event.target.value)}
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="demand-availability">Disponibilidade para reuniões</Label>
            <Input
              id="demand-availability"
              maxLength={200}
              placeholder="Ex.: terças à tarde"
              value={form.availability}
              onChange={(event) => updateField('availability', event.target.value)}
            />
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="ghost"
              disabled={isSubmitting}
              onClick={() => handleOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting} className="bg-sky-800 hover:bg-sky-900">
              <Send aria-hidden="true" />
              {isSubmitting ? 'Enviando...' : 'Enviar demanda'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
