import { Request, Response } from 'express';

import { StatusCompra } from '../../generated/prisma/client';
import { ErroHttp, lerData, lerEnum, lerOrdenacao, lerPaginacao, lerTexto, RequestComId, respostaPaginada, tratarErro } from '../../lib/http';
import { CompraService, DadosCompra, FiltrosCompra } from './compras.service';

const STATUS = Object.values(StatusCompra);
const CAMPOS_ORDENACAO = ['dataCompra', 'descricao', 'fornecedor', 'valorTotal', 'status', 'criadoEm'] as const;
const mensagens = { relacao: 'Departamento ou solicitante não encontrado', naoEncontrado: 'Compra não encontrada' };

function lerFiltros(req: Request): FiltrosCompra {
    const { query } = req;
    return {
        busca: lerTexto(query, 'busca'),
        status: lerEnum(query, 'status', STATUS),
        departamentoId: lerTexto(query, 'departamentoId'),
        solicitanteId: lerTexto(query, 'solicitanteId'),
        de: lerData(query, 'de'),
        ate: lerData(query, 'ate'),
    };
}

export class CompraController {
    constructor(private readonly compraService: CompraService) {}

    // GET /compras?busca=&status=&departamentoId=&solicitanteId=&de=&ate=&pagina=&porPagina=&ordenarPor=dataCompra&ordem=desc
    listar = async (req: Request, res: Response) => {
        try {
            const paginacao = lerPaginacao(req.query);
            const ordenacao = lerOrdenacao(req.query, CAMPOS_ORDENACAO, 'dataCompra');
            const { dados, total } = await this.compraService.listar(lerFiltros(req), paginacao, ordenacao);
            res.json(respostaPaginada(dados, total, paginacao));
        } catch (error) {
            tratarErro(error, res, 'Erro ao listar compras');
        }
    };

    resumo = async (req: Request, res: Response) => {
        try {
            res.json(await this.compraService.resumo(lerFiltros(req)));
        } catch (error) {
            tratarErro(error, res, 'Erro ao gerar resumo de compras');
        }
    };

    buscarPorId = async (req: RequestComId, res: Response) => {
        try {
            const compra = await this.compraService.buscarPorId(req.params.id);
            if (!compra) throw new ErroHttp(404, mensagens.naoEncontrado);
            res.json(compra);
        } catch (error) {
            tratarErro(error, res, 'Erro ao buscar compra');
        }
    };

    criar = async (req: Request, res: Response) => {
        try {
            const dados: DadosCompra = req.body;
            if (!dados?.descricao || dados.quantidade === undefined || dados.valorUnitario === undefined) {
                throw new ErroHttp(400, 'Informe descricao, quantidade e valorUnitario');
            }
            // Quem não é ADMIN só pode abrir solicitação; aprovação é feita pelo endpoint de status
            if (req.usuario!.papel !== 'ADMIN') {
                dados.status = 'SOLICITADA';
                dados.solicitanteId ??= req.usuario!.funcionarioId;
            }
            res.status(201).json(await this.compraService.criar(dados));
        } catch (error) {
            tratarErro(error, res, 'Erro ao registrar compra', mensagens);
        }
    };

    atualizar = async (req: RequestComId, res: Response) => {
        try {
            const dados: Partial<DadosCompra> = req.body;
            if (dados.status !== undefined) {
                throw new ErroHttp(400, 'Use PATCH /compras/:id/status para mudar o status');
            }
            res.json(await this.compraService.atualizar(req.params.id, dados));
        } catch (error) {
            tratarErro(error, res, 'Erro ao atualizar compra', mensagens);
        }
    };

    alterarStatus = async (req: RequestComId, res: Response) => {
        try {
            const { status } = req.body ?? {};
            if (!STATUS.includes(status)) {
                throw new ErroHttp(400, `Status inválido. Use: ${STATUS.join(', ')}`);
            }
            res.json(await this.compraService.alterarStatus(req.params.id, status));
        } catch (error) {
            tratarErro(error, res, 'Erro ao alterar status da compra', mensagens);
        }
    };

    excluir = async (req: RequestComId, res: Response) => {
        try {
            await this.compraService.excluir(req.params.id);
            res.status(204).send();
        } catch (error) {
            tratarErro(error, res, 'Erro ao excluir compra', mensagens);
        }
    };
}
