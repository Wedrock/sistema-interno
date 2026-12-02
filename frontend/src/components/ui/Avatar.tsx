import { corDe } from '@/lib/cores'
import { iniciais } from '@/lib/formato'

export function Avatar({ nome, comTitulo = false }: { nome: string; comTitulo?: boolean }) {
  return (
    <div className="avatar" style={{ background: corDe(nome) }} title={comTitulo ? nome : undefined}>
      {iniciais(nome)}
    </div>
  )
}

/** Avatar + nome + linha secundária (email, cargo…). */
export function Pessoa({ nome, detalhe, sufixo }: { nome: string; detalhe?: string | null; sufixo?: string }) {
  return (
    <div className="pessoa">
      <Avatar nome={nome} />
      <div>
        {nome}
        {sufixo && <small style={{ display: 'inline' }}> {sufixo}</small>}
        {detalhe && <small>{detalhe}</small>}
      </div>
    </div>
  )
}
