import type { ProjectCard as ProjectCardData } from '@/service/projetos/types'
import { formatRelativeTime, getProjectStatusLabel } from '@/utils/projectFormatters'

type ProjectCardProps = {
  project: ProjectCardData
}

export default function ProjectCard({ project }: ProjectCardProps) {
  const statusColor = project.status === 'AVAILABLE' ? 'text-sky-800' : 'text-slate-700'
  const updatedAt =
    project.status === 'COMPLETED' && project.semester
      ? `Concluído em ${project.semester}`
      : `Atualizado ${formatRelativeTime(project.updatedAt)}`

  return (
    <article className="border-t border-dotted border-slate-300 py-4">
      <p className={`font-sans text-[10px] font-bold tracking-wide ${statusColor}`}>
        {getProjectStatusLabel(project)}
      </p>
      <h2 className="mt-2 text-base font-bold leading-snug text-slate-950">{project.title}</h2>
      <p className="mt-2 text-sm text-slate-700">
        {project.organization} · {project.partnerType}
      </p>
      <p className="mt-1 font-sans text-xs text-slate-500">{updatedAt}</p>
    </article>
  )
}
