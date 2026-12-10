// Cliente HTTP da API: token, JSON e tratamento de erros num só lugar.

import type { Paginado } from '@/types/api'

export const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3333'

const CHAVE_TOKEN = 'token'

export const sessao = {
  get token() {
    return localStorage.getItem(CHAVE_TOKEN)
  },
  salvar(token: string) {
    localStorage.setItem(CHAVE_TOKEN, token)
  },
  limpar() {
    localStorage.removeItem(CHAVE_TOKEN)
  },
}

export class ErroApi extends Error {
  readonly status: number
  constructor(status: number, mensagem: string) {
    super(mensagem)
    this.status = status
  }
}

// Chamado quando a API responde 401 (o AuthProvider registra o tratamento)
let aoExpirarSessao: () => void = () => {}
export function definirAoExpirarSessao(fn: () => void) {
  aoExpirarSessao = fn
}

type Metodo = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

async function requisitar<T>(metodo: Metodo, caminho: string, corpo?: unknown): Promise<T> {
  const headers: Record<string, string> = {}
  if (sessao.token) headers.Authorization = `Bearer ${sessao.token}`
  if (corpo !== undefined) headers['Content-Type'] = 'application/json'

  const resposta = await fetch(API_URL + caminho, {
    method: metodo,
    headers,
    body: corpo === undefined ? undefined : JSON.stringify(corpo),
  })

  const texto = await resposta.text()
  let dados: unknown = null
  try {
    dados = texto ? JSON.parse(texto) : null
  } catch {
    /* resposta não-JSON */
  }

  if (resposta.status === 401 && !caminho.startsWith('/auth/login')) {
    aoExpirarSessao()
    throw new ErroApi(401, 'Sua sessão expirou. Entre novamente.')
  }
  if (!resposta.ok) {
    const mensagem = (dados as { mensagem?: string } | null)?.mensagem
    throw new ErroApi(resposta.status, mensagem ?? `Erro ${resposta.status}`)
  }
  return dados as T
}

export const api = {
  get: <T>(caminho: string) => requisitar<T>('GET', caminho),
  post: <T = void>(caminho: string, corpo?: unknown) => requisitar<T>('POST', caminho, corpo),
  put: <T = void>(caminho: string, corpo: unknown) => requisitar<T>('PUT', caminho, corpo),
  patch: <T = void>(caminho: string, corpo: unknown) => requisitar<T>('PATCH', caminho, corpo),
  delete: (caminho: string) => requisitar<void>('DELETE', caminho),
}

type Parametros = Record<string, string | number | boolean | null | undefined>

/** Monta "?a=1&b=2" ignorando valores vazios. */
export function qs(params: Parametros): string {
  const p = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') p.set(k, String(v))
  }
  const s = p.toString()
  return s ? `?${s}` : ''
}

/** Busca todas as páginas de uma listagem paginada. */
export async function buscarTodos<T>(caminho: string, filtros: Parametros = {}): Promise<T[]> {
  const todos: T[] = []
  for (let pagina = 1; ; pagina++) {
    const r = await api.get<Paginado<T>>(caminho + qs({ ...filtros, pagina, porPagina: 100 }))
    todos.push(...r.dados)
    if (pagina >= r.totalPaginas) return todos
  }
}
