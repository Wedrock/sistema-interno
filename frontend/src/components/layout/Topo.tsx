import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'

import { usePreferencias } from '@/app/Preferencias'
import { Icone } from '@/components/ui/Icone'
import { useDebounce } from '@/hooks/useDebounce'
import { toast } from '@/lib/toast'

import { MenuUsuario } from './MenuUsuario'

export function Topo({ onAlternarMenu }: { onAlternarMenu: () => void }) {
  const { tema, alternarTema, sidebarRecolhida } = usePreferencias()
  const queryClient = useQueryClient()

  const recarregar = async () => {
    await queryClient.invalidateQueries()
    toast.sucesso('Dados atualizados')
  }

  return (
    <div className="topo">
      <button className="icone-btn sem-borda" onClick={onAlternarMenu} title={sidebarRecolhida ? 'Expandir menu' : 'Recolher menu'}>
        <Icone nome="recolher" />
      </button>
      <BuscaGlobal />
      <div className="topo-dir">
        <button className="icone-btn" onClick={recarregar} title="Recarregar dados"><Icone nome="atualizar" /></button>
        <button className="icone-btn" onClick={alternarTema} title="Alternar tema"><Icone nome={tema === 'escuro' ? 'sol' : 'lua'} /></button>
        <div className="separador" />
        <MenuUsuario onRecarregar={recarregar} />
      </div>
    </div>
  )
}

/** A busca do topo pesquisa funcionários: leva para /funcionarios?busca=… */
function BuscaGlobal() {
  const navegar = useNavigate()
  const { pathname } = useLocation()
  const [params] = useSearchParams()
  const [texto, setTexto] = useState(params.get('busca') ?? '')
  const busca = useDebounce(texto.trim())

  useEffect(() => {
    const atual = pathname === '/funcionarios' ? (params.get('busca') ?? '') : ''
    if (busca === atual) return
    navegar(busca ? `/funcionarios?busca=${encodeURIComponent(busca)}` : '/funcionarios', {
      replace: pathname === '/funcionarios',
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps -- só reage ao texto digitado
  }, [busca])

  return (
    <label className="busca">
      <Icone nome="busca" />
      <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Buscar funcionário por nome ou email…" />
    </label>
  )
}
