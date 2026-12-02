import { keepPreviousData, useQuery } from '@tanstack/react-query'

import { api, qs } from '@/lib/api'
import type { Funcionario, Paginado } from '@/types/api'

export interface FiltrosFuncionarios {
  busca?: string
  departamentoId?: string
  ativo?: string
  admissaoDe?: string
  admissaoAte?: string
  ordenarPor: string
  ordem: 'asc' | 'desc'
}

export interface DadosFuncionario {
  nome: string
  email: string
  cargo: string
  salario: number
  dataAdmissao: string
  departamentoId: string
  ativo: boolean
}

export function useFuncionariosPaginados(filtros: FiltrosFuncionarios, pagina: number, porPagina: number) {
  return useQuery({
    queryKey: ['funcionarios', 'lista', filtros, pagina],
    queryFn: () => api.get<Paginado<Funcionario>>('/funcionarios' + qs({ ...filtros, pagina, porPagina })),
    placeholderData: keepPreviousData,
  })
}

export const funcionariosApi = {
  salvar: ({ id, ...dados }: DadosFuncionario & { id?: string }) =>
    id ? api.put(`/funcionarios/${id}`, dados) : api.post('/funcionarios', dados),
  excluir: (id: string) => api.delete(`/funcionarios/${id}`),
}
