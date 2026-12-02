import { Icone, type NomeIcone } from './Icone'

type Variante = 'editar' | 'excluir' | 'neutra' | 'verde'

interface Props {
  icone: NomeIcone
  titulo: string
  variante: Variante
  onClick: () => void
}

/** Botão quadrado com ícone usado nas linhas de tabela e cards. */
export function BotaoAcao({ icone, titulo, variante, onClick }: Props) {
  return (
    <button type="button" className={`acao ${variante}`} title={titulo} onClick={onClick}>
      <Icone nome={icone} />
    </button>
  )
}

export const BotaoEditar = ({ onClick }: { onClick: () => void }) => (
  <BotaoAcao icone="lapis" titulo="Editar" variante="editar" onClick={onClick} />
)

export const BotaoExcluir = ({ onClick }: { onClick: () => void }) => (
  <BotaoAcao icone="lixo" titulo="Excluir" variante="excluir" onClick={onClick} />
)
