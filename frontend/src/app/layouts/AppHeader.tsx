import { Link, useLocation } from 'react-router-dom'
import { localStorageKeys } from '@/app/config/localStorageKeys'
import { getNavigationLinks } from '@/app/config/navigation'
import UserAvatar from '@/components/layout/UserAvatar'
import { useUserAvatar } from '@/components/layout/useUserAvatar'
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from '@/components/ui/navigation-menu'

export default function AppHeader() {
  const { pathname } = useLocation()
  const { name, initials, loadError, role } = useUserAvatar()
  const navigationLinks = getNavigationLinks(role)
  const isLoggedIn = Boolean(localStorage.getItem(localStorageKeys.ACCESS_TOKEN))

  function linkClass(path: string) {
    return pathname === path
      ? 'rounded-none px-0 py-0 font-medium text-white underline underline-offset-4 hover:bg-transparent hover:text-white focus:bg-transparent'
      : 'rounded-none px-0 py-0 text-slate-300 hover:bg-transparent hover:text-white focus:bg-transparent'
  }

  return (
    <header className="bg-slate-950 text-white">
      <div className="mx-auto flex h-16 max-w-5xl items-center gap-8 px-5 sm:px-8">
        <Link to="/" className="shrink-0 text-lg font-bold tracking-tight">
          Conectando Social
        </Link>

        <nav aria-label="Navegação principal" className="font-sans text-sm">
          <NavigationMenu>
            <NavigationMenuList className="gap-6">
              {navigationLinks.map(({ path, label }) => (
                <NavigationMenuItem key={path}>
                  <NavigationMenuLink
                    render={<Link to={path} />}
                    aria-current={pathname === path ? 'page' : undefined}
                    className={linkClass(path)}
                  >
                    {label}
                  </NavigationMenuLink>
                </NavigationMenuItem>
              ))}
            </NavigationMenuList>
          </NavigationMenu>
        </nav>

        {isLoggedIn ? (
          <UserAvatar name={name} initials={initials} loadError={loadError} />
        ) : (
          <div className="ml-auto flex items-center gap-5 font-sans text-sm">
            <Link to="/login" className="text-slate-300 hover:text-white">
              Entrar
            </Link>
            <Link
              to="/criar-conta"
              className="rounded-md bg-white px-4 py-2 font-medium text-slate-950 hover:bg-slate-200"
            >
              Criar conta
            </Link>
          </div>
        )}
      </div>
    </header>
  )
}
