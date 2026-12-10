import type { CSSProperties, ReactNode } from 'react'

interface Props {
  titulo?: ReactNode
  subtitulo?: ReactNode
  acoes?: ReactNode
  children?: ReactNode
  style?: CSSProperties
}

/** Card padrão com cabeçalho opcional (título, subtítulo e ações à direita). */
export function Painel({ titulo, subtitulo, acoes, children, style }: Props) {
  return (
    <section className="painel" style={style}>
      {(titulo || acoes) && (
        <div className="painel-cab">
          <div>
            {titulo && <h2>{titulo}</h2>}
            {subtitulo && <div className="sub">{subtitulo}</div>}
          </div>
          {acoes && <div className="direita">{acoes}</div>}
        </div>
      )}
      {children}
    </section>
  )
}
