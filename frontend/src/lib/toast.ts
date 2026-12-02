// Toast global: pode ser chamado de qualquer lugar (componentes, mutations, cliente HTTP).

import { useSyncExternalStore } from 'react'

interface EstadoToast {
  mensagem: string
  erro: boolean
  visivel: boolean
}

// Ao esconder, mantém o texto para a animação de saída não ficar vazia
let atual: EstadoToast = { mensagem: '', erro: false, visivel: false }
let timer: ReturnType<typeof setTimeout> | undefined
const ouvintes = new Set<() => void>()

function emitir(mensagem: string, erro: boolean) {
  atual = { mensagem, erro, visivel: true }
  ouvintes.forEach((o) => o())
  clearTimeout(timer)
  timer = setTimeout(() => {
    atual = { ...atual, visivel: false }
    ouvintes.forEach((o) => o())
  }, 3000)
}

export const toast = {
  sucesso: (mensagem: string) => emitir(mensagem, false),
  erro: (mensagem: string) => emitir(mensagem, true),
}

export function useToastAtual() {
  return useSyncExternalStore(
    (ouvinte) => {
      ouvintes.add(ouvinte)
      return () => ouvintes.delete(ouvinte)
    },
    () => atual,
  )
}
