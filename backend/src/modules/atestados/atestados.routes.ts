import express, { Router } from 'express';

import { autorizar } from '../../middlewares/autenticar';
import { historico } from '../../middlewares/historico';
import { AtestadoController, LIMITE_FORMULARIO, TAMANHO_MAX_ANEXO } from './atestados.controller';
import { AtestadoService } from './atestados.service';

const atestadoController = new AtestadoController(new AtestadoService());

const atestadosRoutes = Router();

atestadosRoutes.use(historico('atestado'));
atestadosRoutes.get('/', atestadoController.listar);
atestadosRoutes.get('/:id', atestadoController.buscarPorId);
// Criação vem como multipart/form-data: campo "dados" (JSON) + um ou mais arquivos em "anexos".
// Usuário comum pode registrar o próprio atestado; admin registra para qualquer funcionário.
const corpoFormulario = express.raw({ type: 'multipart/form-data', limit: LIMITE_FORMULARIO });
atestadosRoutes.post('/', corpoFormulario, atestadoController.criar);
atestadosRoutes.put('/:id', autorizar('ADMIN'), atestadoController.atualizar);
atestadosRoutes.delete('/:id', autorizar('ADMIN'), atestadoController.excluir);

// Anexos (foto ou PDF do atestado): o corpo é o próprio arquivo, com o nome no cabeçalho X-Nome-Arquivo
const corpoArquivo = express.raw({ type: () => true, limit: TAMANHO_MAX_ANEXO });
atestadosRoutes.post('/:id/anexos', autorizar('ADMIN'), corpoArquivo, atestadoController.adicionarAnexo);
atestadosRoutes.get('/:id/anexos/:anexoId', atestadoController.baixarAnexo);
atestadosRoutes.delete('/:id/anexos/:anexoId', autorizar('ADMIN'), atestadoController.excluirAnexo);

export { atestadosRoutes };