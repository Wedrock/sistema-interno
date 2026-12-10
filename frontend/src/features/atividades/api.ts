import { keepPreviousData, useQuery } from '@tanstack/react-query'

import { api, qs } from '@/lib/api'
import type { Atividade, Paginado, ResumoAtividade } from '@/types/api'

export interface FiltrosAtividades {
  busca: string
  funcionarioId: string
  departamentoId: string
  de?: string
  ate?: string
}

export interface DadosAtividade {
  titulo: string
  descricao: string | null
  data: string
  duracaoMinutos: number | null
  funcionarioId?: string
}

export function useAtividades(filtros: FiltrosAtividades, pagina: number, porPagina: number) {
  return useQuery({
    queryKey: ['atividades', 'lista', filtros, pagina],
    queryFn: () =>
      api.get<Paginado<Atividade>>('/atividades' + qs({ ...filtros, pagina, porPagina, ordenarPor: 'data', ordem: 'desc' })),
    placeholderData: keepPreviousData,
  })
}

export function useResumoAtividades(filtros: FiltrosAtividades) {
  return useQuery({
    queryKey: ['atividades', 'resumo', filtros],
    queryFn: () => api.get<ResumoAtividade[]>('/atividades/resumo' + qs({ ...filtros })),
    placeholderData: keepPreviousData,
  })
}

export const atividadesApi = {
  salvar: ({ id, ...dados }: DadosAtividade & { id?: string }) =>
    id ? api.put(`/atividades/${id}`, dados) : api.post('/atividades', dados),
  excluir: (id: string) => api.delete(`/atividades/${id}`),
}

/** Invalidar após escrever: lista, resumo e indicadores do dashboard. */
export const CHAVES_ATIVIDADES = [['atividades'], ['dashboard']]
