import { useEffect, useRef, useState } from 'react'

import { usePreferencias } from '@/app/Preferencias'
import { Icone } from '@/components/ui/Icone'
import { useAuth } from '@/features/auth/AuthProvider'
import { API_URL } from '@/lib/api'
import { corDe } from '@/lib/cores'
import { iniciais } from '@/lib/formato'

export function MenuUsuario({ onRecarregar }: { onRecarregar: () => void }) {
  const { usuario, sair } = useAuth()
  const { tema, alternarTema, sidebarRecolhida, alternarSidebar } = usePreferencias()
  const [aberto, setAberto] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  // Fecha ao clicar fora ou apertar Esc
  useEffect(() => {
    if (!aberto) return
    const fora = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setAberto(false)
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setAberto(false)
    document.addEventListener('click', fora)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('click', fora)
      document.removeEventListener('keydown', esc)
    }
  }, [aberto])

  if (!usuario) return null
  const papel = usuario.papel === 'ADMIN' ? 'Administrador' : (usuario.funcionario?.cargo ?? 'Usuário')

  return (
    <div className="usuario" ref={ref}>
      <button aria-haspopup="true" aria-expanded={aberto} onClick={() => setAberto(!aberto)}>
        <div className="avatar" style={{ background: corDe(usuario.nome) }}>{iniciais(usuario.nome)}</div>
        <div><b>{usuario.nome}</b><small>{papel}</small></div>
        <Icone nome="seta-baixo" />
      </button>

      {aberto && (
        <div className="dropdown">
          <div className="info">
            {usuario.email}
            <br />
            Conectado a <code>{API_URL.replace(/^https?:\/\//, '')}</code>
          </div>
          <button onClick={alternarTema}>
            <Icone nome={tema === 'escuro' ? 'sol' : 'lua'} />Tema<span>{tema === 'escuro' ? 'Escuro' : 'Claro'}</span>
          </button>
          <button onClick={alternarSidebar}>
            <Icone nome="recolher" />Menu compacto<span>{sidebarRecolhida ? 'Sim' : 'Não'}</span>
          </button>
          <button onClick={() => { onRecarregar(); setAberto(false) }}>
            <Icone nome="atualizar" />Recarregar dados
          </button>
          <button onClick={() => sair()}>
            <Icone nome="sair" />Sair
          </button>
        </div>
      )}
    </div>
  )
}
