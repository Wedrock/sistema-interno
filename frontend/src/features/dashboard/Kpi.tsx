import type { ReactNode } from 'react'

interface Props {
  rotulo: string
  valor: ReactNode
  dica?: string
  nota?: ReactNode
  /** Barra de progresso (0–100) no lugar da nota. */
  progresso?: number
}

export function Kpi({ rotulo, valor, dica, nota, progresso }: Props) {
  return (
    <div className="painel kpi">
      <div className="rotulo">{rotulo}</div>
      <div className="valor" title={dica}>{valor}</div>
      {progresso !== undefined ? (
        <div className="barra-prog"><i style={{ width: `${progresso}%`, background: 'var(--primaria)' }} /></div>
      ) : (
        <div className="nota">{nota ?? '—'}</div>
      )}
    </div>
  )
}
