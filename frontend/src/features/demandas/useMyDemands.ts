import axios from 'axios'
import { useCallback, useEffect, useState } from 'react'
import { getMyDemands } from '@/service/projetos/projects.service'
import type { MyDemand } from '@/service/projetos/types'

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError<{ error?: string }>(error)) {
    return error.response?.data.error ?? 'Não foi possível carregar suas demandas. Tente novamente.'
  }
  return 'Não foi possível carregar suas demandas. Tente novamente.'
}

export function useMyDemands() {
  const [demands, setDemands] = useState<MyDemand[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      setDemands(await getMyDemands())
    } catch (requestError: unknown) {
      setError(getErrorMessage(requestError))
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  return { demands, isLoading, error, refresh }
}
