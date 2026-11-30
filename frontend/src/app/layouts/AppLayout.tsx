import { Outlet } from 'react-router-dom'
import AppHeader from '@/app/layouts/AppHeader'

export default function AppLayout() {
  return (
    <div className="min-h-screen bg-white font-serif text-slate-950">
      <AppHeader />
      <Outlet />
    </div>
  )
}
