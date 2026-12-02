import { Router } from 'express';

import { autenticar, autorizar } from '../../middlewares/autenticar';
import { historico } from '../../middlewares/historico';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

const authController = new AuthController(new AuthService());

const authRoutes = Router();

authRoutes.post('/login', authController.login);
authRoutes.post('/primeiro-acesso', authController.primeiroAcesso);
authRoutes.get('/eu', autenticar, authController.eu);

const usuariosRoutes = Router();

usuariosRoutes.use(autenticar, autorizar('ADMIN'), historico('usuario'));
usuariosRoutes.get('/', authController.listarUsuarios);
usuariosRoutes.post('/', authController.criarUsuario);
usuariosRoutes.put('/:id', authController.atualizarUsuario);

export { authRoutes, usuariosRoutes };
