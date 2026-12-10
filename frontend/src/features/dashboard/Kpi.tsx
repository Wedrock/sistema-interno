import type { ReactNode } from 'react'

import { Icone, type NomeIcone } from '@/components/ui/Icone'

type Cor = 'primaria' | 'verde' | 'amarelo' | 'vermelho'

const ESTILO_COR: Record<Cor, React.CSSProperties> = {
  primaria: { background: 'var(--primaria-fraca)', color: 'var(--primaria)' },
  verde: { background: 'var(--verde-fraco)', color: 'var(--verde)' },
  amarelo: { background: 'var(--amarelo-fraco)', color: 'var(--amarelo)' },
  vermelho: { background: 'var(--vermelho-fraco)', color: 'var(--vermelho)' },
}

interface Props {
  rotulo: string
  valor: ReactNode
  dica?: string
  nota?: ReactNode
  icone: NomeIcone
  cor: Cor
  /** Barra de progresso (0–100) no lugar da nota. */
  progresso?: number
}

export function Kpi({ rotulo, valor, dica, nota, icone, cor, progresso }: Props) {
  return (
    <div className="painel kpi">
      <div className="kpi-icone" style={ESTILO_COR[cor]}><Icone nome={icone} /></div>
      <div style={{ flex: 1 }}>
        <div className="rotulo">{rotulo}</div>
        <div className="valor" title={dica}>{valor}</div>
        {progresso !== undefined ? (
          <div className="barra-prog"><i style={{ width: `${progresso}%`, background: 'var(--verde)' }} /></div>
        ) : (
          <div className="nota">{nota ?? '—'}</div>
        )}
      </div>
    </div>
  )
}
