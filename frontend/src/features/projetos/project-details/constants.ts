import type { ProjectAttachmentCategory, ProjectPhase } from '@/service/projetos/types'

export const phaseLabels: Record<ProjectPhase, string> = {
  REQUIREMENTS: 'Requisitos',
  DESIGN: 'Design',
  DEVELOPMENT: 'Desenvolvimento',
  VALIDATION: 'Validação',
}

export const attachmentCategoryLabels: Record<ProjectAttachmentCategory, string> = {
  REQUIREMENTS: 'Requisitos',
  DESIGN: 'Design',
  CODE: 'Código',
  REPORT: 'Relatório',
  OTHER: 'Outro',
}

export const attachmentAccept = '.pdf,.png,.jpg,.jpeg,.docx,.xlsx,.zip'
export const maxAttachmentSize = 20 * 1024 * 1024
export const desktopPageClass = 'mx-auto min-w-[960px] max-w-6xl px-8 py-8'
export const selectClass =
  'h-10 w-full rounded-md border border-slate-300 bg-white px-3 font-sans text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky-800 disabled:bg-slate-100'

export type LinkKind = 'repo' | 'figma'
export type TeamDraft = { key: string; email: string; teamRole: string }
