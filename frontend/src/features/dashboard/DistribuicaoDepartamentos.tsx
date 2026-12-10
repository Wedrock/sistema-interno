import { Painel } from '@/components/ui/Painel'
import { CORES } from '@/lib/cores'

import type { DepartamentoComEquipe } from '@/lib/estatisticas'

const RAIO = 15.915 // circunferência = 100, facilita usar porcentagens

export function DistribuicaoDepartamentos({ departamentos, total }: { departamentos: DepartamentoComEquipe[]; total: number }) {
  const fatias = departamentos.filter((d) => d.total)
  const cor = (i: number) => CORES[i % CORES.length]

  // Cada fatia começa onde a anterior terminou (25 = topo do círculo)
  const pcts = fatias.map((d) => (d.total / total) * 100)
  const arcos = fatias.map((d, i) => {
    const pct = pcts[i]
    const deslocamento = 25 - pcts.slice(0, i).reduce((a, b) => a + b, 0)
    return (
      <circle key={d.id} cx={21} cy={21} r={RAIO} fill="none" stroke={cor(i)} strokeWidth={5}
        strokeDasharray={`${pct} ${100 - pct}`} strokeDashoffset={deslocamento}>
        <title>{`${d.nome}: ${d.total}`}</title>
      </circle>
    )
  })

  return (
    <Painel titulo="Pessoas por departamento" subtitulo="Distribuição do quadro">
      <div className="painel-corpo">
        <div className="donut-wrap">
          <svg width={130} height={130} viewBox="0 0 42 42">
            <circle cx={21} cy={21} r={RAIO} fill="none" stroke="var(--painel-2)" strokeWidth={5} />
            {arcos}
            <text x={21} y={21} textAnchor="middle" fontSize={8} fontWeight={700} fill="var(--texto)">{total}</text>
            <text x={21} y={27} textAnchor="middle" fontSize={3.2} fill="var(--suave)">pessoas</text>
          </svg>
          <div className="legenda">
            {fatias.length
              ? fatias.slice(0, 6).map((d, i) => <div key={d.id}><i style={{ background: cor(i) }} />{d.nome}</div>)
              : <div style={{ color: 'var(--suave)' }}>Sem dados ainda</div>}
          </div>
        </div>

        <ul className="rank">
          {departamentos.length ? (
            departamentos.slice(0, 5).map((d, i) => {
              const pct = total ? Math.round((d.total / total) * 100) : 0
              return (
                <li key={d.id}>
                  <div className="topo-rank">{d.nome}<span>{d.total} · {pct}%</span></div>
                  <div className="barra-prog" style={{ margin: 0 }}>
                    <i style={{ width: `${pct}%`, background: d.total ? cor(i) : 'transparent' }} />
                  </div>
                </li>
              )
            })
          ) : (
            <li style={{ color: 'var(--suave)' }}>Cadastre um departamento para começar</li>
          )}
        </ul>
      </div>
    </Painel>
  )
}
