// Rótulos e cores das tags de status usadas em várias telas.

import type { StatusCompra, StatusPeriferico } from '@/types/api'

export type CorTag = 'verde' | 'azul' | 'amarelo' | 'vermelho' | 'cinza' | 'ativo' | 'inativo'

interface InfoStatus {
  rotulo: string
  cor: CorTag
}

export const STATUS_COMPRA: Record<StatusCompra, InfoStatus> = {
  SOLICITADA: { rotulo: 'Solicitada', cor: 'amarelo' },
  APROVADA: { rotulo: 'Aprovada', cor: 'azul' },
  RECEBIDA: { rotulo: 'Recebida', cor: 'verde' },
  CANCELADA: { rotulo: 'Cancelada', cor: 'vermelho' },
}

export const STATUS_PERIFERICO: Record<StatusPeriferico, InfoStatus> = {
  DISPONIVEL: { rotulo: 'Disponível', cor: 'verde' },
  EM_USO: { rotulo: 'Em uso', cor: 'azul' },
  MANUTENCAO: { rotulo: 'Manutenção', cor: 'amarelo' },
  DESCARTADO: { rotulo: 'Descartado', cor: 'cinza' },
}

export const POR_PAGINA = 10
