import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { localStorageKeys } from '@/app/config/localStorageKeys'

// sem VITE_API_URL a API fica na mesma origem (proxy do Vite ou o próprio backend servindo o front)
const apiUrl = `${import.meta.env.VITE_API_URL ?? ''}/api`

export const httpClient = axios.create({
  baseURL: apiUrl,
  headers: {
    'Content-Type': 'application/json',
  },
})

httpClient.interceptors.request.use((config) => {
  const accessToken = localStorage.getItem(localStorageKeys.ACCESS_TOKEN)

  if (accessToken && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${accessToken}`
  }

  return config
})

// O token de acesso vale 15 minutos. Num 401, o cookie de refresh pede um novo, uma vez só para todas
// as requisições que estiverem esperando.
let refreshing: Promise<string | null> | null = null

function refreshAccessToken() {
  refreshing ??= axios
    .post<{ accessToken: string }>(`${apiUrl}/auth/refresh`, {}, { withCredentials: true })
    .then(({ data }) => {
      localStorage.setItem(localStorageKeys.ACCESS_TOKEN, data.accessToken)
      return data.accessToken
    })
    .catch(() => {
      localStorage.removeItem(localStorageKeys.ACCESS_TOKEN)
      return null
    })
    .finally(() => {
      refreshing = null
    })
  return refreshing
}

type RetriableConfig = InternalAxiosRequestConfig & { retriedAfterRefresh?: boolean }

httpClient.interceptors.response.use(undefined, async (error: AxiosError) => {
  const config = error.config as RetriableConfig | undefined
  if (
    error.response?.status !== 401 ||
    !config ||
    config.retriedAfterRefresh ||
    !config.headers.Authorization ||
    config.url?.startsWith('/auth/')
  ) {
    throw error
  }

  config.retriedAfterRefresh = true
  const accessToken = await refreshAccessToken()
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`
  // sessão encerrada: as rotas públicas ainda respondem como visitante
  else config.headers.delete('Authorization')
  return httpClient(config)
})
