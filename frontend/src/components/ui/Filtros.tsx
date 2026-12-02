import type { ReactNode } from 'react'

import type { Departamento, Funcionario } from '@/types/api'

/** Barra de filtros acima das tabelas. */
export function Filtros({ children, onLimpar, comTopo = true }: { children: ReactNode; onLimpar?: () => void; comTopo?: boolean }) {
  return (
    <div className="filtros" style={comTopo ? { paddingTop: 16 } : undefined}>
      {children}
      {onLimpar && <button className="btn limpar" onClick={onLimpar}>Limpar filtros</button>}
    </div>
  )
}

/** Par de datas "De … até …". */
export function FiltroPeriodo({ rotulo = ['De', 'até'], de, ate, onMudar }: {
  rotulo?: [string, string]
  de: string
  ate: string
  onMudar: (campo: 'de' | 'ate', valor: string) => void
}) {
  return (
    <div className="periodo">
      {rotulo[0]} <input type="date" value={de} onChange={(e) => onMudar('de', e.target.value)} />
      {rotulo[1]} <input type="date" value={ate} onChange={(e) => onMudar('ate', e.target.value)} />
    </div>
  )
}

export function OpcoesDepartamentos({ departamentos }: { departamentos: Departamento[] }) {
  return departamentos.map((d) => <option key={d.id} value={d.id}>{d.nome}</option>)
}

/** Funcionários em ordem alfabética, marcando inativos. */
export function OpcoesFuncionarios({ funcionarios, soAtivos = false }: { funcionarios: Funcionario[]; soAtivos?: boolean }) {
  return [...funcionarios]
    .filter((f) => !soAtivos || f.ativo)
    .sort((a, b) => a.nome.localeCompare(b.nome))
    .map((f) => (
      <option key={f.id} value={f.id}>
        {f.nome}
        {f.ativo ? '' : ' (inativo)'}
      </option>
    ))
}
