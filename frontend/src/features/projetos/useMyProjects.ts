import axios from 'axios'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getMyProjects } from '@/service/projetos/projects.service'
import type { MyProject } from '@/service/projetos/types'
import { getCurrentUser } from '@/service/users/users.service'

export function useMyProjects() {
  const navigate = useNavigate()
  const [projects, setProjects] = useState<MyProject[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const requestRef = useRef<AbortController | null>(null)

  const refresh = useCallback(async () => {
    requestRef.current?.abort()
    const controller = new AbortController()
    requestRef.current = controller
    setIsLoading(true)
    setError(null)

    async function loadProjects() {
      try {
        const user = await getCurrentUser(controller.signal)
        if (controller.signal.aborted) return
        if (user.role === 'PARTNER') {
          navigate('/minhas-demandas', { replace: true })
          return
        }
        const data = await getMyProjects(controller.signal)
        if (!controller.signal.aborted) setProjects(data)
      } catch (requestError) {
        if (controller.signal.aborted) return
        if (axios.isAxiosError(requestError) && requestError.response?.status === 401) {
          navigate('/login', { replace: true })
          return
        }
        const message = axios.isAxiosError<{ error?: string }>(requestError)
          ? requestError.response?.data.error
          : null
        setError(message ?? 'Não foi possível carregar seus projetos. Tente novamente.')
      } finally {
        if (!controller.signal.aborted) setIsLoading(false)
      }
    }

    await loadProjects()
  }, [navigate])

  useEffect(() => {
    void refresh()
    return () => requestRef.current?.abort()
  }, [refresh])

  return { projects, isLoading, error, refresh }
}
