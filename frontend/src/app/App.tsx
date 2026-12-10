import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from 'react-router-dom'

import { ConfirmarProvider } from '@/components/ui/Confirmar'
import { Toast } from '@/components/ui/Toast'
import { AuthProvider } from '@/features/auth/AuthProvider'

import { PreferenciasProvider } from './Preferencias'
import { queryClient } from './queryClient'
import { router } from './router'

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <PreferenciasProvider>
        <AuthProvider>
          <ConfirmarProvider>
            <RouterProvider router={router} />
            <Toast />
          </ConfirmarProvider>
        </AuthProvider>
      </PreferenciasProvider>
    </QueryClientProvider>
  )
}
