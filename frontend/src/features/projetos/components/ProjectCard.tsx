import type { ProjectCard as ProjectCardData, ProjectPhase } from '@/service/projetos/types'

type ProjectCardProps = {
  project: ProjectCardData
}

const phaseLabels: Record<ProjectPhase, string> = {
  REQUIREMENTS: 'REQUISITOS',
  DESIGN: 'DESIGN',
  DEVELOPMENT: 'DESENVOLVIMENTO',
  VALIDATION: 'VALIDAÇÃO',
}

function getStatusLabel(project: ProjectCardData) {
  switch (project.status) {
    case 'IN_REVIEW':
      return 'EM ANÁLISE'
    case 'REJECTED':
      return 'REJEITADO'
    case 'AVAILABLE':
      return 'DISPONÍVEL'
    case 'AWAITING_APPROVAL':
      return 'AGUARDANDO APROVAÇÃO'
    case 'IN_PROGRESS':
      return `FASE: ${project.phase ? phaseLabels[project.phase] : 'EM ANDAMENTO'}`
    case 'COMPLETED':
      return 'CONCLUÍDO'
    case 'CANCELED':
      return 'CANCELADO'
  }
}

function getRelativeTime(date: string) {
  const timestamp = Date.parse(date)
  if (Number.isNaN(timestamp)) return 'data indisponível'

  const seconds = (timestamp - Date.now()) / 1000
  if (Math.abs(seconds) < 60) return 'agora'

  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ['year', 60 * 60 * 24 * 365],
    ['month', 60 * 60 * 24 * 30],
    ['week', 60 * 60 * 24 * 7],
    ['day', 60 * 60 * 24],
    ['hour', 60 * 60],
    ['minute', 60],
  ]
  const formatter = new Intl.RelativeTimeFormat('pt-BR', { numeric: 'auto' })

  for (const [unit, unitSeconds] of units) {
    if (Math.abs(seconds) >= unitSeconds) {
      return formatter.format(Math.round(seconds / unitSeconds), unit)
    }
  }

  return 'agora'
}

export default function ProjectCard({ project }: ProjectCardProps) {
  const statusColor = project.status === 'AVAILABLE' ? 'text-sky-800' : 'text-slate-700'
  const updatedAt =
    project.status === 'COMPLETED' && project.semester
      ? `Concluído em ${project.semester}`
      : `Atualizado ${getRelativeTime(project.updatedAt)}`

  return (
    <article className="border-t border-dotted border-slate-300 py-4">
      <p className={`font-sans text-[10px] font-bold tracking-wide ${statusColor}`}>
        {getStatusLabel(project)}
      </p>
      <h2 className="mt-2 text-base font-bold leading-snug text-slate-950">{project.title}</h2>
      <p className="mt-2 text-sm text-slate-700">
        {project.organization} · {project.partnerType}
      </p>
      <p className="mt-1 font-sans text-xs text-slate-500">{updatedAt}</p>
    </article>
  )
}
