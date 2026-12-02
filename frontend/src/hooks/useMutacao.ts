import { useMutation, useQueryClient, type QueryKey } from '@tanstack/react-query'

import { toast } from '@/lib/toast'

interface Opcoes<TVars> {
  /** Chaves de cache a recarregar depois do sucesso. */
  invalidar: QueryKey[]
  /** Mensagem de sucesso (texto fixo ou calculado a partir das variáveis). */
  sucesso?: string | ((vars: TVars) => string)
  aoConcluir?: () => void
}

/**
 * Envolve uma escrita na API: mostra toast de sucesso, recarrega os dados afetados
 * e chama `aoConcluir` (ex.: fechar o modal). Erros viram toast automaticamente (ver queryClient).
 */
export function useMutacao<TVars = void>(fn: (vars: TVars) => Promise<unknown>, { invalidar, sucesso, aoConcluir }: Opcoes<TVars>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSuccess: async (_r, vars) => {
      if (sucesso) toast.sucesso(typeof sucesso === 'function' ? sucesso(vars) : sucesso)
      aoConcluir?.()
      await Promise.all(invalidar.map((queryKey) => queryClient.invalidateQueries({ queryKey })))
    },
  })
}
