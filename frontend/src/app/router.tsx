import { createBrowserRouter, Navigate } from 'react-router-dom'

import { AppLayout } from '@/components/layout/AppLayout'
import { AtestadosPage } from '@/features/atestados/AtestadosPage'
import { AtividadesPage } from '@/features/atividades/AtividadesPage'
import { LoginPage } from '@/features/auth/LoginPage'
import { RotaProtegida } from '@/features/auth/RotaProtegida'
import { ComprasPage } from '@/features/compras/ComprasPage'
import { DashboardPage } from '@/features/dashboard/DashboardPage'
import { DepartamentosPage } from '@/features/departamentos/DepartamentosPage'
import { FuncionariosPage } from '@/features/funcionarios/FuncionariosPage'
import { HistoricoPage } from '@/features/historico/HistoricoPage'
import { PerifericosPage } from '@/features/perifericos/PerifericosPage'
import { UsuariosPage } from '@/features/usuarios/UsuariosPage'

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    element: (
      <RotaProtegida>
        <AppLayout />
      </RotaProtegida>
    ),
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'funcionarios', element: <FuncionariosPage /> },
      { path: 'departamentos', element: <DepartamentosPage /> },
      { path: 'atividades', element: <AtividadesPage /> },
      { path: 'atestados', element: <AtestadosPage /> },
      { path: 'compras', element: <ComprasPage /> },
      { path: 'perifericos', element: <PerifericosPage /> },
      { path: 'usuarios', element: <RotaProtegida soAdmin><UsuariosPage /></RotaProtegida> },
      { path: 'historico', element: <RotaProtegida soAdmin><HistoricoPage /></RotaProtegida> },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
])
