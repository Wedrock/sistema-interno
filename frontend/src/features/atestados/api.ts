import { keepPreviousData, useQuery } from '@tanstack/react-query'

import { api, qs } from '@/lib/api'
import type { AnexoAtestado, Atestado, Paginado } from '@/types/api'

export interface FiltrosAtestados {
  funcionarioId: string
  /** AAAA-MM-DD: atestados que terminam a partir deste dia. */
  de?: string
  /** AAAA-MM-DD: atestados que começam até este dia. */
  ate?: string
}

export interface DadosAtestado {
  /** Só o admin informa; o usuário comum registra para si mesmo. */
  funcionarioId?: string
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
  /** Cria o atestado já com os comprovantes (obrigatórios), numa única requisição. */
  criar: (dados: DadosAtestado, anexos: File[]) => {
    const form = new FormData()
    form.append('dados', JSON.stringify(dados))
    for (const arquivo of anexos) form.append('anexos', arquivo, arquivo.name)
    return api.enviarFormulario<Atestado>('/atestados', form)
  },
  atualizar: (id: string, dados: DadosAtestado) => api.put<Atestado>(`/atestados/${id}`, dados),
  excluir: (id: string) => api.delete(`/atestados/${id}`),
  anexar: (atestadoId: string, arquivo: File) => api.enviarArquivo<AnexoAtestado>(`/atestados/${atestadoId}/anexos`, arquivo),
  excluirAnexo: (atestadoId: string, anexoId: string) => api.delete(`/atestados/${atestadoId}/anexos/${anexoId}`),
}

export const TIPOS_ANEXO = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
export const TAMANHO_MAX_ANEXO = 10 * 1024 * 1024
export const MAX_ANEXOS_CRIACAO = 5

/** Abre o anexo numa nova aba (baixa com o token e mostra como blob). */
export async function abrirAnexo(atestadoId: string, anexo: AnexoAtestado) {
  // Abre a aba já no clique, senão o navegador bloqueia como pop-up
  const aba = window.open('', '_blank')
  try {
    const blob = await api.baixarArquivo(`/atestados/${atestadoId}/anexos/${anexo.id}`)
    const url = URL.createObjectURL(new Blob([blob], { type: anexo.tipo }))
    if (aba) aba.location.href = url
    else window.location.assign(url)
    setTimeout(() => URL.revokeObjectURL(url), 60_000)
  } catch (erro) {
    aba?.close()
    throw erro
  }
}

export function tamanhoArquivo(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1).replace('.', ',')} MB`
}

export const CHAVES_ATESTADOS = [['atestados'], ['historico']]

/** Datas do atestado são dias inteiros, gravados como meia-noite UTC. */
export const diaISO = (iso: string) => iso.slice(0, 10)

export function diasAtestado(a: Pick<Atestado, 'dataInicio' | 'dataFim'>) {
  const ms = Date.parse(diaISO(a.dataFim)) - Date.parse(diaISO(a.dataInicio))
  return Math.round(ms / 86_400_000) + 1
}
