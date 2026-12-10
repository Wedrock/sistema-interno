import { Prisma, StatusPeriferico } from '../../generated/prisma/client';
import { Paginacao } from '../../lib/http';
import { prisma } from '../../lib/prisma';

export interface DadosPeriferico {
    tipo: string;
    marca?: string | null;
    modelo?: string | null;
    numeroSerie?: string | null;
    patrimonio?: string | null;
    status?: StatusPeriferico;
    observacoes?: string | null;
    funcionarioId?: string | null;
    compraId?: string | null;
}

export interface FiltrosPeriferico {
    busca?: string;
    tipo?: string;
    status?: StatusPeriferico;
    funcionarioId?: string;
    semResponsavel?: boolean;
}

const incluir = {
    funcionario: { select: { id: true, nome: true, departamento: { select: { id: true, nome: true } } } },
    compra: { select: { id: true, descricao: true, dataCompra: true } },
} as const;

export class PerifericoService {
    async listar(filtros: FiltrosPeriferico, paginacao: Paginacao, orderBy: Prisma.PerifericoOrderByWithRelationInput) {
        const where: Prisma.PerifericoWhereInput = {
            status: filtros.status,
            ...(filtros.tipo && { tipo: { equals: filtros.tipo, mode: 'insensitive' } }),
            ...(filtros.semResponsavel === true
                ? { funcionarioId: null }
                : filtros.semResponsavel === false
                  ? { funcionarioId: { not: null } }
                  : { funcionarioId: filtros.funcionarioId }),
            ...(filtros.busca && {
                OR: (['marca', 'modelo', 'numeroSerie', 'patrimonio', 'tipo'] as const).map((campo) => ({
                    [campo]: { contains: filtros.busca, mode: 'insensitive' },
                })),
            }),
        };

        const [dados, total] = await prisma.$transaction([
            prisma.periferico.findMany({ where, orderBy, skip: paginacao.skip, take: paginacao.take, include: incluir }),
            prisma.periferico.count({ where }),
        ]);
        return { dados, total };
    }

    async buscarPorId(id: string) {
        return prisma.periferico.findUnique({ where: { id }, include: incluir });
    }

    async criar(dados: DadosPeriferico) {
        return prisma.periferico.create({
            data: { ...dados, status: dados.status ?? (dados.funcionarioId ? 'EM_USO' : 'DISPONIVEL') },
            include: incluir,
        });
    }

    async atualizar(id: string, dados: Partial<DadosPeriferico>) {
        return prisma.periferico.update({ where: { id }, data: dados, include: incluir });
    }

    async atribuir(id: string, funcionarioId: string) {
        return prisma.periferico.update({ where: { id }, data: { funcionarioId, status: 'EM_USO' }, include: incluir });
    }

    async devolver(id: string) {
        return prisma.periferico.update({ where: { id }, data: { funcionarioId: null, status: 'DISPONIVEL' }, include: incluir });
    }

    async excluir(id: string) {
        return prisma.periferico.delete({ where: { id } });
    }
}
