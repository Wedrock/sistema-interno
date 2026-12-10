import { useQuery } from '@tanstack/react-query'

import { api, qs } from '@/lib/api'
import type { Paginado, Periferico, ResumoAtividade, ResumoCompras } from '@/types/api'

/** Indicadores do mês que vêm direto dos resumos da API. */
export function useIndicadoresOperacao() {
  return useQuery({
    queryKey: ['dashboard', 'operacao'],
    queryFn: async () => {
      const agora = new Date()
      const inicioMes = new Date(agora.getFullYear(), agora.getMonth(), 1).toISOString()

      const [atividades, compras, pendentes, emUso, disponiveis] = await Promise.all([
        api.get<ResumoAtividade[]>('/atividades/resumo' + qs({ de: inicioMes })),
        api.get<ResumoCompras>('/compras/resumo' + qs({ de: inicioMes })),
        api.get<ResumoCompras>('/compras/resumo' + qs({ status: 'SOLICITADA' })),
        api.get<Paginado<Periferico>>('/perifericos' + qs({ status: 'EM_USO', porPagina: 1 })),
        api.get<Paginado<Periferico>>('/perifericos' + qs({ status: 'DISPONIVEL', porPagina: 1 })),
      ])

      const canceladas = compras.porStatus.find((s) => s.status === 'CANCELADA')
      return {
        atividades: {
          quantidade: atividades.reduce((s, x) => s + x.quantidade, 0),
          minutos: atividades.reduce((s, x) => s + x.totalMinutos, 0),
          pessoas: atividades.length,
        },
        compras: {
          gasto: Number(compras.valorTotal) - Number(canceladas?.valorTotal ?? 0),
          quantidade: compras.quantidade - (canceladas?.quantidade ?? 0),
        },
        pendentes: { quantidade: pendentes.quantidade, valor: Number(pendentes.valorTotal) },
        perifericos: { emUso: emUso.total, disponiveis: disponiveis.total },
      }
    },
  })
}
