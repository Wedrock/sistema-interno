import { Prisma } from '../../generated/prisma/client';
import { Paginacao } from '../../lib/http';
import { prisma } from '../../lib/prisma';

export interface DadosAtestado {
    funcionarioId: string;
    dataInicio: Date;
    dataFim: Date;
    cid?: string | null;
    motivo?: string | null;
    observacoes?: string | null;
}

export interface FiltrosAtestado {
    funcionarioId?: string;
    de?: Date;
    ate?: Date;
}

const incluir = {
    funcionario: { select: { id: true, nome: true, departamento: { select: { id: true, nome: true } } } },
} as const;

export class AtestadoService {
    async listar(filtros: FiltrosAtestado, paginacao: Paginacao, orderBy: Prisma.AtestadoOrderByWithRelationInput) {
        const where: Prisma.AtestadoWhereInput = {
            funcionarioId: filtros.funcionarioId,
            ...(filtros.de && { dataFim: { gte: filtros.de } }),
            ...(filtros.ate && { dataInicio: { lte: filtros.ate } }),
        };

        const [dados, total] = await prisma.$transaction([
            prisma.atestado.findMany({ where, orderBy, skip: paginacao.skip, take: paginacao.take, include: incluir }),
            prisma.atestado.count({ where }),
        ]);
        return { dados, total };
    }

    async buscarPorId(id: string) {
        return prisma.atestado.findUnique({ where: { id }, include: incluir });
    }

    async criar(dados: DadosAtestado) {
        return prisma.atestado.create({ data: dados, include: incluir });
    }

    async atualizar(id: string, dados: Partial<DadosAtestado>) {
        return prisma.atestado.update({ where: { id }, data: dados, include: incluir });
    }

    async excluir(id: string) {
        return prisma.atestado.delete({ where: { id } });
    }
}
