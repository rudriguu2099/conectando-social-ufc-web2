import axios from 'axios'
import { useEffect, useState } from 'react'
import { listProjects } from '@/service/projetos/projects.service'
import type { ProjectCard, ProjectTab } from '@/service/projetos/types'

export function useProjectShowcase() {
  const [activeTab, setActiveTab] = useState<ProjectTab>('available')
  const [projects, setProjects] = useState<ProjectCard[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    setIsLoading(true)
    setError(null)

    listProjects(activeTab, controller.signal)
      .then(setProjects)
      .catch((requestError: unknown) => {
        if (controller.signal.aborted) return
        const message = axios.isAxiosError<{ error?: string }>(requestError)
          ? requestError.response?.data.error
          : null
        setError(message ?? 'Não foi possível carregar os projetos. Tente novamente.')
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })

    return () => controller.abort()
  }, [activeTab])

  return { activeTab, setActiveTab, projects, isLoading, error }
}
