import { useUserAvatar } from '@/components/layout/useUserAvatar'
import ProjectCard from '@/features/projetos/components/ProjectCard'
import { useProjectShowcase } from '@/features/projetos/useProjectShowcase'
import type { ProjectTab } from '@/service/projetos/types'

const tabs: { value: ProjectTab; label: string }[] = [
  { value: 'available', label: 'Disponíveis' },
  { value: 'in-progress', label: 'Em andamento' },
  { value: 'completed', label: 'Concluídos' },
]

export default function ProjectShowcase() {
  const { role } = useUserAvatar()
  const { activeTab, setActiveTab, projects, isLoading, error } = useProjectShowcase()
  const activeTabLabel = tabs.find((tab) => tab.value === activeTab)?.label ?? 'Disponíveis'

  return (
    <main className="mx-auto max-w-5xl px-5 py-7 sm:px-8 sm:py-9">
      <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
        Vitrine de projetos
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        Projetos de extensão da UFC feitos com a comunidade.
      </p>

      <nav
        aria-label="Categorias de projetos"
        className="mt-6 flex gap-1 border-b border-slate-200 font-sans text-sm"
      >
        {tabs.map((tab) => (
          <button
            key={tab.value}
            type="button"
            aria-pressed={activeTab === tab.value}
            onClick={() => setActiveTab(tab.value)}
            className={`-mb-px border-b-2 px-3 py-3 transition-colors ${
              activeTab === tab.value
                ? 'border-slate-950 font-semibold text-slate-950'
                : 'border-transparent text-slate-600 hover:text-slate-950'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <section
        aria-label={`Projetos ${activeTabLabel.toLowerCase()}`}
        aria-live="polite"
        className="mt-4"
      >
        {isLoading ? (
          <p role="status" className="py-6 text-sm text-slate-600">
            Carregando projetos...
          </p>
        ) : error ? (
          <p role="alert" className="py-6 text-sm text-red-700">
            {error}
          </p>
        ) : projects.length ? (
          <div className="grid grid-cols-1 gap-x-6 md:grid-cols-3">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} canApply={role === 'STUDENT'} />
            ))}
          </div>
        ) : (
          <p className="py-6 text-sm text-slate-600">Nenhum projeto nesta categoria no momento.</p>
        )}
      </section>
    </main>
  )
}
