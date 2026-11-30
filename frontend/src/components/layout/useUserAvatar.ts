import { useEffect, useState } from 'react'
import { localStorageKeys } from '@/app/config/localStorageKeys'
import type { UserRole } from '@/service/users/types'
import { getCurrentUser } from '@/service/users/users.service'

export function useUserAvatar() {
  const [name, setName] = useState<string | null>(null)
  const [role, setRole] = useState<UserRole | null>(null)
  const [loadError, setLoadError] = useState(false)

  useEffect(() => {
    if (!localStorage.getItem(localStorageKeys.ACCESS_TOKEN)) return
    const controller = new AbortController()

    getCurrentUser(controller.signal)
      .then((user) => {
        if (!controller.signal.aborted) {
          setName(user.name)
          setRole(user.role)
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setLoadError(true)
      })

    return () => controller.abort()
  }, [])

  const words = name?.trim().split(/\s+/).filter(Boolean) ?? []
  const initials =
    words.length > 0
      ? `${words[0][0]}${words.length > 1 ? words[words.length - 1][0] : ''}`.toLocaleUpperCase(
          'pt-BR',
        )
      : null

  return { name, initials, loadError, role }
}
