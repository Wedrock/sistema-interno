import { Request, Response } from 'express';

import { StatusPeriferico } from '../../generated/prisma/client';
import { ErroHttp, lerBooleano, lerEnum, lerOrdenacao, lerPaginacao, lerTexto, RequestComId, respostaPaginada, tratarErro } from '../../lib/http';
import { DadosPeriferico, PerifericoService } from './perifericos.service';

const STATUS = Object.values(StatusPeriferico);
const CAMPOS_ORDENACAO = ['tipo', 'marca', 'modelo', 'patrimonio', 'status', 'criadoEm'] as const;
const mensagens = {
    duplicado: 'Já existe um periférico com esse número de série ou patrimônio',
    relacao: 'Funcionário ou compra não encontrado',
    naoEncontrado: 'Periférico não encontrado',
};

export class PerifericoController {
    constructor(private readonly perifericoService: PerifericoService) {}

    // GET /perifericos?busca=&tipo=&status=&funcionarioId=&semResponsavel=true&pagina=&porPagina=&ordenarPor=tipo&ordem=asc
    listar = async (req: Request, res: Response) => {
        try {
            const { query } = req;
            const paginacao = lerPaginacao(query);
            const { dados, total } = await this.perifericoService.listar(
                {
                    busca: lerTexto(query, 'busca'),
                    tipo: lerTexto(query, 'tipo'),
                    status: lerEnum(query, 'status', STATUS),
                    funcionarioId: lerTexto(query, 'funcionarioId'),
                    semResponsavel: lerBooleano(query, 'semResponsavel'),
                },
                paginacao,
                lerOrdenacao(query, CAMPOS_ORDENACAO, 'tipo'),
            );
            res.json(respostaPaginada(dados, total, paginacao));
        } catch (error) {
            tratarErro(error, res, 'Erro ao listar periféricos');
        }
    };

    buscarPorId = async (req: RequestComId, res: Response) => {
        try {
            const periferico = await this.perifericoService.buscarPorId(req.params.id);
            if (!periferico) throw new ErroHttp(404, mensagens.naoEncontrado);
            res.json(periferico);
        } catch (error) {
            tratarErro(error, res, 'Erro ao buscar periférico');
        }
    };

    criar = async (req: Request, res: Response) => {
        try {
            const dados: DadosPeriferico = req.body;
            if (!dados?.tipo) throw new ErroHttp(400, 'Informe o tipo do periférico (ex.: Mouse, Teclado, Monitor)');
            res.status(201).json(await this.perifericoService.criar(dados));
        } catch (error) {
            tratarErro(error, res, 'Erro ao cadastrar periférico', mensagens);
        }
    };

    atualizar = async (req: RequestComId, res: Response) => {
        try {
            res.json(await this.perifericoService.atualizar(req.params.id, req.body));
        } catch (error) {
            tratarErro(error, res, 'Erro ao atualizar periférico', mensagens);
        }
    };

    atribuir = async (req: RequestComId, res: Response) => {
        try {
            const { funcionarioId } = req.body ?? {};
            if (!funcionarioId) throw new ErroHttp(400, 'Informe o funcionarioId');

            const periferico = await this.perifericoService.buscarPorId(req.params.id);
            if (!periferico) throw new ErroHttp(404, mensagens.naoEncontrado);
            if (periferico.status === 'DESCARTADO' || periferico.status === 'MANUTENCAO') {
                throw new ErroHttp(409, `Periférico está em ${periferico.status} e não pode ser atribuído`);
            }

            res.json(await this.perifericoService.atribuir(req.params.id, funcionarioId));
        } catch (error) {
            tratarErro(error, res, 'Erro ao atribuir periférico', mensagens);
        }
    };

    devolver = async (req: RequestComId, res: Response) => {
        try {
            res.json(await this.perifericoService.devolver(req.params.id));
        } catch (error) {
            tratarErro(error, res, 'Erro ao devolver periférico', mensagens);
        }
    };

    excluir = async (req: RequestComId, res: Response) => {
        try {
            await this.perifericoService.excluir(req.params.id);
            res.status(204).send();
        } catch (error) {
            tratarErro(error, res, 'Erro ao excluir periférico', mensagens);
        }
    };
}
