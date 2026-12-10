import { Link } from 'react-router-dom'

import { CabecalhoPagina } from '@/components/layout/CabecalhoPagina'
import { Pessoa } from '@/components/ui/Avatar'
import { Painel } from '@/components/ui/Painel'
import { Tabela } from '@/components/ui/Tabela'
import { TagAtivo } from '@/components/ui/Tag'
import { useDepartamentos, useTodosFuncionarios } from '@/hooks/useDadosBase'
import { data, duracao, moeda, moedaCurta } from '@/lib/formato'

import { DistribuicaoDepartamentos } from './DistribuicaoDepartamentos'
import { contagemPorDepartamento } from '@/lib/estatisticas'
import { GraficoAdmissoes } from './GraficoAdmissoes'
import { Kpi } from './Kpi'
import { useIndicadoresOperacao } from './useIndicadoresOperacao'

export function DashboardPage() {
  const { funcionarios, isLoading } = useTodosFuncionarios()
  const { departamentos } = useDepartamentos()
  const { data: op } = useIndicadoresOperacao()

  const ativos = funcionarios.filter((f) => f.ativo)
  const folha = ativos.reduce((s, f) => s + Number(f.salario), 0)
  const media = funcionarios.length ? funcionarios.reduce((s, f) => s + Number(f.salario), 0) / funcionarios.length : 0
  const porDep = contagemPorDepartamento(departamentos, funcionarios)
  const depsSemPessoas = porDep.filter((d) => !d.total).length
  const recentes = [...funcionarios]
    .sort((a, b) => new Date(b.dataAdmissao).getTime() - new Date(a.dataAdmissao).getTime())
    .slice(0, 5)

  return (
    <>
      <CabecalhoPagina titulo="Dashboard" />
      <main>
        <section className="kpis">
          <Kpi rotulo="Funcionários" valor={funcionarios.length} icone="pessoas" cor="primaria"
            nota={<><b>{funcionarios.length - ativos.length}</b> inativo(s)</>} />
          <Kpi rotulo="Ativos" valor={ativos.length} icone="check" cor="verde"
            progresso={funcionarios.length ? (ativos.length / funcionarios.length) * 100 : 0} />
          <Kpi rotulo="Departamentos" valor={departamentos.length} icone="predio" cor="amarelo"
            nota={depsSemPessoas ? <><b>{depsSemPessoas}</b> sem funcionários</> : 'todos com equipe'} />
          <Kpi rotulo="Folha mensal (ativos)" valor={moedaCurta(folha)} dica={moeda(folha)} icone="dinheiro" cor="vermelho"
            nota={`média ${moeda(media)}`} />
        </section>

        <section className="kpis">
          <Kpi rotulo="Atividades no mês" valor={op?.atividades.quantidade ?? '—'} icone="tarefa" cor="primaria"
            nota={op && <><b>{duracao(op.atividades.minutos)}</b> registradas · {op.atividades.pessoas} pessoa(s)</>} />
          <Kpi rotulo="Compras no mês" valor={op ? moedaCurta(op.compras.gasto) : '—'} dica={op && moeda(op.compras.gasto)}
            icone="carrinho" cor="amarelo"
            nota={op && <><b>{op.compras.quantidade}</b> compra(s), sem canceladas</>} />
          <Kpi rotulo="Compras aguardando aprovação" valor={op?.pendentes.quantidade ?? '—'} icone="carrinho" cor="vermelho"
            nota={op && (op.pendentes.quantidade ? `${moeda(op.pendentes.valor)} em solicitações` : 'nada pendente')} />
          <Kpi rotulo="Periféricos em uso" valor={op?.perifericos.emUso ?? '—'} icone="monitor" cor="verde"
            nota={op && <><b>{op.perifericos.disponiveis}</b> disponível(is) em estoque</>} />
        </section>

        <section className="grade-2">
          <GraficoAdmissoes funcionarios={funcionarios} />
          <DistribuicaoDepartamentos departamentos={porDep} total={funcionarios.length} />
        </section>

        <Painel titulo="Admissões recentes" subtitulo="Últimos 5 contratados" acoes={<Link className="btn" to="/funcionarios">Ver todos</Link>}>
          <Tabela
            colunas={<><th>Funcionário</th><th>Cargo</th><th>Departamento</th><th>Admissão</th><th>Status</th></>}
            totalColunas={5}
            carregando={isLoading}
            vazio="Nenhum funcionário cadastrado ainda"
          >
            {recentes.map((f) => (
              <tr key={f.id}>
                <td><Pessoa nome={f.nome} detalhe={f.email} /></td>
                <td>{f.cargo}</td>
                <td>{f.departamento?.nome ?? '—'}</td>
                <td className="num">{data(f.dataAdmissao)}</td>
                <td><TagAtivo ativo={f.ativo} /></td>
              </tr>
            ))}
          </Tabela>
        </Painel>
      </main>
    </>
  )
}
