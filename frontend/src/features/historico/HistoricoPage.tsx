import { keepPreviousData, useQuery } from '@tanstack/react-query'

import { CabecalhoPagina } from '@/components/layout/CabecalhoPagina'
import { Pessoa } from '@/components/ui/Avatar'
import { FiltroPeriodo, Filtros } from '@/components/ui/Filtros'
import { RodapePaginacao } from '@/components/ui/Paginacao'
import { Painel } from '@/components/ui/Painel'
import { Tabela } from '@/components/ui/Tabela'
import { Tag } from '@/components/ui/Tag'
import { useUsuarios } from '@/features/usuarios/api'
import { useNomes } from '@/hooks/useDadosBase'
import { useFiltros } from '@/hooks/useFiltros'
import { api, qs } from '@/lib/api'
import { fimDoDia, inicioDoDia } from '@/lib/datas'
import { dataHora } from '@/lib/formato'
import type { CorTag } from '@/lib/status'
import type { Paginado, RegistroHistorico } from '@/types/api'

const ACOES: Record<string, { rotulo: string; cor: CorTag; filtro: string }> = {
  CRIAR: { rotulo: 'Criou', cor: 'verde', filtro: 'Criar' },
  ATUALIZAR: { rotulo: 'Alterou', cor: 'azul', filtro: 'Atualizar' },
  EXCLUIR: { rotulo: 'Excluiu', cor: 'vermelho', filtro: 'Excluir' },
  LOGIN: { rotulo: 'Entrou', cor: 'cinza', filtro: 'Login' },
  STATUS: { rotulo: 'Mudou status', cor: 'amarelo', filtro: 'Mudança de status' },
  ATRIBUIR: { rotulo: 'Entregou', cor: 'azul', filtro: 'Atribuir' },
  DEVOLVER: { rotulo: 'Recebeu de volta', cor: 'amarelo', filtro: 'Devolver' },
  ANEXOS: { rotulo: 'Anexou arquivo', cor: 'verde', filtro: 'Anexar arquivo' },
  EXCLUIR_ANEXOS: { rotulo: 'Removeu anexo', cor: 'vermelho', filtro: 'Remover anexo' },
}

const ENTIDADES: Record<string, { rotulo: string; plural: string }> = {
  funcionario: { rotulo: 'Funcionário', plural: 'Funcionários' },
  departamento: { rotulo: 'Departamento', plural: 'Departamentos' },
  atividade: { rotulo: 'Atividade', plural: 'Atividades' },
  atestado: { rotulo: 'Atestado', plural: 'Atestados' },
  compra: { rotulo: 'Compra', plural: 'Compras' },
  periferico: { rotulo: 'Periférico', plural: 'Periféricos' },
  usuario: { rotulo: 'Usuário', plural: 'Usuários' },
}

export function HistoricoPage() {
  const { data: usuarios = [] } = useUsuarios()
  const { filtros, mudar, limpar, pagina, setPagina } = useFiltros({ entidade: '', acao: '', usuarioId: '', de: '', ate: '' })

  const params = { ...filtros, de: inicioDoDia(filtros.de), ate: fimDoDia(filtros.ate), pagina, porPagina: 20 }
  const { data: resultado, isLoading } = useQuery({
    queryKey: ['historico', params],
    queryFn: () => api.get<Paginado<RegistroHistorico>>('/historico' + qs(params)),
    placeholderData: keepPreviousData,
  })

  return (
    <>
      <CabecalhoPagina titulo="Histórico" />
      <main>
        <Painel>
          <Filtros onLimpar={limpar}>
            <select value={filtros.entidade} onChange={(e) => mudar('entidade', e.target.value)}>
              <option value="">Tudo</option>
              {Object.entries(ENTIDADES).map(([k, v]) => <option key={k} value={k}>{v.plural}</option>)}
            </select>
            <select value={filtros.acao} onChange={(e) => mudar('acao', e.target.value)}>
              <option value="">Todas as ações</option>
              {Object.entries(ACOES).map(([k, v]) => <option key={k} value={k}>{v.filtro}</option>)}
            </select>
            <select value={filtros.usuarioId} onChange={(e) => mudar('usuarioId', e.target.value)}>
              <option value="">Todos os usuários</option>
              {usuarios.map((u) => <option key={u.id} value={u.id}>{u.nome}</option>)}
            </select>
            <FiltroPeriodo de={filtros.de} ate={filtros.ate} onMudar={mudar} />
          </Filtros>

          <Tabela
            colunas={<><th>Quando</th><th>Usuário</th><th>Ação</th><th>Onde</th><th>Detalhes</th></>}
            totalColunas={5}
            carregando={isLoading}
            vazio="Nenhum registro encontrado."
          >
            {resultado?.dados.map((h) => {
              const acao = ACOES[h.acao] ?? { rotulo: h.acao, cor: 'cinza' }
              return (
                <tr key={h.id}>
                  <td className="num">{dataHora(h.criadoEm)}</td>
                  <td>{h.usuario ? <Pessoa nome={h.usuario.nome} detalhe={h.usuario.email} /> : <span style={{ color: 'var(--suave)' }}>Sistema</span>}</td>
                  <td><Tag cor={acao.cor}>{acao.rotulo}</Tag></td>
                  <td>
                    {ENTIDADES[h.entidade]?.rotulo ?? h.entidade}
                    {h.entidadeId && (
                      <>
                        <br />
                        <small style={{ color: 'var(--suave)' }} title={h.entidadeId}>#{h.entidadeId.slice(0, 8)}</small>
                      </>
                    )}
                  </td>
                  <td className="detalhes" title={h.detalhes ? JSON.stringify(h.detalhes, null, 1) : ''}>
                    <ResumoDetalhes detalhes={h.detalhes} />
                  </td>
                </tr>
              )
            })}
          </Tabela>
          <RodapePaginacao resultado={resultado} onMudar={setPagina} />
        </Painel>
      </main>
    </>
  )
}

/** Mostra "Campo: valor · Campo: valor", traduzindo ids para nomes. */
function ResumoDetalhes({ detalhes }: { detalhes: Record<string, unknown> | null }) {
  const { nomeDep, nomeFunc } = useNomes()
  if (!detalhes || typeof detalhes !== 'object') return '—'

  const legiveis: Record<string, [string, (id: string) => string]> = {
    departamentoId: ['Departamento', nomeDep],
    funcionarioId: ['Funcionário', nomeFunc],
    solicitanteId: ['Solicitante', nomeFunc],
  }

  const itens = Object.entries(detalhes).map(([chave, v]) => {
    const [rotulo, traduzir] = legiveis[chave] ?? [chave]
    const valor =
      v === null ? 'vazio' : traduzir ? traduzir(String(v)) : typeof v === 'object' ? JSON.stringify(v) : String(v)
    return { rotulo, valor: valor.length > 60 ? valor.slice(0, 57) + '…' : valor }
  })
  if (!itens.length) return '—'

  return itens.map((x, i) => (
    <span key={x.rotulo} style={{ color: 'inherit' }}>
      {i > 0 && ' · '}
      {x.rotulo}: <span>{x.valor}</span>
    </span>
  ))
}
