import type { Paginado } from '@/types/api'

interface Props {
  resultado: Pick<Paginado<unknown>, 'pagina' | 'totalPaginas' | 'total' | 'porPagina'> | undefined
  onMudar: (pagina: number) => void
}

/** Rodapé da tabela: "Mostrando X–Y de Z" + botões de página. */
export function RodapePaginacao({ resultado, onMudar }: Props) {
  if (!resultado) return <div className="rodape-tabela"><span>—</span></div>

  const { pagina, totalPaginas, total, porPagina } = resultado
  const tp = Math.max(1, totalPaginas)
  const ini = (pagina - 1) * porPagina
  const numeros = [...new Set([1, tp, pagina - 1, pagina, pagina + 1])]
    .filter((n) => n >= 1 && n <= tp)
    .sort((a, b) => a - b)

  return (
    <div className="rodape-tabela">
      <span>{total ? `Mostrando ${ini + 1}–${Math.min(ini + porPagina, total)} de ${total}` : 'Nenhum resultado'}</span>
      <div className="paginacao">
        <button disabled={pagina <= 1} onClick={() => onMudar(pagina - 1)}>‹</button>
        {numeros.map((n, i) => (
          <span key={n} style={{ display: 'contents' }}>
            {i > 0 && n - numeros[i - 1] > 1 && <span className="reticencias">…</span>}
            <button className={n === pagina ? 'ativo' : ''} onClick={() => onMudar(n)}>{n}</button>
          </span>
        ))}
        <button disabled={pagina >= tp} onClick={() => onMudar(pagina + 1)}>›</button>
      </div>
    </div>
  )
}
