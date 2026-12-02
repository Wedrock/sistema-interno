import { useQuery } from '@tanstack/react-query'

import { api } from '@/lib/api'
import type { Papel, Usuario } from '@/types/api'

export interface DadosUsuario {
  nome: string
  email: string
  funcionarioId: string | null
  papel?: Papel
  ativo?: boolean
  senha?: string
}

export function useUsuarios() {
  return useQuery({ queryKey: ['usuarios'], queryFn: () => api.get<Usuario[]>('/usuarios') })
}

export const usuariosApi = {
  salvar: ({ id, ...dados }: DadosUsuario & { id?: string }) =>
    id ? api.put(`/usuarios/${id}`, dados) : api.post('/usuarios', dados),
}
