import { Request, Response, Router } from 'express';

import { Prisma } from '../../generated/prisma/client';
import { lerData, lerPaginacao, lerTexto, respostaPaginada, tratarErro } from '../../lib/http';
import { prisma } from '../../lib/prisma';
import { autorizar } from '../../middlewares/autenticar';

// GET /historico?entidade=&entidadeId=&usuarioId=&acao=&de=&ate=&pagina=&porPagina=
async function listar(req: Request, res: Response) {
    try {
        const { query } = req;
        const paginacao = lerPaginacao(query, 50);
        const de = lerData(query, 'de');
        const ate = lerData(query, 'ate');

        const where: Prisma.HistoricoAtividadeWhereInput = {
            entidade: lerTexto(query, 'entidade'),
            entidadeId: lerTexto(query, 'entidadeId'),
            usuarioId: lerTexto(query, 'usuarioId'),
            acao: lerTexto(query, 'acao')?.toUpperCase(),
            ...((de || ate) && { criadoEm: { gte: de, lte: ate } }),
        };

        const [dados, total] = await prisma.$transaction([
            prisma.historicoAtividade.findMany({
                where,
                orderBy: { criadoEm: 'desc' },
                skip: paginacao.skip,
                take: paginacao.take,
                include: { usuario: { select: { id: true, nome: true, email: true } } },
            }),
            prisma.historicoAtividade.count({ where }),
        ]);

        res.json(respostaPaginada(dados, total, paginacao));
    } catch (error) {
        tratarErro(error, res, 'Erro ao listar histórico');
    }
}

const historicoRoutes = Router();

historicoRoutes.get('/', autorizar('ADMIN'), listar);

export { historicoRoutes };
