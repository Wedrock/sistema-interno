import { Icone } from '@/components/ui/Icone'

interface Props {
  titulo: string
  /** Botão principal (ex.: "Novo funcionário"). */
  acao?: { texto: string; onClick: () => void } | false
}

export function CabecalhoPagina({ titulo, acao }: Props) {
  return (
    <div className="cabecalho">
      <h1>{titulo}</h1>
      {acao && (
        <button className="btn primario" style={{ marginLeft: 'auto' }} onClick={acao.onClick}>
          <Icone nome="mais" />
          <span>{acao.texto}</span>
        </button>
      )}
    </div>
  )
}
