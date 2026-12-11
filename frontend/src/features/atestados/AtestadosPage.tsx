import { useState } from 'react'

import { CabecalhoPagina } from '@/components/layout/CabecalhoPagina'
import { Pessoa } from '@/components/ui/Avatar'
import { BotaoEditar, BotaoExcluir } from '@/components/ui/BotaoAcao'
import { useConfirmar } from '@/components/ui/Confirmar'
import { FiltroPeriodo, Filtros, OpcoesFuncionarios } from '@/components/ui/Filtros'
import { RodapePaginacao } from '@/components/ui/Paginacao'
import { Painel } from '@/components/ui/Painel'
import { Tabela } from '@/components/ui/Tabela'
import { Tag } from '@/components/ui/Tag'
import { useAuth } from '@/features/auth/AuthProvider'
import { useTodosFuncionarios } from '@/hooks/useDadosBase'
import { useFiltros } from '@/hooks/useFiltros'
import { useMutacao } from '@/hooks/useMutacao'
import { hojeISO } from '@/lib/datas'
import { data } from '@/lib/formato'
import { POR_PAGINA } from '@/lib/status'
import { toast } from '@/lib/toast'
import type { Atestado } from '@/types/api'

import { atestadosApi, CHAVES_ATESTADOS, diaISO, diasAtestado, useAtestados } from './api'
import { LinkAnexo } from './Anexos'
import { AtestadoForm } from './AtestadoForm'

function TagSituacao({ atestado }: { atestado: Atestado }) {
  const hoje = hojeISO()
  if (diaISO(atestado.dataInicio) > hoje) return <Tag cor="azul">Agendado</Tag>
  if (diaISO(atestado.dataFim) < hoje) return <Tag cor="cinza">Encerrado</Tag>
  return <Tag cor="amarelo">Afastado</Tag>
}

export function AtestadosPage() {
  const { usuario, ehAdmin } = useAuth()
  const confirmar = useConfirmar()
  const { funcionarios } = useTodosFuncionarios()
  const [editando, setEditando] = useState<Atestado | null | undefined>(undefined)

  const { filtros, mudar, limpar, pagina, setPagina } = useFiltros({ funcionarioId: '', de: '', ate: '' })
  const { data: resultado, isLoading } = useAtestados(
    { funcionarioId: filtros.funcionarioId, de: filtros.de || undefined, ate: filtros.ate || undefined },
    pagina,
    POR_PAGINA,
  )

  const excluir = useMutacao(atestadosApi.excluir, { invalidar: CHAVES_ATESTADOS, sucesso: 'Atestado excluído' })

  // Qualquer usuário registra o próprio atestado; editar e excluir continua só com o admin
  const abrirNovo = () => {
    if (!ehAdmin && !usuario?.funcionarioId) {
      return toast.erro('Seu usuário não está vinculado a um funcionário. Peça ao administrador.')
    }
    setEditando(null)
  }

  return (
    <>
      <CabecalhoPagina titulo="Atestados" acao={{ texto: 'Registrar atestado', onClick: abrirNovo }} />
      <main>
        <Painel>
          <Filtros onLimpar={limpar}>
            <select value={filtros.funcionarioId} onChange={(e) => mudar('funcionarioId', e.target.value)}>
              <option value="">Todos os funcionários</option>
              <OpcoesFuncionarios funcionarios={funcionarios} />
            </select>
            <FiltroPeriodo de={filtros.de} ate={filtros.ate} onMudar={mudar} />
          </Filtros>

          <Tabela
            colunas={<><th>Funcionário</th><th>Período</th><th>Dias</th><th>Motivo</th><th>Comprovante</th><th>Situação</th><th /></>}
            totalColunas={7}
            carregando={isLoading}
            vazio="Nenhum atestado encontrado. Use “Registrar atestado” para lançar um."
          >
            {resultado?.dados.map((a) => (
              <tr key={a.id}>
                <td><Pessoa nome={a.funcionario.nome} detalhe={a.funcionario.departamento?.nome} /></td>
                <td className="num">{data(a.dataInicio)} – {data(a.dataFim)}</td>
                <td className="num">{diasAtestado(a)}</td>
                <td className="texto">
                  {a.motivo ?? '—'}{a.cid && <small>CID {a.cid}</small>}
                  {a.observacoes && <small>{a.observacoes}</small>}
                </td>
                <td>
                  {a.anexos.length ? (
                    <div className="anexos-celula">
                      {a.anexos.map((x) => <LinkAnexo key={x.id} atestadoId={a.id} anexo={x} />)}
                    </div>
                  ) : '—'}
                </td>
                <td><TagSituacao atestado={a} /></td>
                <td className="acoes">
                  {ehAdmin && (
                    <>
                      <BotaoEditar onClick={() => setEditando(a)} />
                      <BotaoExcluir
                        onClick={() =>
                          confirmar({ texto: `Excluir o atestado de ${a.funcionario.nome} (${data(a.dataInicio)})?`, acao: () => excluir.mutateAsync(a.id) })
                        }
                      />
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
        <AtestadoForm atestado={editando} funcionarioSugerido={filtros.funcionarioId} onFechar={() => setEditando(undefined)} />
      )}
    </>
  )
}
