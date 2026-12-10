import { useRef, useState } from 'react'

import { Painel } from '@/components/ui/Painel'
import { useLargura } from '@/hooks/useLargura'
import { moeda } from '@/lib/formato'
import type { Funcionario } from '@/types/api'

import { admissoesPorMes } from '@/lib/estatisticas'

const PERIODOS = [6, 12, 24]
const ALTURA = 260
const PAD = { t: 14, r: 10, b: 26, l: 30 }

const rotuloMes = (ano: number, mes: number) =>
  new Date(Date.UTC(ano, mes, 1)).toLocaleDateString('pt-BR', { month: 'short', timeZone: 'UTC' }).replace('.', '')

export function GraficoAdmissoes({ funcionarios }: { funcionarios: Funcionario[] }) {
  const [quantidade, setQuantidade] = useState(12)
  const ref = useRef<SVGSVGElement>(null)
  const W = useLargura(ref)

  const { meses, totalPeriodo, salarioMedio, tempoMedio } = admissoesPorMes(funcionarios, quantidade)

  const topo = Math.ceil(Math.max(4, totalPeriodo) / 4) * 4
  const iw = W - PAD.l - PAD.r
  const ih = ALTURA - PAD.t - PAD.b
  const passo = iw / meses.length
  const larg = Math.min(28, passo * 0.55)
  const y = (v: number) => PAD.t + ih - (v / topo) * ih
  const cx = (i: number) => PAD.l + passo * i + passo / 2

  // Linha tracejada: total acumulado mês a mês
  const acumulados = meses.map((_, i) => meses.slice(0, i + 1).reduce((s, m) => s + m.total, 0))
  const linha = acumulados.map((v, i) => `${i ? 'L' : 'M'}${cx(i)},${y(v)}`).join(' ')

  return (
    <Painel
      titulo="Admissões"
      subtitulo="Funcionários contratados por mês"
      acoes={
        <div className="segmentado">
          {PERIODOS.map((p) => (
            <button key={p} className={p === quantidade ? 'ativo' : ''} onClick={() => setQuantidade(p)}>{p} meses</button>
          ))}
        </div>
      }
    >
      <div className="painel-corpo">
        <svg className="grafico" ref={ref} viewBox={`0 0 ${W} ${ALTURA}`}>
          {[0, 1, 2, 3, 4].map((i) => {
            const v = (topo / 4) * i
            return (
              <g key={i}>
                <line className="grade" x1={PAD.l} x2={W - PAD.r} y1={y(v)} y2={y(v)} />
                <text x={PAD.l - 8} y={y(v) + 4} textAnchor="end">{v}</text>
              </g>
            )
          })}
          {meses.map((m, i) => {
            const rot = rotuloMes(m.ano, m.mes)
            const h = (m.total / topo) * ih
            return (
              <g key={`${m.ano}-${m.mes}`}>
                {(meses.length <= 12 || i % 2 === 0) && <text x={cx(i)} y={ALTURA - 6} textAnchor="middle">{rot}</text>}
                <rect x={cx(i) - larg / 2} y={PAD.t + ih - h} width={larg} height={Math.max(h, 0)} rx={4} fill="var(--primaria)">
                  <title>{`${rot}/${m.ano}: ${m.total} admissão(ões)`}</title>
                </rect>
              </g>
            )
          })}
          <path d={linha} fill="none" stroke="var(--verde)" strokeWidth={2} strokeDasharray="5 4" opacity={0.8} />
          <g fontSize={11}>
            <rect x={W - PAD.r - 190} y={0} width={9} height={9} rx={2} fill="var(--primaria)" />
            <text x={W - PAD.r - 176} y={8.5}>por mês</text>
            <line x1={W - PAD.r - 115} x2={W - PAD.r - 100} y1={4.5} y2={4.5} stroke="var(--verde)" strokeWidth={2} strokeDasharray="4 3" />
            <text x={W - PAD.r - 94} y={8.5}>acumulado</text>
          </g>
        </svg>
      </div>
      <div className="resumo-linha">
        <div><b>{totalPeriodo}</b><span>Admitidos no período</span></div>
        <div><b>{salarioMedio === null ? '—' : moeda(salarioMedio)}</b><span>Salário médio</span></div>
        <div><b>{tempoMedio}</b><span>Tempo médio de casa</span></div>
      </div>
    </Painel>
  )
}
