import { createBrowserRouter } from 'react-router-dom'
import AppLayout from '@/app/layouts/AppLayout'
import AuthLayout from '@/app/layouts/AuthLayout'
import CandidaturaPage from '@/pages/CandidaturaPage'
import CriarConta from '@/pages/CriarConta'
import EntrarPage from '@/pages/EntrarPage'
import EsqueciSenhaPage from '@/pages/EsqueciSenhaPage'
import HomePage from '@/pages/HomePage'
import MeusProjetosPage from '@/pages/MeusProjetosPage'
import MinhaContaPage from '@/pages/MinhaContaPage'
import MinhasDemandasPage from '@/pages/MinhasDemandasPage'
import NotFoundPage from '@/pages/NotFoundPage'
import PendenciasPage from '@/pages/PendenciasPage'
import ProjectDetailsPage from '@/pages/ProjectDetailsPage'
import RedefinirSenhaPage from '@/pages/RedefinirSenhaPage'

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/projetos/:id/candidatura', element: <CandidaturaPage /> },
      { path: '/projetos/:id', element: <ProjectDetailsPage /> },
      { path: '/minhas-demandas', element: <MinhasDemandasPage /> },
      { path: '/meus-projetos', element: <MeusProjetosPage /> },
      { path: '/pendencias', element: <PendenciasPage /> },
      { path: '/conta', element: <MinhaContaPage /> },
    ],
  },
  {
    element: <AuthLayout />,
    children: [
      { path: '/login', element: <EntrarPage /> },
      { path: '/criar-conta', element: <CriarConta /> },
      { path: '/esqueci-senha', element: <EsqueciSenhaPage /> },
      { path: '/redefinir-senha', element: <RedefinirSenhaPage /> },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
])
