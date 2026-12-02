import { useState, type FormEvent } from 'react'
import { Navigate, useLocation } from 'react-router-dom'

import { Icone } from '@/components/ui/Icone'
import { useStatusApi } from '@/hooks/useStatusApi'

import { useAuth } from './AuthProvider'

export function LoginPage() {
  const { usuario, entrar, criarPrimeiroAdmin, avisoLogin } = useAuth()
  const statusApi = useStatusApi()
  const local = useLocation()

  const [primeiroAcesso, setPrimeiroAcesso] = useState(false)
  const [form, setForm] = useState({ nome: '', email: '', senha: '' })
  const [erro, setErro] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  if (usuario) return <Navigate to={(local.state as { de?: string } | null)?.de ?? '/'} replace />

  const mudar = (campo: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [campo]: e.target.value }))

  const enviar = async (e: FormEvent) => {
    e.preventDefault()
    setEnviando(true)
    setErro(null)
    try {
      const credenciais = { email: form.email.trim(), senha: form.senha }
      if (primeiroAcesso) await criarPrimeiroAdmin({ nome: form.nome.trim(), ...credenciais })
      else await entrar(credenciais)
    } catch (e) {
      setErro((e as Error).message)
    } finally {
      setEnviando(false)
    }
  }

  const mensagem =
    erro ??
    (statusApi === 'offline' ? 'Não foi possível conectar à API. Rode “npm run dev” na pasta backend.' : avisoLogin)

  return (
    <div className="tela-login">
      <div className="painel caixa-login">
        <div className="marca-logo"><Icone nome="logo" /></div>
        <h1>{primeiroAcesso ? 'Criar administrador' : 'Entrar'}</h1>
        <p>{primeiroAcesso ? 'Só funciona enquanto não existir nenhum usuário cadastrado.' : 'Acesse com seu email e senha.'}</p>

        <form onSubmit={enviar}>
          {primeiroAcesso && (
            <>
              <label>Nome</label>
              <input value={form.nome} onChange={mudar('nome')} autoComplete="name" required />
            </>
          )}
          <label>Email</label>
          <input type="email" value={form.email} onChange={mudar('email')} autoComplete="username" required autoFocus />
          <label>Senha</label>
          <input
            type="password"
            value={form.senha}
            onChange={mudar('senha')}
            minLength={8}
            autoComplete={primeiroAcesso ? 'new-password' : 'current-password'}
            required
          />
          {mensagem && <div className="erro-login">{mensagem}</div>}
          <button className="btn primario" type="submit" disabled={enviando}>
            {primeiroAcesso ? 'Criar e entrar' : 'Entrar'}
          </button>
        </form>

        <div className="alternar">
          {primeiroAcesso ? 'Já tem acesso? ' : 'Primeiro uso do sistema? '}
          <button type="button" onClick={() => { setPrimeiroAcesso(!primeiroAcesso); setErro(null) }}>
            {primeiroAcesso ? 'Voltar para o login' : 'Criar administrador'}
          </button>
        </div>
      </div>
    </div>
  )
}
