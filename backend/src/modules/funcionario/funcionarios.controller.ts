import { Request, Response } from 'express';

import { Prisma } from '../../generated/prisma/client';
import { ErroHttp, lerBooleano, lerData, lerOrdenacao, lerPaginacao, lerTexto, respostaPaginada } from '../../lib/http';
import { DadosFuncionario, FuncionarioService } from './funcionarios.service';

const CAMPOS_ORDENACAO = ['nome', 'cargo', 'salario', 'dataAdmissao', 'criadoEm'] as const;

type RequestComId = Request<{ id: string }>;

function tratarErro(error: unknown, res: Response, mensagemPadrao: string) {
    if (error instanceof ErroHttp) {
        res.status(error.status).json({ mensagem: error.message });
        return;
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
            res.status(409).json({ mensagem: 'Já existe um funcionário com esse email' });
            return;
        }
        if (error.code === 'P2003') {
            res.status(400).json({ mensagem: 'Departamento não encontrado' });
            return;
        }
    }

    console.error(error);
    res.status(500).json({ mensagem: mensagemPadrao });
}

export class FuncionarioController {
    constructor(private readonly funcionarioService: FuncionarioService) {}

    // GET /funcionarios?busca=&departamentoId=&cargo=&ativo=true&admissaoDe=&admissaoAte=&pagina=1&porPagina=20&ordenarPor=nome&ordem=asc
    listar = async (req: Request, res: Response) => {
        try {
            const { query } = req;
            const paginacao = lerPaginacao(query);
            const { dados, total } = await this.funcionarioService.listar(
                {
                    busca: lerTexto(query, 'busca'),
                    departamentoId: lerTexto(query, 'departamentoId'),
                    cargo: lerTexto(query, 'cargo'),
                    ativo: lerBooleano(query, 'ativo'),
                    admissaoDe: lerData(query, 'admissaoDe'),
                    admissaoAte: lerData(query, 'admissaoAte'),
                },
                paginacao,
                lerOrdenacao(query, CAMPOS_ORDENACAO, 'nome'),
            );
            res.json(respostaPaginada(dados, total, paginacao));
        } catch (error) {
            tratarErro(error, res, 'Erro ao listar funcionários');
        }
    };

    buscarPorId = async (req: RequestComId, res: Response) => {
        try {
            const funcionario = await this.funcionarioService.buscarPorId(req.params.id);

            if (!funcionario) {
                res.status(404).json({ mensagem: 'Funcionário não encontrado' });
                return;
            }

            res.json(funcionario);
        } catch (error) {
            tratarErro(error, res, 'Erro ao buscar funcionário');
        }
    };

    criar = async (req: Request, res: Response) => {
        const dados: DadosFuncionario = req.body;

        try {
            const funcionario = await this.funcionarioService.criar(dados);
            res.status(201).json(funcionario);
        } catch (error) {
            tratarErro(error, res, 'Erro ao criar funcionário');
        }
    };

    atualizar = async (req: RequestComId, res: Response) => {
        const { id } = req.params;
        const dados: Partial<DadosFuncionario> = req.body;

        try {
            const funcionarioExiste = await this.funcionarioService.buscarPorId(id);

            if (!funcionarioExiste) {
                res.status(404).json({ mensagem: 'Funcionário não encontrado' });
                return;
            }

            const funcionario = await this.funcionarioService.atualizar(id, dados);
            res.json(funcionario);
        } catch (error) {
            tratarErro(error, res, 'Erro ao atualizar funcionário');
        }
    };

    excluir = async (req: RequestComId, res: Response) => {
        const { id } = req.params;

        try {
            const funcionarioExiste = await this.funcionarioService.buscarPorId(id);

            if (!funcionarioExiste) {
                res.status(404).json({ mensagem: 'Funcionário não encontrado' });
                return;
            }

            await this.funcionarioService.excluir(id);
            res.status(204).send();
        } catch (error) {
            tratarErro(error, res, 'Erro ao excluir funcionário');
        }
    };
}
