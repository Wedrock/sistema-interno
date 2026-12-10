import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'

import { useAuth } from './AuthProvider'

/** Exige login (e opcionalmente perfil ADMIN) para renderizar a rota. */
export function RotaProtegida({ children, soAdmin = false }: { children: ReactNode; soAdmin?: boolean }) {
  const { usuario, carregando, ehAdmin } = useAuth()
  const local = useLocation()

  if (carregando) return <div className="carregando">Carregando…</div>
  if (!usuario) return <Navigate to="/login" replace state={{ de: local.pathname }} />
  if (soAdmin && !ehAdmin) return <Navigate to="/" replace />
  return children
}
