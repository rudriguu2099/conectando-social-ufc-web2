import AppHeader from '@/app/layouts/AppHeader'
import ProjectShowcase from '@/features/projetos/ProjectShowcase'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white font-serif text-slate-950">
      <AppHeader />
      <ProjectShowcase />
    </div>
  )
}
