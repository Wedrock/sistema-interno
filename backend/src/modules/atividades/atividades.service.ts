import { Prisma } from '../../generated/prisma/client';
import { Paginacao } from '../../lib/http';
import { prisma } from '../../lib/prisma';

export interface DadosAtividade {
    titulo: string;
    descricao?: string | null;
    data?: string;
    duracaoMinutos?: number | null;
    funcionarioId: string;
}

export interface FiltrosAtividade {
    funcionarioId?: string;
    departamentoId?: string;
    busca?: string;
    de?: Date;
    ate?: Date;
}

function prepararDados<T extends Partial<DadosAtividade>>(dados: T) {
    const { data, ...resto } = dados;
    return { ...resto, ...(data !== undefined && { data: new Date(data) }) };
}

function montarWhere(filtros: FiltrosAtividade): Prisma.AtividadeWhereInput {
    return {
        funcionarioId: filtros.funcionarioId,
        ...(filtros.departamentoId && { funcionario: { departamentoId: filtros.departamentoId } }),
        ...(filtros.busca && {
            OR: [
                { titulo: { contains: filtros.busca, mode: 'insensitive' } },
                { descricao: { contains: filtros.busca, mode: 'insensitive' } },
            ],
        }),
        ...((filtros.de || filtros.ate) && { data: { gte: filtros.de, lte: filtros.ate } }),
    };
}

const incluirFuncionario = { funcionario: { select: { id: true, nome: true, cargo: true, departamentoId: true } } };

export class AtividadeService {
    async listar(filtros: FiltrosAtividade, paginacao: Paginacao, orderBy: Prisma.AtividadeOrderByWithRelationInput) {
        const where = montarWhere(filtros);
        const [dados, total] = await prisma.$transaction([
            prisma.atividade.findMany({ where, orderBy: [orderBy, { criadoEm: 'desc' }], skip: paginacao.skip, take: paginacao.take, include: incluirFuncionario }),
            prisma.atividade.count({ where }),
        ]);
        return { dados, total };
    }

    // Quantidade de atividades e minutos registrados por funcionário no período
    async resumo(filtros: FiltrosAtividade) {
        const grupos = await prisma.atividade.groupBy({
            by: ['funcionarioId'],
            where: montarWhere(filtros),
            _count: { _all: true },
            _sum: { duracaoMinutos: true },
        });

        const funcionarios = await prisma.funcionario.findMany({
            where: { id: { in: grupos.map((g) => g.funcionarioId) } },
            select: { id: true, nome: true, cargo: true },
        });
        const porId = new Map(funcionarios.map((f) => [f.id, f]));

        return grupos
            .map((g) => ({
                funcionario: porId.get(g.funcionarioId),
                quantidade: g._count._all,
                totalMinutos: g._sum.duracaoMinutos ?? 0,
            }))
            .sort((a, b) => b.quantidade - a.quantidade);
    }

    async buscarPorId(id: string) {
        return prisma.atividade.findUnique({ where: { id }, include: incluirFuncionario });
    }

    async criar(dados: DadosAtividade) {
        return prisma.atividade.create({ data: prepararDados(dados), include: incluirFuncionario });
    }

    async atualizar(id: string, dados: Partial<DadosAtividade>) {
        return prisma.atividade.update({ where: { id }, data: prepararDados(dados), include: incluirFuncionario });
    }

    async excluir(id: string) {
        return prisma.atividade.delete({ where: { id } });
    }
}
