import { useState } from 'react'

import { CabecalhoPagina } from '@/components/layout/CabecalhoPagina'
import { BotaoEditar, BotaoExcluir } from '@/components/ui/BotaoAcao'
import { useConfirmar } from '@/components/ui/Confirmar'
import { FiltroPeriodo, Filtros, OpcoesDepartamentos } from '@/components/ui/Filtros'
import { RodapePaginacao } from '@/components/ui/Paginacao'
import { Painel } from '@/components/ui/Painel'
import { Tabela } from '@/components/ui/Tabela'
import { Tag } from '@/components/ui/Tag'
import { useAuth } from '@/features/auth/AuthProvider'
import { useDepartamentos } from '@/hooks/useDadosBase'
import { useDebounce } from '@/hooks/useDebounce'
import { useFiltros } from '@/hooks/useFiltros'
import { useMutacao } from '@/hooks/useMutacao'
import { fimDoDia, inicioDoDia } from '@/lib/datas'
import { data, moeda } from '@/lib/formato'
import { POR_PAGINA, STATUS_COMPRA } from '@/lib/status'
import type { Compra, ResumoCompras, StatusCompra } from '@/types/api'

import { CHAVES_COMPRAS, comprasApi, useCompras, useResumoCompras, type FiltrosCompras } from './api'
import { CompraForm } from './CompraForm'

const TODOS_STATUS = Object.entries(STATUS_COMPRA) as [StatusCompra, (typeof STATUS_COMPRA)[StatusCompra]][]

export function ComprasPage() {
  const { ehAdmin } = useAuth()
  const confirmar = useConfirmar()
  const { departamentos } = useDepartamentos()
  const [editando, setEditando] = useState<Compra | null | undefined>(undefined)

  const { filtros, mudar, limpar, pagina, setPagina } = useFiltros({ busca: '', status: '', departamentoId: '', de: '', ate: '' })
  const busca = useDebounce(filtros.busca.trim())
  const filtrosApi: FiltrosCompras = {
    busca,
    status: filtros.status,
    departamentoId: filtros.departamentoId,
    de: inicioDoDia(filtros.de),
    ate: fimDoDia(filtros.ate),
  }
  const { data: resultado, isLoading } = useCompras(filtrosApi, pagina, POR_PAGINA)
  const { data: resumo } = useResumoCompras(filtrosApi)

  const mudarStatus = useMutacao(comprasApi.mudarStatus, {
    invalidar: CHAVES_COMPRAS,
    sucesso: ({ status }) => `Compra marcada como ${STATUS_COMPRA[status].rotulo.toLowerCase()}`,
  })
  const excluir = useMutacao(comprasApi.excluir, { invalidar: CHAVES_COMPRAS, sucesso: 'Compra excluída' })

  return (
    <>
      <CabecalhoPagina titulo="Compras" acao={{ texto: 'Nova compra', onClick: () => setEditando(null) }} />
      <main>
        <ResumoPorStatus resumo={resumo} />

        <Painel>
          <Filtros onLimpar={limpar}>
            <input type="search" value={filtros.busca} onChange={(e) => mudar('busca', e.target.value)} placeholder="Descrição, fornecedor ou nota fiscal…" />
            <select value={filtros.status} onChange={(e) => mudar('status', e.target.value)}>
              <option value="">Todos os status</option>
              {TODOS_STATUS.map(([k, v]) => <option key={k} value={k}>{v.rotulo}</option>)}
            </select>
            <select value={filtros.departamentoId} onChange={(e) => mudar('departamentoId', e.target.value)}>
              <option value="">Todos os departamentos</option>
              <OpcoesDepartamentos departamentos={departamentos} />
            </select>
            <FiltroPeriodo de={filtros.de} ate={filtros.ate} onMudar={mudar} />
          </Filtros>

          <Tabela
            colunas={
              <>
                <th>Data</th><th>Compra</th><th>Departamento</th><th>Solicitante</th>
                <th>Qtd.</th><th>Unitário</th><th>Total</th><th>Status</th>
                {ehAdmin && <th />}
              </>
            }
            totalColunas={ehAdmin ? 9 : 8}
            carregando={isLoading}
            vazio="Nenhuma compra encontrada."
          >
            {resultado?.dados.map((c) => (
              <tr key={c.id}>
                <td className="num">{data(c.dataCompra)}</td>
                <td className="texto">
                  {c.descricao}
                  <small>
                    {[c.fornecedor, c.notaFiscal && `NF ${c.notaFiscal}`, c._count.perifericos > 0 && `${c._count.perifericos} periférico(s) vinculado(s)`]
                      .filter(Boolean)
                      .join(' · ')}
                  </small>
                </td>
                <td>{c.departamento?.nome ?? '—'}</td>
                <td>{c.solicitante?.nome ?? '—'}</td>
                <td className="num">{c.quantidade}</td>
                <td className="num">{moeda(c.valorUnitario)}</td>
                <td className="num"><b>{moeda(c.valorTotal)}</b></td>
                <td>
                  {ehAdmin ? (
                    <select
                      className="status-sel"
                      value={c.status}
                      disabled={mudarStatus.isPending && mudarStatus.variables?.id === c.id}
                      onChange={(e) => mudarStatus.mutate({ id: c.id, status: e.target.value as StatusCompra })}
                    >
                      {TODOS_STATUS.map(([k, v]) => <option key={k} value={k}>{v.rotulo}</option>)}
                    </select>
                  ) : (
                    <Tag cor={STATUS_COMPRA[c.status].cor}>{STATUS_COMPRA[c.status].rotulo}</Tag>
                  )}
                </td>
                {ehAdmin && (
                  <td className="acoes">
                    <BotaoEditar onClick={() => setEditando(c)} />
                    <BotaoExcluir
                      onClick={() =>
                        confirmar({ texto: `Excluir a compra “${c.descricao}” (${moeda(c.valorTotal)})?`, acao: () => excluir.mutateAsync(c.id) })
                      }
                    />
                  </td>
                )}
              </tr>
            ))}
          </Tabela>
          <RodapePaginacao resultado={resultado} onMudar={setPagina} />
        </Painel>
      </main>

      {editando !== undefined && <CompraForm compra={editando} onFechar={() => setEditando(undefined)} />}
    </>
  )
}

function ResumoPorStatus({ resumo }: { resumo: ResumoCompras | undefined }) {
  const porStatus = Object.fromEntries((resumo?.porStatus ?? []).map((s) => [s.status, s]))
  const gasto = Number(resumo?.valorTotal ?? 0) - Number(porStatus.CANCELADA?.valorTotal ?? 0)

  return (
    <section className="mini-kpis">
      <div className="painel">
        <div className="rotulo">Total (sem canceladas)</div>
        <div className="valor">{moeda(gasto)}</div>
      </div>
      {TODOS_STATUS.map(([k, v]) => (
        <div className="painel" key={k}>
          <div className="rotulo">{v.rotulo}s</div>
          <div className="valor">{porStatus[k]?.quantidade ?? 0}</div>
          <div className="rotulo">{moeda(porStatus[k]?.valorTotal ?? 0)}</div>
        </div>
      ))}
    </section>
  )
}
