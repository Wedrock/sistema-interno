import { Prisma, StatusCompra } from '../../generated/prisma/client';
import { ErroHttp, Paginacao } from '../../lib/http';
import { prisma } from '../../lib/prisma';

export interface DadosCompra {
    descricao: string;
    fornecedor?: string | null;
    quantidade: number;
    valorUnitario: number | string;
    dataCompra?: string;
    notaFiscal?: string | null;
    status?: StatusCompra;
    departamentoId?: string | null;
    solicitanteId?: string | null;
}

export interface FiltrosCompra {
    busca?: string;
    status?: StatusCompra;
    departamentoId?: string;
    solicitanteId?: string;
    de?: Date;
    ate?: Date;
}

const incluir = {
    departamento: { select: { id: true, nome: true } },
    solicitante: { select: { id: true, nome: true } },
    _count: { select: { perifericos: true } },
} as const;

function calcularTotal(quantidade: number, valorUnitario: number | string | Prisma.Decimal) {
    if (!Number.isInteger(Number(quantidade)) || Number(quantidade) <= 0) {
        throw new ErroHttp(400, 'Quantidade deve ser um inteiro maior que zero');
    }
    const unitario = new Prisma.Decimal(valorUnitario);
    if (unitario.isNegative()) throw new ErroHttp(400, 'Valor unitário não pode ser negativo');
    return unitario.mul(quantidade);
}

function montarWhere(filtros: FiltrosCompra): Prisma.CompraWhereInput {
    return {
        status: filtros.status,
        departamentoId: filtros.departamentoId,
        solicitanteId: filtros.solicitanteId,
        ...(filtros.busca && {
            OR: [
                { descricao: { contains: filtros.busca, mode: 'insensitive' } },
                { fornecedor: { contains: filtros.busca, mode: 'insensitive' } },
                { notaFiscal: { contains: filtros.busca, mode: 'insensitive' } },
            ],
        }),
        ...((filtros.de || filtros.ate) && { dataCompra: { gte: filtros.de, lte: filtros.ate } }),
    };
}

export class CompraService {
    async listar(filtros: FiltrosCompra, paginacao: Paginacao, orderBy: Prisma.CompraOrderByWithRelationInput) {
        const where = montarWhere(filtros);
        const [dados, total] = await prisma.$transaction([
            prisma.compra.findMany({ where, orderBy: [orderBy, { criadoEm: 'desc' }], skip: paginacao.skip, take: paginacao.take, include: incluir }),
            prisma.compra.count({ where }),
        ]);
        return { dados, total };
    }

    // Total gasto agrupado por status e por departamento (respeita os filtros)
    async resumo(filtros: FiltrosCompra) {
        const where = montarWhere(filtros);
        const [geral, porStatus, porDepartamento] = await Promise.all([
            prisma.compra.aggregate({ where, _count: { _all: true }, _sum: { valorTotal: true } }),
            prisma.compra.groupBy({ by: ['status'], where, _count: { _all: true }, _sum: { valorTotal: true } }),
            prisma.compra.groupBy({ by: ['departamentoId'], where, _count: { _all: true }, _sum: { valorTotal: true } }),
        ]);

        const departamentos = await prisma.departamento.findMany({
            where: { id: { in: porDepartamento.map((d) => d.departamentoId).filter((id): id is string => !!id) } },
            select: { id: true, nome: true },
        });
        const nomes = new Map(departamentos.map((d) => [d.id, d.nome]));

        return {
            quantidade: geral._count._all,
            valorTotal: geral._sum.valorTotal ?? 0,
            porStatus: porStatus.map((s) => ({ status: s.status, quantidade: s._count._all, valorTotal: s._sum.valorTotal ?? 0 })),
            porDepartamento: porDepartamento.map((d) => ({
                departamentoId: d.departamentoId,
                departamento: d.departamentoId ? nomes.get(d.departamentoId) : 'Sem departamento',
                quantidade: d._count._all,
                valorTotal: d._sum.valorTotal ?? 0,
            })),
        };
    }

    async buscarPorId(id: string) {
        return prisma.compra.findUnique({
            where: { id },
            include: { ...incluir, perifericos: { select: { id: true, tipo: true, marca: true, modelo: true, patrimonio: true } } },
        });
    }

    async criar(dados: DadosCompra) {
        const { dataCompra, ...resto } = dados;
        return prisma.compra.create({
            data: {
                ...resto,
                valorTotal: calcularTotal(dados.quantidade, dados.valorUnitario),
                ...(dataCompra !== undefined && { dataCompra: new Date(dataCompra) }),
            },
            include: incluir,
        });
    }

    async atualizar(id: string, dados: Partial<DadosCompra>) {
        const atual = await prisma.compra.findUnique({ where: { id } });
        if (!atual) throw new ErroHttp(404, 'Compra não encontrada');

        const { dataCompra, ...resto } = dados;
        const quantidade = dados.quantidade ?? atual.quantidade;
        const valorUnitario = dados.valorUnitario ?? atual.valorUnitario;

        return prisma.compra.update({
            where: { id },
            data: {
                ...resto,
                valorTotal: calcularTotal(quantidade, valorUnitario),
                ...(dataCompra !== undefined && { dataCompra: new Date(dataCompra) }),
            },
            include: incluir,
        });
    }

    async alterarStatus(id: string, status: StatusCompra) {
        return prisma.compra.update({ where: { id }, data: { status }, include: incluir });
    }

    async excluir(id: string) {
        return prisma.compra.delete({ where: { id } });
    }
}
