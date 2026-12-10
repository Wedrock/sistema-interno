import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'

import { CabecalhoPagina } from '@/components/layout/CabecalhoPagina'
import { Pessoa } from '@/components/ui/Avatar'
import { BotaoEditar, BotaoExcluir } from '@/components/ui/BotaoAcao'
import { useConfirmar } from '@/components/ui/Confirmar'
import { FiltroPeriodo, Filtros, OpcoesDepartamentos } from '@/components/ui/Filtros'
import { Icone } from '@/components/ui/Icone'
import { RodapePaginacao } from '@/components/ui/Paginacao'
import { Painel } from '@/components/ui/Painel'
import { Tabela } from '@/components/ui/Tabela'
import { TagAtivo } from '@/components/ui/Tag'
import { useAuth } from '@/features/auth/AuthProvider'
import { useDepartamentos, useTodosFuncionarios } from '@/hooks/useDadosBase'
import { useFiltros } from '@/hooks/useFiltros'
import { useMutacao } from '@/hooks/useMutacao'
import { buscarTodos } from '@/lib/api'
import { baixarCsv } from '@/lib/csv'
import { fimDoDia, inicioDoDia } from '@/lib/datas'
import { data, moeda } from '@/lib/formato'
import { POR_PAGINA } from '@/lib/status'
import { toast } from '@/lib/toast'
import type { Funcionario } from '@/types/api'

import { funcionariosApi, useFuncionariosPaginados, type FiltrosFuncionarios } from './api'
import { FuncionarioForm } from './FuncionarioForm'

type Ordenacao = Pick<FiltrosFuncionarios, 'ordenarPor' | 'ordem'>

export function FuncionariosPage() {
  const { ehAdmin } = useAuth()
  const confirmar = useConfirmar()
  const [params] = useSearchParams()
  const { departamentos } = useDepartamentos()
  const { funcionarios: todos } = useTodosFuncionarios()

  const { filtros, mudar, limpar, pagina, setPagina } = useFiltros({ departamentoId: '', ativo: '', de: '', ate: '' })
  const [ordenacao, setOrdenacao] = useState<Ordenacao>({ ordenarPor: 'nome', ordem: 'asc' })
  const [editando, setEditando] = useState<Funcionario | null | undefined>(undefined) // undefined = fechado

  const filtrosApi: FiltrosFuncionarios = {
    busca: params.get('busca') ?? '',
    departamentoId: filtros.departamentoId,
    ativo: filtros.ativo,
    admissaoDe: inicioDoDia(filtros.de),
    admissaoAte: fimDoDia(filtros.ate),
    ...ordenacao,
  }
  const { data: resultado, isLoading } = useFuncionariosPaginados(filtrosApi, pagina, POR_PAGINA)

  const excluir = useMutacao(funcionariosApi.excluir, { invalidar: [['funcionarios']], sucesso: 'Funcionário excluído' })

  const ordenar = (campo: string) => {
    setOrdenacao((o) => ({ ordenarPor: campo, ordem: o.ordenarPor === campo && o.ordem === 'asc' ? 'desc' : 'asc' }))
    setPagina(1)
  }

  const abrirNovo = () => {
    if (!departamentos.length) return toast.erro('Cadastre um departamento antes')
    setEditando(null)
  }

  const pedirExclusao = (f: Funcionario) =>
    confirmar({
      texto: `Excluir ${f.nome}? Atividades registradas por essa pessoa também serão apagadas. Essa ação não pode ser desfeita.`,
      acao: () => excluir.mutateAsync(f.id),
    })

  const exportar = async () => {
    try {
      const lista = await buscarTodos<Funcionario>('/funcionarios', { ...filtrosApi })
      baixarCsv('funcionarios.csv', [
        ['Nome', 'Email', 'Cargo', 'Departamento', 'Salario', 'Admissao', 'Ativo'],
        ...lista.map((f) => [f.nome, f.email, f.cargo, f.departamento?.nome ?? '', f.salario, f.dataAdmissao.slice(0, 10), f.ativo ? 'sim' : 'nao']),
      ])
    } catch (e) {
      toast.erro((e as Error).message)
    }
  }

  const colunaOrdenavel = (campo: string, rotulo: string) => (
    <th className="ordenavel" onClick={() => ordenar(campo)}>
      {rotulo}
      <span className="seta">{ordenacao.ordenarPor === campo ? (ordenacao.ordem === 'asc' ? '▲' : '▼') : '↕'}</span>
    </th>
  )

  return (
    <>
      <CabecalhoPagina titulo="Funcionários" acao={ehAdmin && { texto: 'Novo funcionário', onClick: abrirNovo }} />
      <main>
        <Painel
          titulo="Funcionários"
          subtitulo={`${todos.length} cadastrado(s)`}
          acoes={<button className="btn" onClick={exportar}><Icone nome="baixar" />Exportar CSV</button>}
        >
          <Filtros comTopo={false}>
            <select value={filtros.departamentoId} onChange={(e) => mudar('departamentoId', e.target.value)}>
              <option value="">Todos os departamentos</option>
              <OpcoesDepartamentos departamentos={departamentos} />
            </select>
            <select value={filtros.ativo} onChange={(e) => mudar('ativo', e.target.value)}>
              <option value="">Todos os status</option>
              <option value="true">Ativos</option>
              <option value="false">Inativos</option>
            </select>
            <FiltroPeriodo rotulo={['Admitidos entre', 'e']} de={filtros.de} ate={filtros.ate} onMudar={mudar} />
            {(filtros.departamentoId || filtros.ativo || filtros.de || filtros.ate) && (
              <button className="btn limpar" onClick={limpar}>Limpar filtros</button>
            )}
          </Filtros>

          <Tabela
            colunas={
              <>
                {colunaOrdenavel('nome', 'Funcionário')}
                {colunaOrdenavel('cargo', 'Cargo')}
                <th>Departamento</th>
                {colunaOrdenavel('salario', 'Salário')}
                {colunaOrdenavel('dataAdmissao', 'Admissão')}
                <th>Status</th>
                {ehAdmin && <th />}
              </>
            }
            totalColunas={ehAdmin ? 7 : 6}
            carregando={isLoading}
            vazio={todos.length ? 'Nenhum funcionário encontrado com esses filtros' : 'Nenhum funcionário cadastrado ainda.'}
          >
            {resultado?.dados.map((f) => (
              <tr key={f.id}>
                <td><Pessoa nome={f.nome} detalhe={f.email} /></td>
                <td>{f.cargo}</td>
                <td>{f.departamento?.nome ?? '—'}</td>
                <td className="num">{moeda(f.salario)}</td>
                <td className="num">{data(f.dataAdmissao)}</td>
                <td><TagAtivo ativo={f.ativo} /></td>
                {ehAdmin && (
                  <td className="acoes">
                    <BotaoEditar onClick={() => setEditando(f)} />
                    <BotaoExcluir onClick={() => pedirExclusao(f)} />
                  </td>
                )}
              </tr>
            ))}
          </Tabela>
          <RodapePaginacao resultado={resultado} onMudar={setPagina} />
        </Painel>
      </main>

      {editando !== undefined && <FuncionarioForm funcionario={editando} onFechar={() => setEditando(undefined)} />}
    </>
  )
}
