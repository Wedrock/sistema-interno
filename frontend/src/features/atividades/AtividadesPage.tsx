import { useState } from 'react'

import { CabecalhoPagina } from '@/components/layout/CabecalhoPagina'
import { Avatar, Pessoa } from '@/components/ui/Avatar'
import { BotaoEditar, BotaoExcluir } from '@/components/ui/BotaoAcao'
import { useConfirmar } from '@/components/ui/Confirmar'
import { FiltroPeriodo, Filtros, OpcoesDepartamentos, OpcoesFuncionarios } from '@/components/ui/Filtros'
import { RodapePaginacao } from '@/components/ui/Paginacao'
import { Painel } from '@/components/ui/Painel'
import { Tabela } from '@/components/ui/Tabela'
import { useAuth } from '@/features/auth/AuthProvider'
import { useDepartamentos, useTodosFuncionarios } from '@/hooks/useDadosBase'
import { useDebounce } from '@/hooks/useDebounce'
import { useFiltros } from '@/hooks/useFiltros'
import { useMutacao } from '@/hooks/useMutacao'
import { fimDoDia, inicioDoDia } from '@/lib/datas'
import { dataHora, duracao } from '@/lib/formato'
import { POR_PAGINA } from '@/lib/status'
import { toast } from '@/lib/toast'
import type { Atividade } from '@/types/api'

import { atividadesApi, CHAVES_ATIVIDADES, useAtividades, useResumoAtividades, type FiltrosAtividades } from './api'
import { AtividadeForm } from './AtividadeForm'

export function AtividadesPage() {
  const { usuario, ehAdmin } = useAuth()
  const confirmar = useConfirmar()
  const { departamentos } = useDepartamentos()
  const { funcionarios } = useTodosFuncionarios()
  const [editando, setEditando] = useState<Atividade | null | undefined>(undefined)

  const { filtros, mudar, limpar, pagina, setPagina } = useFiltros({ busca: '', funcionarioId: '', departamentoId: '', de: '', ate: '' })
  const busca = useDebounce(filtros.busca.trim())
  const filtrosApi: FiltrosAtividades = {
    busca,
    funcionarioId: filtros.funcionarioId,
    departamentoId: filtros.departamentoId,
    de: inicioDoDia(filtros.de),
    ate: fimDoDia(filtros.ate),
  }
  const { data: resultado, isLoading } = useAtividades(filtrosApi, pagina, POR_PAGINA)
  const { data: resumo = [] } = useResumoAtividades(filtrosApi)

  const excluir = useMutacao(atividadesApi.excluir, { invalidar: CHAVES_ATIVIDADES, sucesso: 'Atividade excluída' })

  // Usuário comum só edita as próprias atividades
  const podeEditar = (a: Atividade) => ehAdmin || a.funcionarioId === usuario?.funcionarioId

  const abrirNovo = () => {
    if (!ehAdmin && !usuario?.funcionarioId) {
      return toast.erro('Seu usuário não está vinculado a um funcionário. Peça ao administrador.')
    }
    setEditando(null)
  }

  const totalMinutos = resumo.reduce((s, x) => s + x.totalMinutos, 0)

  return (
    <>
      <CabecalhoPagina titulo="Atividades" acao={{ texto: 'Registrar atividade', onClick: abrirNovo }} />
      <main>
        <Painel
          titulo="Quem fez o quê"
          subtitulo={
            resumo.length
              ? `${resultado?.total ?? 0} atividade(s) · ${duracao(totalMinutos)} registradas no período filtrado`
              : 'Atividades e horas por pessoa no período filtrado'
          }
          style={{ marginBottom: 18 }}
        >
          <div className="ranking-pessoas">
            {resumo.length ? (
              resumo.slice(0, 12).map((x) => (
                <div className="item" key={x.funcionarioId}>
                  <Avatar nome={x.funcionario?.nome ?? '?'} />
                  <div>{x.funcionario?.nome ?? '—'}<small>{x.funcionario?.cargo}</small></div>
                  <b>{x.quantidade}<small> ativ.</small><br /><small>{duracao(x.totalMinutos)}</small></b>
                </div>
              ))
            ) : (
              <div style={{ color: 'var(--suave)' }}>Nenhuma atividade no período.</div>
            )}
          </div>
        </Painel>

        <Painel>
          <Filtros onLimpar={limpar}>
            <input type="search" value={filtros.busca} onChange={(e) => mudar('busca', e.target.value)} placeholder="Buscar no título ou descrição…" />
            <select value={filtros.funcionarioId} onChange={(e) => mudar('funcionarioId', e.target.value)}>
              <option value="">Todos os funcionários</option>
              <OpcoesFuncionarios funcionarios={funcionarios} />
            </select>
            <select value={filtros.departamentoId} onChange={(e) => mudar('departamentoId', e.target.value)}>
              <option value="">Todos os departamentos</option>
              <OpcoesDepartamentos departamentos={departamentos} />
            </select>
            <FiltroPeriodo de={filtros.de} ate={filtros.ate} onMudar={mudar} />
          </Filtros>

          <Tabela
            colunas={<><th>Data</th><th>Funcionário</th><th>Atividade</th><th>Duração</th><th /></>}
            totalColunas={5}
            carregando={isLoading}
            vazio="Nenhuma atividade encontrada. Use “Registrar atividade” para lançar o que foi feito."
          >
            {resultado?.dados.map((a) => (
              <tr key={a.id}>
                <td className="num">{dataHora(a.data)}</td>
                <td><Pessoa nome={a.funcionario.nome} detalhe={a.funcionario.cargo} /></td>
                <td className="texto">{a.titulo}{a.descricao && <small>{a.descricao}</small>}</td>
                <td className="num">{duracao(a.duracaoMinutos)}</td>
                <td className="acoes">
                  {podeEditar(a) && (
                    <>
                      <BotaoEditar onClick={() => setEditando(a)} />
                      <BotaoExcluir onClick={() => confirmar({ texto: `Excluir a atividade “${a.titulo}”?`, acao: () => excluir.mutateAsync(a.id) })} />
                    </>
                  )}
                </td>
              </tr>
            ))}
          </Tabela>
          <RodapePaginacao resultado={resultado} onMudar={setPagina} />
        </Painel>
      </main>

      {editando !== undefined && (
        <AtividadeForm atividade={editando} funcionarioSugerido={filtros.funcionarioId} onFechar={() => setEditando(undefined)} />
      )}
    </>
  )
}
