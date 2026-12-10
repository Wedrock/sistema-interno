import { RequestHandler, Router } from 'express'

import { autenticar, autorizar } from './middlewares/autenticar'
import { historico } from './middlewares/historico'
import { atestadosRoutes } from './modules/atestados/atestados.routes'
import { atividadesRoutes } from './modules/atividades/atividades.routes'
import { authRoutes, usuariosRoutes } from './modules/auth/auth.routes'
import { comprasRoutes } from './modules/compras/compras.routes'
import { departamentosRoutes } from './modules/departamentos/departamentos.routes'
import { funcionariosRoutes } from './modules/funcionario/funcionarios.routes'
import { historicoRoutes } from './modules/historico/historico.routes'
import { perifericosRoutes } from './modules/perifericos/perifericos.routes'

const routes = Router()

// ---------- Rotas públicas ----------
routes.get('/health', (request, response) => {
  response.json({ status: 'ok' })
})

routes.use('/auth', authRoutes)

// ---------- Rotas protegidas (exigem token) ----------
routes.use(autenticar)

// Leitura liberada para qualquer usuário logado; escrita só para ADMIN
const somenteAdminParaEscrita: RequestHandler = (request, response, next) => {
  if (request.method === 'GET') return next()
  return autorizar('ADMIN')(request, response, next)
}

routes.use('/departamentos', somenteAdminParaEscrita, historico('departamento'), departamentosRoutes)
routes.use('/funcionarios', somenteAdminParaEscrita, historico('funcionario'), funcionariosRoutes)
routes.use('/usuarios', usuariosRoutes)
routes.use('/atividades', atividadesRoutes)
routes.use('/atestados', atestadosRoutes)
routes.use('/compras', comprasRoutes)
routes.use('/perifericos', perifericosRoutes)
routes.use('/historico', historicoRoutes)

export { routes }
