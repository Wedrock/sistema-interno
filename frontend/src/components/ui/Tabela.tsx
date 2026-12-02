import type { ReactNode } from 'react'

interface Props {
  colunas: ReactNode
  carregando?: boolean
  vazio: ReactNode
  totalColunas: number
  children: ReactNode[] | undefined
}

/** Tabela com cabeçalho e estados de carregando/vazio padronizados. */
export function Tabela({ colunas, carregando, vazio, totalColunas, children }: Props) {
  let corpo: ReactNode = children
  if (carregando && !children?.length) corpo = <LinhaMensagem colunas={totalColunas}>Carregando…</LinhaMensagem>
  else if (!children?.length) corpo = <LinhaMensagem colunas={totalColunas}>{vazio}</LinhaMensagem>

  return (
    <div className="tabela-wrap">
      <table>
        <thead><tr>{colunas}</tr></thead>
        <tbody>{corpo}</tbody>
      </table>
    </div>
  )
}

function LinhaMensagem({ colunas, children }: { colunas: number; children: ReactNode }) {
  return (
    <tr>
      <td colSpan={colunas} className="vazio">{children}</td>
    </tr>
  )
}
