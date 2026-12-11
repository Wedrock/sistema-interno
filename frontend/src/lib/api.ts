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

let aoExpirarSessao: () => void = () => {}
export function definirAoExpirarSessao(fn: () => void) {
  aoExpirarSessao = fn
}

type Metodo = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

interface Corpo {
  body: BodyInit
  /** Omitido para FormData: o navegador define o Content-Type com o boundary. */
  tipo?: string
  headers?: Record<string, string>
}

async function enviar(metodo: Metodo, caminho: string, corpo?: Corpo): Promise<Response> {
  const headers: Record<string, string> = { ...corpo?.headers }
  if (sessao.token) headers.Authorization = `Bearer ${sessao.token}`
  if (corpo?.tipo) headers['Content-Type'] = corpo.tipo

  const resposta = await fetch(API_URL + caminho, { method: metodo, headers, body: corpo?.body })

  if (resposta.status === 401 && !caminho.startsWith('/auth/login')) {
    aoExpirarSessao()
    throw new ErroApi(401, 'Sua sessão expirou. Entre novamente.')
  }
  if (!resposta.ok) {
    let mensagem: string | undefined
    try {
      mensagem = ((await resposta.json()) as { mensagem?: string } | null)?.mensagem
    } catch {
      /* resposta não-JSON */
    }
    throw new ErroApi(resposta.status, mensagem ?? `Erro ${resposta.status}`)
  }
  return resposta
}

async function requisitar<T>(metodo: Metodo, caminho: string, corpo?: unknown): Promise<T> {
  const resposta = await enviar(
    metodo,
    caminho,
    corpo === undefined ? undefined : { body: JSON.stringify(corpo), tipo: 'application/json' },
  )
  const texto = await resposta.text()
  try {
    return (texto ? JSON.parse(texto) : null) as T
  } catch {
    return null as T
  }
}

export const api = {
  get: <T>(caminho: string) => requisitar<T>('GET', caminho),
  post: <T = void>(caminho: string, corpo?: unknown) => requisitar<T>('POST', caminho, corpo),
  put: <T = void>(caminho: string, corpo: unknown) => requisitar<T>('PUT', caminho, corpo),
  patch: <T = void>(caminho: string, corpo: unknown) => requisitar<T>('PATCH', caminho, corpo),
  delete: (caminho: string) => requisitar<void>('DELETE', caminho),
  /** Envia um arquivo como corpo da requisição (nome no cabeçalho X-Nome-Arquivo). */
  enviarArquivo: async <T = void>(caminho: string, arquivo: File): Promise<T> => {
    const resposta = await enviar('POST', caminho, {
      body: arquivo,
      tipo: arquivo.type || 'application/octet-stream',
      headers: { 'X-Nome-Arquivo': encodeURIComponent(arquivo.name) },
    })
    const texto = await resposta.text()
    return (texto ? JSON.parse(texto) : null) as T
  },
  /** Envia um formulário multipart (campos + arquivos) numa só requisição. */
  enviarFormulario: async <T = void>(caminho: string, form: FormData): Promise<T> => {
    const texto = await (await enviar('POST', caminho, { body: form })).text()
    return (texto ? JSON.parse(texto) : null) as T
  },
  baixarArquivo: async (caminho: string): Promise<Blob> => (await enviar('GET', caminho)).blob(),
}

type Parametros = Record<string, string | number | boolean | null | undefined>

export function qs(params: Parametros): string {
  const p = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') p.set(k, String(v))
  }
  const s = p.toString()
  return s ? `?${s}` : ''
}

export async function buscarTodos<T>(caminho: string, filtros: Parametros = {}): Promise<T[]> {
  const todos: T[] = []
  for (let pagina = 1; ; pagina++) {
    const r = await api.get<Paginado<T>>(caminho + qs({ ...filtros, pagina, porPagina: 100 }))
    todos.push(...r.dados)
    if (pagina >= r.totalPaginas) return todos
  }
}
