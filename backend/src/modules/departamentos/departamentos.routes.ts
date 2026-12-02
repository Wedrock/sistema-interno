import { Router } from 'express'

import { departamentosController } from './departamentos.controller'

const departamentosRoutes = Router()

departamentosRoutes.get('/', departamentosController.listar)
departamentosRoutes.get('/:id', departamentosController.buscarPorId)
departamentosRoutes.post('/', departamentosController.criar)
departamentosRoutes.put('/:id', departamentosController.atualizar)
departamentosRoutes.delete('/:id', departamentosController.excluir)

export { departamentosRoutes }