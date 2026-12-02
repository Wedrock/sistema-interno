import { Campo, ModalForm } from '@/components/ui/Modal'
import { CHAVE_USUARIO, useAuth } from '@/features/auth/AuthProvider'
import { useTodosFuncionarios } from '@/hooks/useDadosBase'
import { useFormulario } from '@/hooks/useFormulario'
import { useMutacao } from '@/hooks/useMutacao'
import { vazioNulo } from '@/lib/formato'
import type { Papel, Usuario } from '@/types/api'

import { usuariosApi, type DadosUsuario } from './api'

interface Props {
  usuario: Usuario | null
  todosUsuarios: Usuario[]
  onFechar: () => void
}

export function UsuarioForm({ usuario: u, todosUsuarios, onFechar }: Props) {
  const { usuario: eu } = useAuth()
  const { funcionarios } = useTodosFuncionarios()
  const proprio = !!u && u.id === eu?.id

  const { valores, campo, marcador, definir } = useFormulario({
    nome: u?.nome ?? '',
    email: u?.email ?? '',
    senha: '',
    papel: (u?.papel ?? 'USUARIO') as string,
    funcionarioId: u?.funcionarioId ?? '',
    ativo: u?.ativo ?? true,
  })

  const salvar = useMutacao(usuariosApi.salvar, {
    // Se editei a mim mesmo, recarrega o usuário logado (nome no topo)
    invalidar: [['usuarios'], ...(proprio ? [CHAVE_USUARIO] : [])],
    sucesso: u ? 'Usuário atualizado' : 'Usuário criado',
    aoConcluir: onFechar,
  })

  // Só oferece funcionários que ainda não têm login (ou o atual do usuário editado)
  const vinculados = new Set(todosUsuarios.filter((x) => x.funcionarioId && x.id !== u?.id).map((x) => x.funcionarioId))
  const disponiveis = funcionarios.filter((f) => !vinculados.has(f.id)).sort((a, b) => a.nome.localeCompare(b.nome))

  // Ao vincular um funcionário num usuário novo, preenche nome e email
  const mudarFuncionario = (id: string) => {
    definir('funcionarioId', id)
    const f = funcionarios.find((x) => x.id === id)
    if (f && !u) {
      if (!valores.nome) definir('nome', f.nome)
      if (!valores.email) definir('email', f.email)
    }
  }

  const enviar = () => {
    const dados: DadosUsuario & { id?: string } = {
      id: u?.id,
      nome: valores.nome.trim(),
      email: valores.email.trim(),
      funcionarioId: vazioNulo(valores.funcionarioId),
    }
    if (!proprio) {
      dados.papel = valores.papel as Papel
      dados.ativo = valores.ativo
    }
    if (valores.senha) dados.senha = valores.senha
    salvar.mutate(dados)
  }

  return (
    <ModalForm titulo={u ? 'Editar usuário' : 'Novo usuário'} onFechar={onFechar} onSubmit={enviar} salvando={salvar.isPending}>
      <div className="campos">
        <Campo rotulo="Nome" inteiro><input {...campo('nome')} required /></Campo>
        <Campo rotulo="Email (login)" inteiro><input {...campo('email')} type="email" required autoComplete="off" /></Campo>
        <Campo rotulo="Senha" inteiro>
          <input {...campo('senha')} type="password" minLength={8} required={!u} autoComplete="new-password" />
          <div className="dica">{u ? 'Deixe em branco para manter a senha atual.' : 'Mínimo de 8 caracteres.'}</div>
        </Campo>
        <Campo rotulo="Perfil">
          <select {...campo('papel')} disabled={proprio}>
            <option value="USUARIO">Usuário</option>
            <option value="ADMIN">Administrador</option>
          </select>
        </Campo>
        <Campo rotulo="Funcionário vinculado">
          <select name="funcionarioId" value={valores.funcionarioId} onChange={(e) => mudarFuncionario(e.target.value)}>
            <option value="">Nenhum</option>
            {disponiveis.map((f) => <option key={f.id} value={f.id}>{f.nome}</option>)}
          </select>
        </Campo>
        <label className="interruptor inteiro">
          <input type="checkbox" {...marcador('ativo')} disabled={proprio} /> Acesso ativo
        </label>
      </div>
    </ModalForm>
  )
}
