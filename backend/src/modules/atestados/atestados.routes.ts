import { Router } from 'express';

import { autorizar } from '../../middlewares/autenticar';
import { historico } from '../../middlewares/historico';
import { AtestadoController } from './atestados.controller';
import { AtestadoService } from './atestados.service';

const atestadoController = new AtestadoController(new AtestadoService());

const atestadosRoutes = Router();

atestadosRoutes.use(historico('atestado'));
atestadosRoutes.get('/', atestadoController.listar);
atestadosRoutes.get('/:id', atestadoController.buscarPorId);
atestadosRoutes.post('/', autorizar('ADMIN'), atestadoController.criar);
atestadosRoutes.put('/:id', autorizar('ADMIN'), atestadoController.atualizar);
atestadosRoutes.delete('/:id', autorizar('ADMIN'), atestadoController.excluir);

export { atestadosRoutes };