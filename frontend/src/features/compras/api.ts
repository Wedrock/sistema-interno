import { keepPreviousData, useQuery } from '@tanstack/react-query'

import { api, qs } from '@/lib/api'
import type { Compra, Paginado, ResumoCompras, StatusCompra } from '@/types/api'

export interface FiltrosCompras {
  busca: string
  status: string
  departamentoId: string
  de?: string
  ate?: string
}

export interface DadosCompra {
  descricao: string
  fornecedor: string | null
  notaFiscal: string | null
  quantidade: number
  valorUnitario: string
  dataCompra: string
  departamentoId: string | null
  solicitanteId?: string | null
}

export function useCompras(filtros: FiltrosCompras, pagina: number, porPagina: number) {
  return useQuery({
    queryKey: ['compras', 'lista', filtros, pagina],
    queryFn: () =>
      api.get<Paginado<Compra>>('/compras' + qs({ ...filtros, pagina, porPagina, ordenarPor: 'dataCompra', ordem: 'desc' })),
    placeholderData: keepPreviousData,
  })
}

export function useResumoCompras(filtros: FiltrosCompras) {
  return useQuery({
    queryKey: ['compras', 'resumo', filtros],
    queryFn: () => api.get<ResumoCompras>('/compras/resumo' + qs({ ...filtros })),
    placeholderData: keepPreviousData,
  })
}

/** Compras mais recentes, para vincular a um periférico. */
export function useComprasRecentes() {
  return useQuery({
    queryKey: ['compras', 'recentes'],
    queryFn: () => api.get<Paginado<Compra>>('/compras' + qs({ porPagina: 100, ordenarPor: 'dataCompra', ordem: 'desc' })),
    select: (r) => r.dados,
  })
}

export const comprasApi = {
  salvar: ({ id, ...dados }: DadosCompra & { id?: string }) =>
    id ? api.put(`/compras/${id}`, dados) : api.post('/compras', dados),
  mudarStatus: ({ id, status }: { id: string; status: StatusCompra }) => api.patch(`/compras/${id}/status`, { status }),
  excluir: (id: string) => api.delete(`/compras/${id}`),
}

export const CHAVES_COMPRAS = [['compras'], ['dashboard']]
