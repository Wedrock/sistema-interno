import { Router } from 'express'

import { departamentosRoutes } from './modules/departamentos/departamentos.routes'
import { funcionariosRoutes } from './modules/funcionario/funcionarios.routes'

const routes = Router()

routes.get('/health', (request, response) => {
  response.json({ status: 'ok' })
})

routes.use('/departamentos', departamentosRoutes)
routes.use('/funcionarios', funcionariosRoutes)

export { routes }