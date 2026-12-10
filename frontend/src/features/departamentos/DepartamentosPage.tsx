import { useState } from 'react'

import { CabecalhoPagina } from '@/components/layout/CabecalhoPagina'
import { Avatar } from '@/components/ui/Avatar'
import { BotaoEditar, BotaoExcluir } from '@/components/ui/BotaoAcao'
import { useConfirmar } from '@/components/ui/Confirmar'
import { Icone } from '@/components/ui/Icone'
import { useAuth } from '@/features/auth/AuthProvider'
import { contagemPorDepartamento, type DepartamentoComEquipe } from '@/lib/estatisticas'
import { chaves, useDepartamentos, useTodosFuncionarios } from '@/hooks/useDadosBase'
import { useMutacao } from '@/hooks/useMutacao'
import { corDe } from '@/lib/cores'
import { data, moedaCurta } from '@/lib/formato'
import type { Departamento } from '@/types/api'

import { departamentosApi } from './api'
import { DepartamentoForm } from './DepartamentoForm'

export function DepartamentosPage() {
  const { ehAdmin } = useAuth()
  const confirmar = useConfirmar()
  const { departamentos, isLoading } = useDepartamentos()
  const { funcionarios } = useTodosFuncionarios()
  const [editando, setEditando] = useState<Departamento | null | undefined>(undefined)

  const excluir = useMutacao(departamentosApi.excluir, { invalidar: [chaves.departamentos], sucesso: 'Departamento excluído' })

  const lista = contagemPorDepartamento(departamentos, funcionarios).sort((a, b) => a.nome.localeCompare(b.nome))

  return (
    <>
      <CabecalhoPagina titulo="Departamentos" acao={ehAdmin && { texto: 'Novo departamento', onClick: () => setEditando(null) }} />
      <main>
        <section className="cards-dep">
          {isLoading ? (
            <div className="painel carregando" style={{ gridColumn: '1/-1' }}>Carregando…</div>
          ) : lista.length ? (
            lista.map((d) => (
              <CardDepartamento
                key={d.id}
                departamento={d}
                podeEditar={ehAdmin}
                onEditar={() => setEditando(d)}
                onExcluir={() => confirmar({ texto: `Excluir o departamento ${d.nome}?`, acao: () => excluir.mutateAsync(d.id) })}
              />
            ))
          ) : (
            <div className="painel vazio" style={{ gridColumn: '1/-1' }}>
              Nenhum departamento cadastrado.{ehAdmin && ' Clique em “Novo departamento”.'}
            </div>
          )}
        </section>
      </main>

      {editando !== undefined && <DepartamentoForm departamento={editando} onFechar={() => setEditando(undefined)} />}
    </>
  )
}

interface CardProps {
  departamento: DepartamentoComEquipe
  podeEditar: boolean
  onEditar: () => void
  onExcluir: () => void
}

function CardDepartamento({ departamento: d, podeEditar, onEditar, onExcluir }: CardProps) {
  const cor = corDe(d.nome)
  return (
    <div className="painel card-dep">
      <div className="linha1">
        <div className="kpi-icone" style={{ background: `${cor}22`, color: cor }}><Icone nome="predio" /></div>
        <div><h3>{d.nome}</h3><small>desde {data(d.criadoEm)}</small></div>
        {podeEditar && (
          <div className="acoes-card">
            <BotaoEditar onClick={onEditar} />
            <BotaoExcluir onClick={onExcluir} />
          </div>
        )}
      </div>
      <div className="metricas">
        <div><b>{d.ativos}/{d.total}</b><span>ativos / total</span></div>
        <div><b>{moedaCurta(d.folha)}</b><span>folha mensal</span></div>
      </div>
      <div className="pilha">
        {d.pessoas.slice(0, 6).map((f) => <Avatar key={f.id} nome={f.nome} comTitulo />)}
        {d.pessoas.length > 6 && (
          <div className="avatar" style={{ background: 'var(--painel-2)', color: 'var(--suave)' }}>+{d.pessoas.length - 6}</div>
        )}
        {!d.pessoas.length && <small style={{ color: 'var(--suave)' }}>Sem funcionários</small>}
      </div>
    </div>
  )
}
