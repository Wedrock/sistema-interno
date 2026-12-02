import { Request, Response } from 'express';

import { ErroHttp, lerData, lerOrdenacao, lerPaginacao, lerTexto, RequestComId, respostaPaginada, tratarErro } from '../../lib/http';
import { AtividadeService, DadosAtividade, FiltrosAtividade } from './atividades.service';

const CAMPOS_ORDENACAO = ['data', 'titulo', 'duracaoMinutos', 'criadoEm'] as const;
const mensagens = { relacao: 'Funcionário não encontrado', naoEncontrado: 'Atividade não encontrada' };

function lerFiltros(req: Request): FiltrosAtividade {
    const { query } = req;
    return {
        funcionarioId: lerTexto(query, 'funcionarioId'),
        departamentoId: lerTexto(query, 'departamentoId'),
        busca: lerTexto(query, 'busca'),
        de: lerData(query, 'de'),
        ate: lerData(query, 'ate'),
    };
}

/**
 * ADMIN pode registrar/editar atividades de qualquer funcionário.
 * USUARIO só mexe nas atividades do funcionário vinculado ao seu login.
 */
function funcionarioPermitido(req: Request, funcionarioId: string | undefined) {
    const usuario = req.usuario!;
    if (usuario.papel === 'ADMIN') {
        if (!funcionarioId) throw new ErroHttp(400, 'Informe o funcionarioId');
        return funcionarioId;
    }
    if (!usuario.funcionarioId) {
        throw new ErroHttp(403, 'Seu usuário não está vinculado a um funcionário');
    }
    if (funcionarioId && funcionarioId !== usuario.funcionarioId) {
        throw new ErroHttp(403, 'Você só pode registrar atividades para você mesmo');
    }
    return usuario.funcionarioId;
}

export class AtividadeController {
    constructor(private readonly atividadeService: AtividadeService) {}

    // GET /atividades?funcionarioId=&departamentoId=&busca=&de=&ate=&pagina=&porPagina=&ordenarPor=data&ordem=desc
    listar = async (req: Request, res: Response) => {
        try {
            const paginacao = lerPaginacao(req.query);
            const ordenacao = lerOrdenacao(req.query, CAMPOS_ORDENACAO, 'data');
            const { dados, total } = await this.atividadeService.listar(lerFiltros(req), paginacao, ordenacao);
            res.json(respostaPaginada(dados, total, paginacao));
        } catch (error) {
            tratarErro(error, res, 'Erro ao listar atividades');
        }
    };

    resumo = async (req: Request, res: Response) => {
        try {
            res.json(await this.atividadeService.resumo(lerFiltros(req)));
        } catch (error) {
            tratarErro(error, res, 'Erro ao gerar resumo de atividades');
        }
    };

    buscarPorId = async (req: RequestComId, res: Response) => {
        try {
            const atividade = await this.atividadeService.buscarPorId(req.params.id);
            if (!atividade) throw new ErroHttp(404, mensagens.naoEncontrado);
            res.json(atividade);
        } catch (error) {
            tratarErro(error, res, 'Erro ao buscar atividade');
        }
    };

    criar = async (req: Request, res: Response) => {
        try {
            const dados: DadosAtividade = req.body;
            if (!dados?.titulo) throw new ErroHttp(400, 'Informe o título da atividade');

            dados.funcionarioId = funcionarioPermitido(req, dados.funcionarioId);
            res.status(201).json(await this.atividadeService.criar(dados));
        } catch (error) {
            tratarErro(error, res, 'Erro ao registrar atividade', mensagens);
        }
    };

    atualizar = async (req: RequestComId, res: Response) => {
        try {
            const existente = await this.atividadeService.buscarPorId(req.params.id);
            if (!existente) throw new ErroHttp(404, mensagens.naoEncontrado);
            funcionarioPermitido(req, existente.funcionarioId);

            const dados: Partial<DadosAtividade> = req.body;
            if (dados.funcionarioId !== undefined) funcionarioPermitido(req, dados.funcionarioId);

            res.json(await this.atividadeService.atualizar(req.params.id, dados));
        } catch (error) {
            tratarErro(error, res, 'Erro ao atualizar atividade', mensagens);
        }
    };

    excluir = async (req: RequestComId, res: Response) => {
        try {
            const existente = await this.atividadeService.buscarPorId(req.params.id);
            if (!existente) throw new ErroHttp(404, mensagens.naoEncontrado);
            funcionarioPermitido(req, existente.funcionarioId);

            await this.atividadeService.excluir(req.params.id);
            res.status(204).send();
        } catch (error) {
            tratarErro(error, res, 'Erro ao excluir atividade', mensagens);
        }
    };
}
