import { useState } from 'react'
import { Button } from '@/components/ui/button'
import type { PendingApplication, ProjectCard } from '@/service/projetos/types'
import { formatRelativeTime } from '@/utils/projectFormatters'
import PendingReviewDialog from './PendingReviewDialog'

type PendingReviewCardProps =
  | {
      type: 'demand'
      item: ProjectCard
      onUpdated: () => Promise<void>
    }
  | {
      type: 'application'
      item: PendingApplication
      onUpdated: () => Promise<void>
    }

export default function PendingReviewCard(props: PendingReviewCardProps) {
  const [isOpen, setIsOpen] = useState(false)
  const { item } = props
  const isApplication = props.type === 'application'
  const submittedAt = isApplication ? props.item.appliedAt : item.createdAt

  return (
    <>
      <article className="flex min-h-32 flex-col border border-slate-300 p-4">
        <h3 className="text-base font-bold leading-snug text-slate-950">{item.title}</h3>
        <p className="mt-1 text-sm text-slate-700">
          {isApplication
            ? `Equipe de ${props.item.teamSize} ${props.item.teamSize === 1 ? 'aluno' : 'alunos'} · ${props.item.discipline} · ${props.item.semester ?? ''}`
            : `${item.organization} · ${item.partnerType}`}
        </p>
        <p className="mt-1 font-sans text-xs text-slate-500">
          {isApplication
            ? `Enviada ${formatRelativeTime(submittedAt)} por ${props.item.applicant?.name ?? 'aluno'}`
            : `Enviada ${formatRelativeTime(submittedAt)}`}
        </p>
        <Button
          type="button"
          variant="outline"
          className="mt-auto self-end"
          onClick={() => setIsOpen(true)}
        >
          {isApplication ? 'Revisar candidatura' : 'Revisar demanda'}
        </Button>
      </article>

      <PendingReviewDialog
        type={props.type}
        projectId={item.id}
        title={item.title}
        open={isOpen}
        onOpenChange={setIsOpen}
        onUpdated={props.onUpdated}
      />
    </>
  )
}
