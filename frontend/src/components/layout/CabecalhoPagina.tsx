import { Icone } from '@/components/ui/Icone'

interface Props {
  titulo: string
  /** Botão principal (ex.: "Novo funcionário"). */
  acao?: { texto: string; onClick: () => void } | false
}

export function CabecalhoPagina({ titulo, acao }: Props) {
  return (
    <div className="cabecalho">
      <div>
        <h1>{titulo}</h1>
        <div className="migalha">Início / <span>{titulo}</span></div>
      </div>
      {acao && (
        <button className="btn primario" onClick={acao.onClick}>
          <Icone nome="mais" />
          <span>{acao.texto}</span>
        </button>
      )}
    </div>
  )
}
