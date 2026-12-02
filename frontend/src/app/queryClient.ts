import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'

import { ErroApi } from '@/lib/api'
import { toast } from '@/lib/toast'

// Erros de leitura e escrita viram toast automaticamente.
// 401 já é tratado pelo cliente HTTP (volta para o login).
function avisarErro(erro: Error, meta?: Record<string, unknown>) {
  if (meta?.semToast) return
  if (erro instanceof ErroApi && erro.status === 401) return
  toast.erro(erro.message)
}

export const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError: (erro, query) => avisarErro(erro, query.meta) }),
  mutationCache: new MutationCache({ onError: (erro, _v, _c, mutation) => avisarErro(erro, mutation.meta) }),
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: (tentativas, erro) => !(erro instanceof ErroApi) && tentativas < 2,
      refetchOnWindowFocus: false,
    },
  },
})
