// Sessão do usuário: login, primeiro acesso, logout e expiração do token.

import { useQuery, useQueryClient } from '@tanstack/react-query'
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'

import { api, definirAoExpirarSessao, sessao } from '@/lib/api'
import type { UsuarioLogado } from '@/types/api'

interface Credenciais {
  email: string
  senha: string
}

interface ContextoAuth {
  usuario: UsuarioLogado | null
  carregando: boolean
  ehAdmin: boolean
  /** Mensagem a exibir na tela de login (ex.: sessão expirada). */
  avisoLogin: string | null
  entrar: (credenciais: Credenciais) => Promise<void>
  criarPrimeiroAdmin: (dados: Credenciais & { nome: string }) => Promise<void>
  sair: (aviso?: string) => void
}

const Contexto = createContext<ContextoAuth | null>(null)
export const CHAVE_USUARIO = ['auth', 'eu'] as const

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [token, setToken] = useState(sessao.token)
  const [avisoLogin, setAvisoLogin] = useState<string | null>(null)

  const { data: usuario, isLoading } = useQuery({
    queryKey: CHAVE_USUARIO,
    queryFn: () => api.get<UsuarioLogado>('/auth/eu'),
    enabled: !!token,
    staleTime: Infinity,
  })

  const sair = useCallback(
    (aviso?: string) => {
      sessao.limpar()
      setToken(null)
      setAvisoLogin(aviso ?? null)
      queryClient.clear()
    },
    [queryClient],
  )

  useEffect(() => {
    definirAoExpirarSessao(() => sair('Sua sessão expirou. Entre novamente.'))
  }, [sair])

  const entrar = async (credenciais: Credenciais) => {
    const { token } = await api.post<{ token: string }>('/auth/login', credenciais)
    sessao.salvar(token)
    setAvisoLogin(null)
    setToken(token)
  }

  const criarPrimeiroAdmin = async (dados: Credenciais & { nome: string }) => {
    await api.post('/auth/primeiro-acesso', dados)
    await entrar({ email: dados.email, senha: dados.senha })
  }

  const valor: ContextoAuth = {
    usuario: token ? (usuario ?? null) : null,
    carregando: !!token && isLoading,
    ehAdmin: usuario?.papel === 'ADMIN',
    avisoLogin,
    entrar,
    criarPrimeiroAdmin,
    sair,
  }
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>
}

export function useAuth() {
  const ctx = useContext(Contexto)
  if (!ctx) throw new Error('useAuth precisa estar dentro de <AuthProvider>')
  return ctx
}
