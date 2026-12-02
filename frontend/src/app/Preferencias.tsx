// Preferências visuais do usuário: tema e menu lateral recolhido.

import { createContext, useContext, useEffect, type ReactNode } from 'react'

import { useArmazenado } from '@/hooks/useArmazenado'

type Tema = 'escuro' | 'claro'

interface Preferencias {
  tema: Tema
  alternarTema: () => void
  sidebarRecolhida: boolean
  alternarSidebar: () => void
}

const Contexto = createContext<Preferencias | null>(null)

export function PreferenciasProvider({ children }: { children: ReactNode }) {
  const [tema, setTema] = useArmazenado<Tema>('tema', 'escuro')
  const [sidebar, setSidebar] = useArmazenado<'aberta' | 'recolhida'>('sidebar', 'aberta')

  useEffect(() => {
    document.documentElement.dataset.tema = tema
  }, [tema])

  const valor: Preferencias = {
    tema,
    alternarTema: () => setTema((t) => (t === 'escuro' ? 'claro' : 'escuro')),
    sidebarRecolhida: sidebar === 'recolhida',
    alternarSidebar: () => setSidebar((s) => (s === 'recolhida' ? 'aberta' : 'recolhida')),
  }
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>
}

export function usePreferencias() {
  const ctx = useContext(Contexto)
  if (!ctx) throw new Error('usePreferencias precisa estar dentro de <PreferenciasProvider>')
  return ctx
}
