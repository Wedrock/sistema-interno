import { Request, Response } from 'express';

import { ErroHttp, RequestComId, tratarErro } from '../../lib/http';
import { registrarHistorico } from '../../middlewares/historico';
import { AuthService, DadosUsuario } from './auth.service';

const mensagens = {
    duplicado: 'Já existe um usuário com esse email ou vinculado a esse funcionário',
    relacao: 'Funcionário não encontrado',
    naoEncontrado: 'Usuário não encontrado',
};

export class AuthController {
    constructor(private readonly authService: AuthService) {}

    login = async (req: Request, res: Response) => {
        try {
            const { email, senha } = req.body ?? {};
            const resultado = await this.authService.login(email, senha);

            void registrarHistorico({ acao: 'LOGIN', entidade: 'usuario', entidadeId: resultado.usuario.id, usuarioId: resultado.usuario.id });
            res.json(resultado);
        } catch (error) {
            tratarErro(error, res, 'Erro ao fazer login');
        }
    };

    // Cria o primeiro administrador. Só funciona enquanto não existir nenhum usuário.
    primeiroAcesso = async (req: Request, res: Response) => {
        try {
            if (await this.authService.existeAlgumUsuario()) {
                throw new ErroHttp(403, 'Já existem usuários cadastrados. Peça a um administrador para criar seu acesso.');
            }

            const { nome, email, senha } = req.body ?? {};
            const usuario = await this.authService.criar({ nome, email, senha, papel: 'ADMIN' });

            void registrarHistorico({ acao: 'CRIAR', entidade: 'usuario', entidadeId: usuario.id, usuarioId: usuario.id, detalhes: { primeiroAcesso: true } });
            res.status(201).json(usuario);
        } catch (error) {
            tratarErro(error, res, 'Erro ao criar administrador', mensagens);
        }
    };

    eu = async (req: Request, res: Response) => {
        try {
            const usuario = await this.authService.buscarPorId(req.usuario!.id);
            res.json(usuario);
        } catch (error) {
            tratarErro(error, res, 'Erro ao buscar usuário');
        }
    };

    // ---------- Gestão de usuários (somente ADMIN) ----------

    listarUsuarios = async (_req: Request, res: Response) => {
        try {
            res.json(await this.authService.listar());
        } catch (error) {
            tratarErro(error, res, 'Erro ao listar usuários');
        }
    };

    criarUsuario = async (req: Request, res: Response) => {
        try {
            const dados: DadosUsuario = req.body;
            res.status(201).json(await this.authService.criar(dados));
        } catch (error) {
            tratarErro(error, res, 'Erro ao criar usuário', mensagens);
        }
    };

    atualizarUsuario = async (req: RequestComId, res: Response) => {
        try {
            const dados: Partial<DadosUsuario> = req.body;

            if (req.params.id === req.usuario!.id && (dados.ativo === false || (dados.papel && dados.papel !== 'ADMIN'))) {
                throw new ErroHttp(400, 'Você não pode desativar nem rebaixar o próprio usuário');
            }

            res.json(await this.authService.atualizar(req.params.id, dados));
        } catch (error) {
            tratarErro(error, res, 'Erro ao atualizar usuário', mensagens);
        }
    };
}

