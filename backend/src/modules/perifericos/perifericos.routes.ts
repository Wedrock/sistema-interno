import { Router } from 'express';

import { autorizar } from '../../middlewares/autenticar';
import { historico } from '../../middlewares/historico';
import { PerifericoController } from './perifericos.controller';
import { PerifericoService } from './perifericos.service';

const perifericoController = new PerifericoController(new PerifericoService());

const perifericosRoutes = Router();

perifericosRoutes.use(historico('periferico'));
perifericosRoutes.get('/', perifericoController.listar);
perifericosRoutes.get('/:id', perifericoController.buscarPorId);
perifericosRoutes.post('/', autorizar('ADMIN'), perifericoController.criar);
perifericosRoutes.put('/:id', autorizar('ADMIN'), perifericoController.atualizar);
perifericosRoutes.post('/:id/atribuir', autorizar('ADMIN'), perifericoController.atribuir);
perifericosRoutes.post('/:id/devolver', autorizar('ADMIN'), perifericoController.devolver);
perifericosRoutes.delete('/:id', autorizar('ADMIN'), perifericoController.excluir);

export { perifericosRoutes };
