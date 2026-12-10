import { Request, Response } from 'express';

import { ErroHttp, lerData, lerOrdenacao, lerPaginacao, lerTexto, RequestComId, respostaPaginada, tratarErro } from '../../lib/http';
import { AtestadoService, DadosAtestado } from './atestados.service';

const CAMPOS_ORDENACAO = ['dataInicio', 'dataFim', 'criadoEm'] as const;
const mensagens = {
    relacao: 'Funcionário não encontrado',
    naoEncontrado: 'Atestado não encontrado',
};

function converterData(valor: unknown, campo: string) {
    if (valor === undefined || valor === null || valor === '') return undefined;
    const data = new Date(String(valor));
    if (Number.isNaN(data.getTime())) throw new ErroHttp(400, `Data inválida em "${campo}"`);
    return data;
}

function lerCorpo(body: any): Partial<DadosAtestado> {
    const dados: Partial<DadosAtestado> = {
        funcionarioId: body?.funcionarioId,
        dataInicio: converterData(body?.dataInicio, 'dataInicio'),
        dataFim: converterData(body?.dataFim, 'dataFim'),
        cid: body?.cid,
        motivo: body?.motivo,
        observacoes: body?.observacoes,
    };
    if (dados.dataInicio && dados.dataFim && dados.dataFim < dados.dataInicio) {
        throw new ErroHttp(400, 'A data final não pode ser anterior à data inicial');
    }
    return dados;
}

export class AtestadoController {
    constructor(private readonly atestadoService: AtestadoService) {}

    listar = async (req: Request, res: Response) => {
        try {
            const { query } = req;
            const paginacao = lerPaginacao(query);
            const { dados, total } = await this.atestadoService.listar(
                {
                    funcionarioId: lerTexto(query, 'funcionarioId'),
                    de: lerData(query, 'de'),
                    ate: lerData(query, 'ate'),
                },
                paginacao,
                lerOrdenacao(query, CAMPOS_ORDENACAO, 'dataInicio'),
            );
            res.json(respostaPaginada(dados, total, paginacao));
        } catch (error) {
            tratarErro(error, res, 'Erro ao listar atestados');
        }
    };

    buscarPorId = async (req: RequestComId, res: Response) => {
        try {
            const atestado = await this.atestadoService.buscarPorId(req.params.id);
            if (!atestado) throw new ErroHttp(404, mensagens.naoEncontrado);
            res.json(atestado);
        } catch (error) {
            tratarErro(error, res, 'Erro ao buscar atestado');
        }
    };

    criar = async (req: Request, res: Response) => {
        try {
            const dados = lerCorpo(req.body);
            if (!dados.funcionarioId || !dados.dataInicio || !dados.dataFim) {
                throw new ErroHttp(400, 'Informe funcionarioId, dataInicio e dataFim');
            }
            res.status(201).json(await this.atestadoService.criar(dados as DadosAtestado));
        } catch (error) {
            tratarErro(error, res, 'Erro ao cadastrar atestado', mensagens);
        }
    };

    atualizar = async (req: RequestComId, res: Response) => {
        try {
            res.json(await this.atestadoService.atualizar(req.params.id, lerCorpo(req.body)));
        } catch (error) {
            tratarErro(error, res, 'Erro ao atualizar atestado', mensagens);
        }
    };

    excluir = async (req: RequestComId, res: Response) => {
        try {
            await this.atestadoService.excluir(req.params.id);
            res.status(204).send();
        } catch (error) {
            tratarErro(error, res, 'Erro ao excluir atestado', mensagens);
        }
    };
}
