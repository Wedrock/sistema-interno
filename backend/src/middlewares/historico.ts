import { NextFunction, Request, Response } from 'express';

import { prisma } from '../lib/prisma';

const ACOES: Record<string, string> = {
    POST: 'CRIAR',
    PUT: 'ATUALIZAR',
    PATCH: 'ATUALIZAR',
    DELETE: 'EXCLUIR',
};

const CAMPOS_SENSIVEIS = ['senha', 'senhaHash', 'token'];

function limparDados(corpo: unknown) {
    if (!corpo || typeof corpo !== 'object' || Array.isArray(corpo) || Buffer.isBuffer(corpo)) return undefined;
    const copia: Record<string, unknown> = { ...(corpo as Record<string, unknown>) };
    for (const campo of CAMPOS_SENSIVEIS) delete copia[campo];
    return Object.keys(copia).length > 0 ? copia : undefined;
}

const REGEX_UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

function idDaUrl(url: string) {
    return url.split('?')[0].match(REGEX_UUID)?.[0];
}

export async function registrarHistorico(dados: {
    acao: string;
    entidade: string;
    entidadeId?: string;
    usuarioId?: string;
    detalhes?: Record<string, unknown>;
}) {
    try {
        await prisma.historicoAtividade.create({
            data: {
                acao: dados.acao,
                entidade: dados.entidade,
                entidadeId: dados.entidadeId,
                usuarioId: dados.usuarioId,
                detalhes: dados.detalhes as object | undefined,
            },
        });
    } catch (error) {
        // Falha ao gravar histórico não deve derrubar a requisição
        console.error('Erro ao registrar histórico', error);
    }
}

/**
 * Registra automaticamente no histórico toda criação, atualização e exclusão
 * bem-sucedida (status 2xx) feita nas rotas do router onde for aplicado.
 */
export function historico(entidade: string) {
    return (req: Request, res: Response, next: NextFunction) => {
        const acaoPadrao = ACOES[req.method];
        if (!acaoPadrao) {
            next();
            return;
        }

        let corpoResposta: unknown;
        const jsonOriginal = res.json.bind(res);
        res.json = (corpo: unknown) => {
            corpoResposta = corpo;
            return jsonOriginal(corpo);
        };

        res.on('finish', () => {
            if (res.statusCode < 200 || res.statusCode >= 300) return;

            const idResposta =
                corpoResposta && typeof corpoResposta === 'object' && 'id' in corpoResposta
                    ? String((corpoResposta as { id: unknown }).id)
                    : undefined;
            const idParam = typeof req.params.id === 'string' ? req.params.id : idDaUrl(req.originalUrl);

            // Rotas de ação como POST /:id/atribuir ou PATCH /:id/status viram ATRIBUIR / STATUS
            // e sub-recursos como DELETE /:id/anexos/:anexoId viram EXCLUIR_ANEXOS
            const trechos = req.path.split('/').filter(Boolean);
            const ultimoTrecho = trechos.at(-1);
            const penultimoTrecho = trechos.at(-2);
            let acao = acaoPadrao;
            if (ultimoTrecho && !REGEX_UUID.test(ultimoTrecho) && trechos.length > 1) {
                acao = ultimoTrecho.toUpperCase();
            } else if (penultimoTrecho && !REGEX_UUID.test(penultimoTrecho) && trechos.length > 2) {
                acao = `${acaoPadrao}_${penultimoTrecho.toUpperCase()}`;
            }

            void registrarHistorico({
                acao,
                entidade,
                entidadeId: idParam ?? idResposta,
                usuarioId: req.usuario?.id,
                detalhes: limparDados(req.body),
            });
        });

        next();
    };
}
