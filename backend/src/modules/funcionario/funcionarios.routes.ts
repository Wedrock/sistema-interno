import { Router } from 'express';

import { FuncionarioController } from './funcionarios.controller';
import { FuncionarioService } from './funcionarios.service';

const funcionarioController = new FuncionarioController(new FuncionarioService());

const funcionariosRoutes = Router();

funcionariosRoutes.get('/', funcionarioController.listar);
funcionariosRoutes.get('/:id', funcionarioController.buscarPorId);
funcionariosRoutes.post('/', funcionarioController.criar);
funcionariosRoutes.put('/:id', funcionarioController.atualizar);
funcionariosRoutes.delete('/:id', funcionarioController.excluir);

export { funcionariosRoutes };
