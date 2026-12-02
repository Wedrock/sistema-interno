import { useQuery } from '@tanstack/react-query'

import { api } from '@/lib/api'

/** Verifica se a API está no ar (a cada 30s). */
export function useStatusApi() {
  const { isSuccess, isError } = useQuery({
    queryKey: ['health'],
    queryFn: () => api.get('/health'),
    refetchInterval: 30_000,
    retry: false,
    meta: { semToast: true },
  })
  return isSuccess ? 'online' : isError ? 'offline' : 'verificando'
}
