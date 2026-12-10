import { useState } from 'react'
import { Outlet } from 'react-router-dom'

import { usePreferencias } from '@/app/Preferencias'

import { Sidebar } from './Sidebar'
import { Topo } from './Topo'

const ehMobile = () => matchMedia('(max-width: 760px)').matches

/** Estrutura das telas logadas: menu lateral + topo + conteúdo da rota. */
export function AppLayout() {
  const { sidebarRecolhida, alternarSidebar } = usePreferencias()
  const [menuAberto, setMenuAberto] = useState(false) // só no mobile

  const classes = ['app', sidebarRecolhida && 'recolhida', menuAberto && 'menu-aberto'].filter(Boolean).join(' ')

  return (
    <div className={classes}>
      <Sidebar onNavegar={() => setMenuAberto(false)} />
      <div className="fundo-side" onClick={() => setMenuAberto(false)} />
      <div className="conteudo">
        <Topo onAlternarMenu={() => (ehMobile() ? setMenuAberto(!menuAberto) : alternarSidebar())} />
        <Outlet />
      </div>
    </div>
  )
}
