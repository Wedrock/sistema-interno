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

export interface DadosAnexo {
    nome: string;
    tipo: string;
    dados: Buffer;
}

// Metadados do anexo (sem os bytes, que só vêm na rota de download)
const camposAnexo = { id: true, nome: true, tipo: true, tamanho: true, criadoEm: true } as const;

const registroAnexo = (anexo: DadosAnexo) => ({
    nome: anexo.nome,
    tipo: anexo.tipo,
    tamanho: anexo.dados.length,
    dados: new Uint8Array(anexo.dados),
});

const incluir = {
    funcionario: { select: { id: true, nome: true, departamento: { select: { id: true, nome: true } } } },
    anexos: { select: camposAnexo, orderBy: { criadoEm: 'asc' } },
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

    /** Cria o atestado já com os comprovantes, tudo numa única operação. */
    async criar(dados: DadosAtestado, anexos: DadosAnexo[]) {
        return prisma.atestado.create({
            data: { ...dados, anexos: { create: anexos.map(registroAnexo) } },
            include: incluir,
        });
    }

    async atualizar(id: string, dados: Partial<DadosAtestado>) {
        return prisma.atestado.update({ where: { id }, data: dados, include: incluir });
    }

    async excluir(id: string) {
        return prisma.atestado.delete({ where: { id } });
    }

    async adicionarAnexo(atestadoId: string, anexo: DadosAnexo) {
        return prisma.atestadoAnexo.create({
            data: { atestadoId, ...registroAnexo(anexo) },
            select: camposAnexo,
        });
    }

    async buscarAnexo(atestadoId: string, anexoId: string) {
        return prisma.atestadoAnexo.findFirst({ where: { id: anexoId, atestadoId } });
    }

    /** Exclui o anexo, mas nunca o último: todo atestado precisa de comprovante. */
    async excluirAnexo(atestadoId: string, anexoId: string): Promise<'ok' | 'naoEncontrado' | 'ultimo'> {
        return prisma.$transaction(async (tx) => {
            const anexos = await tx.atestadoAnexo.findMany({ where: { atestadoId }, select: { id: true } });
            if (!anexos.some((a) => a.id === anexoId)) return 'naoEncontrado';
            if (anexos.length <= 1) return 'ultimo';
            await tx.atestadoAnexo.delete({ where: { id: anexoId } });
            return 'ok';
        });
    }
}
