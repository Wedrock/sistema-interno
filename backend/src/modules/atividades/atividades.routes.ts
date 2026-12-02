import { Router } from 'express';

import { historico } from '../../middlewares/historico';
import { AtividadeController } from './atividades.controller';
import { AtividadeService } from './atividades.service';

const atividadeController = new AtividadeController(new AtividadeService());

const atividadesRoutes = Router();

atividadesRoutes.use(historico('atividade'));
atividadesRoutes.get('/', atividadeController.listar);
atividadesRoutes.get('/resumo', atividadeController.resumo);
atividadesRoutes.get('/:id', atividadeController.buscarPorId);
atividadesRoutes.post('/', atividadeController.criar);
atividadesRoutes.put('/:id', atividadeController.atualizar);
atividadesRoutes.delete('/:id', atividadeController.excluir);

export { atividadesRoutes };
