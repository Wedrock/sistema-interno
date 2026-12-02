// Cálculos do dashboard a partir da lista de funcionários (funções puras).

import type { Departamento, Funcionario } from '@/types/api'

export interface DepartamentoComEquipe extends Departamento {
  total: number
  ativos: number
  folha: number
  pessoas: Funcionario[]
}

/** Departamentos com contagem de pessoas e folha, do maior para o menor. */
export function contagemPorDepartamento(departamentos: Departamento[], funcionarios: Funcionario[]): DepartamentoComEquipe[] {
  return departamentos
    .map((d) => {
      const pessoas = funcionarios.filter((f) => f.departamentoId === d.id)
      const ativos = pessoas.filter((f) => f.ativo)
      return {
        ...d,
        total: pessoas.length,
        ativos: ativos.length,
        folha: ativos.reduce((s, f) => s + Number(f.salario), 0),
        pessoas,
      }
    })
    .sort((a, b) => b.total - a.total)
}

export interface MesAdmissoes {
  ano: number
  mes: number
  total: number
}

/** Admissões por mês nos últimos `quantidade` meses + médias do período. */
export function admissoesPorMes(funcionarios: Funcionario[], quantidade: number) {
  const hoje = new Date()
  const meses: MesAdmissoes[] = []
  for (let i = quantidade - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(hoje.getFullYear(), hoje.getMonth() - i, 1))
    meses.push({ ano: d.getUTCFullYear(), mes: d.getUTCMonth(), total: 0 })
  }

  const salarios: number[] = []
  let tempoTotal = 0
  for (const f of funcionarios) {
    const d = new Date(f.dataAdmissao)
    const m = meses.find((x) => x.ano === d.getUTCFullYear() && x.mes === d.getUTCMonth())
    if (m) {
      m.total++
      salarios.push(Number(f.salario))
    }
    tempoTotal += hoje.getTime() - d.getTime()
  }

  const totalPeriodo = meses.reduce((s, m) => s + m.total, 0)
  const salarioMedio = salarios.length ? salarios.reduce((a, b) => a + b, 0) / salarios.length : null

  let tempoMedio = '—'
  if (funcionarios.length) {
    const m = tempoTotal / funcionarios.length / (1000 * 60 * 60 * 24 * 30.44)
    tempoMedio = m >= 12 ? `${(m / 12).toFixed(1).replace('.', ',')} anos` : `${Math.max(0, Math.round(m))} meses`
  }

  return { meses, totalPeriodo, salarioMedio, tempoMedio }
}
