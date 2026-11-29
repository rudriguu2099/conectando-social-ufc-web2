import axios from 'axios'
import { useCallback, useEffect, useState } from 'react'
import { getPendingProjects } from '@/service/projetos/projects.service'
import type { PendingProjects } from '@/service/projetos/types'

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError<{ error?: string }>(error)) {
    return error.response?.data.error ?? 'Não foi possível carregar as pendências. Tente novamente.'
  }
  return 'Não foi possível carregar as pendências. Tente novamente.'
}

export function usePendingProjects() {
  const [pending, setPending] = useState<PendingProjects>({ demands: [], applications: [] })
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      setPending(await getPendingProjects())
    } catch (requestError: unknown) {
      setError(getErrorMessage(requestError))
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  return { ...pending, isLoading, error, refresh }
}
