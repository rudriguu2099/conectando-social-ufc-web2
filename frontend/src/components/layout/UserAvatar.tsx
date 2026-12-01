import { Menu } from '@base-ui/react/menu'
import { LogOut, Settings, UserRound } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { logout } from '@/service/auth/auth.service'

type UserAvatarProps = {
  name: string | null
  initials: string | null
  loadError: boolean
}

export default function UserAvatar({ name, initials, loadError }: UserAvatarProps) {
  const [isSigningOut, setIsSigningOut] = useState(false)
  const navigate = useNavigate()

  async function handleLogout() {
    if (isSigningOut) return
    setIsSigningOut(true)
    try {
      await logout()
      navigate('/login', { replace: true })
    } catch {
      navigate('/login', { replace: true, state: { logoutError: true } })
    } finally {
      setIsSigningOut(false)
    }
  }

  return (
    <div className="ml-auto">
      <Menu.Root>
        <Menu.Trigger
          aria-label={name ? `Conta de ${name}` : 'Menu da conta'}
          className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
        >
          <Avatar className="bg-white font-sans text-slate-950">
            <AvatarFallback className="bg-white text-slate-950">
              {initials ?? <UserRound aria-hidden="true" className="size-4" />}
            </AvatarFallback>
          </Avatar>
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner side="bottom" align="end" sideOffset={8} className="z-50">
            <Menu.Popup className="min-w-44 max-w-72 rounded-none border border-slate-200 bg-white p-1 font-sans text-sm text-slate-950 shadow-lg outline-none">
              {name && (
                <p className="break-words border-b border-slate-200 px-3 py-2 font-medium">
                  {name}
                </p>
              )}
              {loadError && (
                <p role="alert" className="px-3 py-2 text-red-700">
                  Não foi possível carregar o nome do usuário.
                </p>
              )}
              <Menu.Item
                onClick={() => navigate('/conta')}
                className="flex cursor-pointer items-center gap-2 rounded-none px-3 py-2 outline-none data-highlighted:bg-slate-100"
              >
                <Settings aria-hidden="true" className="size-4" />
                Minha conta
              </Menu.Item>
              <Menu.Item
                onClick={handleLogout}
                disabled={isSigningOut}
                closeOnClick={false}
                className="flex cursor-pointer items-center gap-2 rounded-none px-3 py-2 outline-none data-highlighted:bg-slate-100 data-disabled:cursor-wait data-disabled:opacity-50"
              >
                <LogOut aria-hidden="true" className="size-4" />
                {isSigningOut ? 'Saindo...' : 'Sair'}
              </Menu.Item>
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>
    </div>
  )
}
