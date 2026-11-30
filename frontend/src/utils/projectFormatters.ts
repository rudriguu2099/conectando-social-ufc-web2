import type { ProjectCard, ProjectPhase } from '@/service/projetos/types'

const phaseLabels: Record<ProjectPhase, string> = {
  REQUIREMENTS: 'REQUISITOS',
  DESIGN: 'DESIGN',
  DEVELOPMENT: 'DESENVOLVIMENTO',
  VALIDATION: 'VALIDAÇÃO',
}

export function getProjectStatusLabel(
  project: Pick<ProjectCard, 'status' | 'phase'>,
  style: 'showcase' | 'demand' = 'showcase',
) {
  switch (project.status) {
    case 'IN_REVIEW':
      return 'EM ANÁLISE'
    case 'REJECTED':
      return 'REJEITADO'
    case 'AVAILABLE':
      return 'DISPONÍVEL'
    case 'AWAITING_APPROVAL':
      return 'AGUARDANDO APROVAÇÃO'
    case 'IN_PROGRESS': {
      if (!project.phase) {
        return style === 'showcase' ? 'FASE: EM ANDAMENTO' : 'EM ANDAMENTO'
      }
      const phase = phaseLabels[project.phase]
      return style === 'showcase' ? `FASE: ${phase}` : `EM ANDAMENTO · FASE: ${phase}`
    }
    case 'COMPLETED':
      return 'CONCLUÍDO'
    case 'CANCELED':
      return 'CANCELADO'
  }
}

export function formatRelativeTime(date: string) {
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
