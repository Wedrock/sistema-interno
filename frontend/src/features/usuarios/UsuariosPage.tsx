import { useState } from 'react'

import { CabecalhoPagina } from '@/components/layout/CabecalhoPagina'
import { Pessoa } from '@/components/ui/Avatar'
import { BotaoEditar } from '@/components/ui/BotaoAcao'
import { Painel } from '@/components/ui/Painel'
import { Tabela } from '@/components/ui/Tabela'
import { Tag, TagAtivo } from '@/components/ui/Tag'
import { useAuth } from '@/features/auth/AuthProvider'
import { useNomes } from '@/hooks/useDadosBase'
import { dataLocal } from '@/lib/formato'
import type { Usuario } from '@/types/api'

import { useUsuarios } from './api'
import { UsuarioForm } from './UsuarioForm'

export function UsuariosPage() {
  const { usuario: eu } = useAuth()
  const { nomeFunc } = useNomes()
  const { data: usuarios = [], isLoading } = useUsuarios()
  const [editando, setEditando] = useState<Usuario | null | undefined>(undefined)

  const ativos = usuarios.filter((u) => u.ativo).length

  return (
    <>
      <CabecalhoPagina titulo="Usuários" acao={{ texto: 'Novo usuário', onClick: () => setEditando(null) }} />
      <main>
        <Painel titulo="Usuários do sistema" subtitulo={`${usuarios.length} usuário(s), ${ativos} com acesso ativo`}>
          <Tabela
            colunas={<><th>Usuário</th><th>Perfil</th><th>Funcionário vinculado</th><th>Status</th><th>Criado em</th><th /></>}
            totalColunas={6}
            carregando={isLoading}
            vazio="Nenhum usuário."
          >
            {usuarios.map((u) => (
              <tr key={u.id}>
                <td><Pessoa nome={u.nome} detalhe={u.email} sufixo={u.id === eu?.id ? '(você)' : undefined} /></td>
                <td><Tag cor={u.papel === 'ADMIN' ? 'azul' : 'cinza'}>{u.papel === 'ADMIN' ? 'Administrador' : 'Usuário'}</Tag></td>
                <td>{u.funcionarioId ? nomeFunc(u.funcionarioId) : <span style={{ color: 'var(--suave)' }}>—</span>}</td>
                <td><TagAtivo ativo={u.ativo} inativo="Bloqueado" /></td>
                <td className="num">{dataLocal(u.criadoEm)}</td>
                <td className="acoes"><BotaoEditar onClick={() => setEditando(u)} /></td>
              </tr>
            ))}
          </Tabela>
        </Painel>
      </main>

      {editando !== undefined && <UsuarioForm usuario={editando} todosUsuarios={usuarios} onFechar={() => setEditando(undefined)} />}
    </>
  )
}
