import { Router } from 'express';

import { autorizar } from '../../middlewares/autenticar';
import { historico } from '../../middlewares/historico';
import { CompraController } from './compras.controller';
import { CompraService } from './compras.service';

const compraController = new CompraController(new CompraService());

const comprasRoutes = Router();

comprasRoutes.use(historico('compra'));
comprasRoutes.get('/', compraController.listar);
comprasRoutes.get('/resumo', compraController.resumo);
comprasRoutes.get('/:id', compraController.buscarPorId);
comprasRoutes.post('/', compraController.criar);
comprasRoutes.put('/:id', autorizar('ADMIN'), compraController.atualizar);
comprasRoutes.patch('/:id/status', autorizar('ADMIN'), compraController.alterarStatus);
comprasRoutes.delete('/:id', autorizar('ADMIN'), compraController.excluir);

export { comprasRoutes };
