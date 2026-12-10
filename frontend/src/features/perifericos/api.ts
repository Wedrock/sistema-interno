import { keepPreviousData, useQuery } from '@tanstack/react-query'

import { api, qs } from '@/lib/api'
import { STATUS_PERIFERICO } from '@/lib/status'
import type { Paginado, Periferico, StatusPeriferico } from '@/types/api'

export interface FiltrosPerifericos {
  busca: string
  tipo: string
  status: string
  semResponsavel?: string
  funcionarioId?: string
}

export interface DadosPeriferico {
  tipo: string
  status: StatusPeriferico
  marca: string | null
  modelo: string | null
  numeroSerie: string | null
  patrimonio: string | null
  observacoes: string | null
  funcionarioId: string | null
  compraId: string | null
}

export function usePerifericos(filtros: FiltrosPerifericos, pagina: number, porPagina: number) {
  return useQuery({
    queryKey: ['perifericos', 'lista', filtros, pagina],
    queryFn: () => api.get<Paginado<Periferico>>('/perifericos' + qs({ ...filtros, pagina, porPagina })),
    placeholderData: keepPreviousData,
  })
}

/** Quantidade de periféricos em cada status. */
export function useContagemPorStatus() {
  return useQuery({
    queryKey: ['perifericos', 'contagem'],
    queryFn: async () => {
      const status = Object.keys(STATUS_PERIFERICO) as StatusPeriferico[]
      const totais = await Promise.all(
        status.map((s) => api.get<Paginado<Periferico>>('/perifericos' + qs({ status: s, porPagina: 1 })).then((r) => r.total)),
      )
      return Object.fromEntries(status.map((s, i) => [s, totais[i]])) as Record<StatusPeriferico, number>
    },
  })
}

export const perifericosApi = {
  salvar: ({ id, ...dados }: DadosPeriferico & { id?: string }) =>
    id ? api.put(`/perifericos/${id}`, dados) : api.post('/perifericos', dados),
  atribuir: ({ id, funcionarioId }: { id: string; funcionarioId: string }) =>
    api.post(`/perifericos/${id}/atribuir`, { funcionarioId }),
  devolver: (id: string) => api.post(`/perifericos/${id}/devolver`),
  excluir: (id: string) => api.delete(`/perifericos/${id}`),
}

export const CHAVES_PERIFERICOS = [['perifericos'], ['dashboard'], ['compras']]

/** "Mouse Logitech M170 · patrimônio 123" */
export const descreverPeriferico = (p: Periferico) =>
  [p.tipo, p.marca, p.modelo].filter(Boolean).join(' ') + (p.patrimonio ? ` · patrimônio ${p.patrimonio}` : '')

export const TIPOS_SUGERIDOS = ['Mouse', 'Teclado', 'Monitor', 'Headset', 'Webcam', 'Notebook', 'Dock', 'Impressora']
