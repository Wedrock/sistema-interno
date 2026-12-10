import { keepPreviousData, useQuery } from '@tanstack/react-query'

import { api, qs } from '@/lib/api'
import type { Atestado, Paginado } from '@/types/api'

export interface FiltrosAtestados {
  funcionarioId: string
  /** AAAA-MM-DD: atestados que terminam a partir deste dia. */
  de?: string
  /** AAAA-MM-DD: atestados que começam até este dia. */
  ate?: string
}

export interface DadosAtestado {
  funcionarioId: string
  dataInicio: string
  dataFim: string
  cid: string | null
  motivo: string | null
  observacoes: string | null
}

export function useAtestados(filtros: FiltrosAtestados, pagina: number, porPagina: number) {
  return useQuery({
    queryKey: ['atestados', 'lista', filtros, pagina],
    queryFn: () =>
      api.get<Paginado<Atestado>>('/atestados' + qs({ ...filtros, pagina, porPagina, ordenarPor: 'dataInicio', ordem: 'desc' })),
    placeholderData: keepPreviousData,
  })
}

export const atestadosApi = {
  salvar: ({ id, ...dados }: DadosAtestado & { id?: string }) =>
    id ? api.put(`/atestados/${id}`, dados) : api.post('/atestados', dados),
  excluir: (id: string) => api.delete(`/atestados/${id}`),
}

export const CHAVES_ATESTADOS = [['atestados'], ['historico']]

/** Datas do atestado são dias inteiros, gravados como meia-noite UTC. */
export const diaISO = (iso: string) => iso.slice(0, 10)

export function diasAtestado(a: Pick<Atestado, 'dataInicio' | 'dataFim'>) {
  const ms = Date.parse(diaISO(a.dataFim)) - Date.parse(diaISO(a.dataInicio))
  return Math.round(ms / 86_400_000) + 1
}
