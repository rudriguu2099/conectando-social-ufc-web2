import { Outlet } from 'react-router-dom'
import AppHeader from '@/app/layouts/AppHeader'
import { Toaster } from '@/components/ui/sonner'

export default function AppLayout() {
  return (
    <div className="min-h-screen bg-white font-serif text-slate-950">
      <AppHeader />
      <Outlet />
      <Toaster />
    </div>
  )
}
