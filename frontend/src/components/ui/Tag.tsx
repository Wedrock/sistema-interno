import type { ReactNode } from 'react'

import type { CorTag } from '@/lib/status'

export function Tag({ cor, children }: { cor: CorTag; children: ReactNode }) {
  return <span className={`tag ${cor}`}>{children}</span>
}

export function TagAtivo({ ativo, inativo = 'Inativo' }: { ativo: boolean; inativo?: string }) {
  return <Tag cor={ativo ? 'ativo' : 'inativo'}>{ativo ? 'Ativo' : inativo}</Tag>
}
