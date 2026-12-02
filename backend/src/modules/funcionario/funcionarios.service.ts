import { Prisma } from '../../generated/prisma/client';
import { Paginacao } from '../../lib/http';
import { prisma } from '../../lib/prisma';

interface FiltrosFuncionario {
    busca?: string;
    departamentoId?: string;
    cargo?: string;
    ativo?: boolean;
    admissaoDe?: Date;
    admissaoAte?: Date;
}

interface DadosFuncionario {
    nome: string;
    email: string;
    cargo: string;
    salario: number | string;
    dataAdmissao: string;
    ativo?: boolean;
    departamentoId: string;
}

function prepararDados(dados: Partial<DadosFuncionario>) {
    const { dataAdmissao, ...resto } = dados;

    return {
        ...resto,
        ...(dataAdmissao !== undefined && { dataAdmissao: new Date(dataAdmissao) }),
    };
}

export class FuncionarioService {
    async listar(
        filtros: FiltrosFuncionario,
        paginacao: Paginacao,
        orderBy: Prisma.FuncionarioOrderByWithRelationInput = { nome: 'asc' },
    ) {
        const where: Prisma.FuncionarioWhereInput = {
            departamentoId: filtros.departamentoId,
            ativo: filtros.ativo,
            ...(filtros.cargo && { cargo: { contains: filtros.cargo, mode: 'insensitive' } }),
            ...(filtros.busca && {
                OR: [
                    { nome: { contains: filtros.busca, mode: 'insensitive' } },
                    { email: { contains: filtros.busca, mode: 'insensitive' } },
                ],
            }),
            ...((filtros.admissaoDe || filtros.admissaoAte) && {
                dataAdmissao: { gte: filtros.admissaoDe, lte: filtros.admissaoAte },
            }),
        };

        const [dados, total] = await prisma.$transaction([
            prisma.funcionario.findMany({
                where,
                orderBy,
                skip: paginacao.skip,
                take: paginacao.take,
                include: { departamento: true },
            }),
            prisma.funcionario.count({ where }),
        ]);

        return { dados, total };
    }

    async buscarPorId(id: string) {
        return prisma.funcionario.findUnique({
            where: { id },
            include: { departamento: true },
        });
    }

    async criar(dados: DadosFuncionario) {
        return prisma.funcionario.create({
            data: prepararDados(dados) as DadosFuncionario & { dataAdmissao: Date },
        });
    }

    async atualizar(id: string, dados: Partial<DadosFuncionario>) {
        return prisma.funcionario.update({
            where: { id },
            data: prepararDados(dados),
        });
    }

    async excluir(id: string) {
        return prisma.funcionario.delete({
            where: { id },
        });
    }
}

export type { DadosFuncionario, FiltrosFuncionario };
