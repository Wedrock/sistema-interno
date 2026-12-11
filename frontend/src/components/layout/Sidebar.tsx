import { Fragment } from 'react'
import { NavLink } from 'react-router-dom'

import { Icone } from '@/components/ui/Icone'
import { useAuth } from '@/features/auth/AuthProvider'
import { useDepartamentos, useTodosFuncionarios } from '@/hooks/useDadosBase'
import { useStatusApi } from '@/hooks/useStatusApi'
import { API_URL } from '@/lib/api'

import { MENU } from './navegacao'

export function Sidebar({ onNavegar }: { onNavegar: () => void }) {
  const { ehAdmin } = useAuth()
  const { funcionarios } = useTodosFuncionarios()
  const { departamentos } = useDepartamentos()
  const contadores = { funcionarios: funcionarios.length, departamentos: departamentos.length }

  return (
    <aside>
      <div className="marca">
        <div className="marca-logo">SI</div>
        <div><b>Sistema Interno</b><small>Gestão de pessoas</small></div>
      </div>

      {MENU.filter((s) => !s.soAdmin || ehAdmin).map((secao) => (
        <Fragment key={secao.titulo}>
          <div className="secao">{secao.titulo}</div>
          <nav className="menu">
            {secao.itens.map((item) => (
              <NavLink
                key={item.caminho}
                to={item.caminho}
                end={item.caminho === '/'}
                title={item.titulo}
                onClick={onNavegar}
                className={({ isActive }) => (isActive ? 'ativo' : undefined)}
              >
                <Icone nome={item.icone} />
                <span className="rotulo-menu">{item.titulo}</span>
                {item.contador && <span className="contador">{contadores[item.contador]}</span>}
              </NavLink>
            ))}
          </nav>
        </Fragment>
      ))}

      <StatusApi />
    </aside>
  )
}

function StatusApi() {
  const status = useStatusApi()
  // Só aparece quando há algo a dizer: com a API no ar, o indicador é ruído
  if (status === 'online') return null
  const host = API_URL.replace(/^https?:\/\//, '')
  const info = {
    verificando: { classe: '', titulo: 'Verificando…', detalhe: 'API' },
    online: { classe: 'ok', titulo: 'API online', detalhe: host },
    offline: { classe: 'erro', titulo: 'API offline', detalhe: 'rode npm run dev' },
  }[status]

  return (
    <div className={`status-api ${info.classe}`} title={info.titulo}>
      <i className="ponto" />
      <div><b>{info.titulo}</b>{info.detalhe}</div>
    </div>
  )
}
