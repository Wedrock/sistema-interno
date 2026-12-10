import { useState } from 'react'

import { CabecalhoPagina } from '@/components/layout/CabecalhoPagina'
import { Pessoa } from '@/components/ui/Avatar'
import { BotaoAcao, BotaoEditar, BotaoExcluir } from '@/components/ui/BotaoAcao'
import { useConfirmar } from '@/components/ui/Confirmar'
import { Filtros, OpcoesFuncionarios } from '@/components/ui/Filtros'
import { RodapePaginacao } from '@/components/ui/Paginacao'
import { Painel } from '@/components/ui/Painel'
import { Tabela } from '@/components/ui/Tabela'
import { Tag } from '@/components/ui/Tag'
import { useAuth } from '@/features/auth/AuthProvider'
import { useTodosFuncionarios } from '@/hooks/useDadosBase'
import { useDebounce } from '@/hooks/useDebounce'
import { useFiltros } from '@/hooks/useFiltros'
import { useMutacao } from '@/hooks/useMutacao'
import { POR_PAGINA, STATUS_PERIFERICO } from '@/lib/status'
import type { Periferico, StatusPeriferico } from '@/types/api'

import {
  CHAVES_PERIFERICOS,
  perifericosApi,
  TIPOS_SUGERIDOS,
  useContagemPorStatus,
  usePerifericos,
  type FiltrosPerifericos,
} from './api'
import { EntregarForm } from './EntregarForm'
import { PerifericoForm } from './PerifericoForm'

const SEM_RESPONSAVEL = '__sem'

export function PerifericosPage() {
  const { ehAdmin } = useAuth()
  const confirmar = useConfirmar()
  const { funcionarios } = useTodosFuncionarios()
  const [editando, setEditando] = useState<Periferico | null | undefined>(undefined)
  const [entregando, setEntregando] = useState<Periferico | null>(null)

  const { filtros, mudar, limpar, pagina, setPagina } = useFiltros({ busca: '', tipo: '', status: '', responsavel: '' })
  const busca = useDebounce(filtros.busca.trim())
  const tipo = useDebounce(filtros.tipo.trim())
  const filtrosApi: FiltrosPerifericos = {
    busca,
    tipo,
    status: filtros.status,
    semResponsavel: filtros.responsavel === SEM_RESPONSAVEL ? 'true' : undefined,
    funcionarioId: filtros.responsavel && filtros.responsavel !== SEM_RESPONSAVEL ? filtros.responsavel : undefined,
  }
  const { data: resultado, isLoading } = usePerifericos(filtrosApi, pagina, POR_PAGINA)
  const { data: contagem } = useContagemPorStatus()

  const devolver = useMutacao(perifericosApi.devolver, { invalidar: CHAVES_PERIFERICOS, sucesso: 'Periférico devolvido ao estoque' })
  const excluir = useMutacao(perifericosApi.excluir, { invalidar: CHAVES_PERIFERICOS, sucesso: 'Periférico excluído' })

  const identificacao = (p: Periferico) => `${p.tipo}${p.patrimonio ? ` (${p.patrimonio})` : ''}`

  const pedirDevolucao = (p: Periferico) =>
    confirmar({
      titulo: 'Devolver periférico',
      botao: 'Devolver',
      texto: `Registrar a devolução de ${identificacao(p)}, que está com ${p.funcionario?.nome}? Ele volta para o estoque como disponível.`,
      acao: () => devolver.mutateAsync(p.id),
    })

  const pedirExclusao = (p: Periferico) =>
    confirmar({
      texto: `Excluir ${identificacao(p)} do inventário? Para itens que saíram de uso, prefira o status “Descartado”.`,
      acao: () => excluir.mutateAsync(p.id),
    })

  return (
    <>
      <CabecalhoPagina titulo="Periféricos" acao={ehAdmin && { texto: 'Novo periférico', onClick: () => setEditando(null) }} />
      <main>
        <section className="mini-kpis">
          {(Object.entries(STATUS_PERIFERICO) as [StatusPeriferico, { rotulo: string }][]).map(([k, v]) => (
            <div className="painel" key={k}>
              <div className="rotulo">{v.rotulo}</div>
              <div className="valor">{contagem?.[k] ?? '—'}</div>
            </div>
          ))}
        </section>

        <Painel>
          <Filtros onLimpar={limpar}>
            <input type="search" value={filtros.busca} onChange={(e) => mudar('busca', e.target.value)} placeholder="Marca, modelo, nº de série ou patrimônio…" />
            <input value={filtros.tipo} onChange={(e) => mudar('tipo', e.target.value)} list="tipos-perifericos" placeholder="Tipo (ex.: Mouse)" />
            <select value={filtros.status} onChange={(e) => mudar('status', e.target.value)}>
              <option value="">Todos os status</option>
              {Object.entries(STATUS_PERIFERICO).map(([k, v]) => <option key={k} value={k}>{v.rotulo}</option>)}
            </select>
            <select value={filtros.responsavel} onChange={(e) => mudar('responsavel', e.target.value)}>
              <option value="">Qualquer responsável</option>
              <option value={SEM_RESPONSAVEL}>Sem responsável</option>
              <OpcoesFuncionarios funcionarios={funcionarios} />
            </select>
          </Filtros>

          <Tabela
            colunas={<><th>Periférico</th><th>Nº de série</th><th>Patrimônio</th><th>Responsável</th><th>Status</th>{ehAdmin && <th />}</>}
            totalColunas={ehAdmin ? 6 : 5}
            carregando={isLoading}
            vazio="Nenhum periférico encontrado."
          >
            {resultado?.dados.map((p) => (
              <tr key={p.id}>
                <td className="texto">
                  <b>{p.tipo}</b>
                  {(p.marca || p.modelo) && <small>{[p.marca, p.modelo].filter(Boolean).join(' ')}</small>}
                </td>
                <td className="num">{p.numeroSerie ?? '—'}</td>
                <td className="num">{p.patrimonio ?? '—'}</td>
                <td>
                  {p.funcionario
                    ? <Pessoa nome={p.funcionario.nome} detalhe={p.funcionario.departamento?.nome} />
                    : <span style={{ color: 'var(--suave)' }}>—</span>}
                </td>
                <td><Tag cor={STATUS_PERIFERICO[p.status].cor}>{STATUS_PERIFERICO[p.status].rotulo}</Tag></td>
                {ehAdmin && (
                  <td className="acoes">
                    {p.funcionarioId ? (
                      <BotaoAcao icone="devolver" titulo="Devolver ao estoque" variante="neutra" onClick={() => pedirDevolucao(p)} />
                    ) : (
                      (p.status === 'DISPONIVEL' || p.status === 'EM_USO') && (
                        <BotaoAcao icone="entregar" titulo="Entregar a um funcionário" variante="verde" onClick={() => setEntregando(p)} />
                      )
                    )}
                    <BotaoEditar onClick={() => setEditando(p)} />
                    <BotaoExcluir onClick={() => pedirExclusao(p)} />
                  </td>
                )}
              </tr>
            ))}
          </Tabela>
          <RodapePaginacao resultado={resultado} onMudar={setPagina} />
        </Painel>

        <datalist id="tipos-perifericos">
          {TIPOS_SUGERIDOS.map((t) => <option key={t} value={t} />)}
        </datalist>
      </main>

      {editando !== undefined && <PerifericoForm periferico={editando} onFechar={() => setEditando(undefined)} />}
      {entregando && <EntregarForm periferico={entregando} onFechar={() => setEntregando(null)} />}
    </>
  )
}
