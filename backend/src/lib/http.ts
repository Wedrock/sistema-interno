import { Request, Response } from 'express';

import { Prisma } from '../generated/prisma/client';

export type RequestComId = Request<{ id: string }>;

interface MensagensErro {
    duplicado?: string;
    relacao?: string;
    naoEncontrado?: string;
}

export class ErroHttp extends Error {
    constructor(public readonly status: number, mensagem: string) {
        super(mensagem);
    }
}

export function tratarErro(error: unknown, res: Response, mensagemPadrao: string, mensagens: MensagensErro = {}) {
    if (error instanceof ErroHttp) {
        res.status(error.status).json({ mensagem: error.message });
        return;
    }

    if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
            res.status(409).json({ mensagem: mensagens.duplicado ?? 'Registro duplicado' });
            return;
        }
        if (error.code === 'P2003') {
            res.status(400).json({ mensagem: mensagens.relacao ?? 'Registro relacionado não encontrado' });
            return;
        }
        if (error.code === 'P2025') {
            res.status(404).json({ mensagem: mensagens.naoEncontrado ?? 'Registro não encontrado' });
            return;
        }
    }

    if (error instanceof Prisma.PrismaClientValidationError) {
        res.status(400).json({ mensagem: 'Dados inválidos' });
        return;
    }

    console.error(error);
    res.status(500).json({ mensagem: mensagemPadrao });
}

// ---------- Paginação e filtros ----------

export interface Paginacao {
    pagina: number;
    porPagina: number;
    skip: number;
    take: number;
}

function primeiro(valor: unknown): string | undefined {
    if (Array.isArray(valor)) return primeiro(valor[0]);
    return typeof valor === 'string' && valor.trim() !== '' ? valor.trim() : undefined;
}

export function lerTexto(query: Request['query'], chave: string) {
    return primeiro(query[chave]);
}

export function lerBooleano(query: Request['query'], chave: string) {
    const valor = primeiro(query[chave]);
    if (valor === 'true') return true;
    if (valor === 'false') return false;
    return undefined;
}

export function lerData(query: Request['query'], chave: string) {
    const valor = primeiro(query[chave]);
    if (!valor) return undefined;
    const data = new Date(valor);
    if (Number.isNaN(data.getTime())) {
        throw new ErroHttp(400, `Data inválida em "${chave}"`);
    }
    return data;
}

export function lerEnum<T extends string>(query: Request['query'], chave: string, valores: readonly T[]) {
    const valor = primeiro(query[chave]);
    if (!valor) return undefined;
    if (!valores.includes(valor as T)) {
        throw new ErroHttp(400, `Valor inválido em "${chave}". Use: ${valores.join(', ')}`);
    }
    return valor as T;
}

export function lerPaginacao(query: Request['query'], porPaginaPadrao = 20): Paginacao {
    const pagina = Math.max(1, Number.parseInt(primeiro(query.pagina) ?? '1', 10) || 1);
    const porPaginaBruto = Number.parseInt(primeiro(query.porPagina) ?? String(porPaginaPadrao), 10) || porPaginaPadrao;
    const porPagina = Math.min(100, Math.max(1, porPaginaBruto));

    return { pagina, porPagina, skip: (pagina - 1) * porPagina, take: porPagina };
}

export function lerOrdenacao<T extends string>(query: Request['query'], camposPermitidos: readonly T[], padrao: T) {
    const campo = primeiro(query.ordenarPor);
    const ordem: 'asc' | 'desc' = primeiro(query.ordem) === 'desc' ? 'desc' : 'asc';
    const campoValido = campo && camposPermitidos.includes(campo as T) ? (campo as T) : padrao;

    return { [campoValido]: ordem } as Record<T, 'asc' | 'desc'>;
}

export function respostaPaginada<T>(dados: T[], total: number, { pagina, porPagina }: Paginacao) {
    return {
        dados,
        total,
        pagina,
        porPagina,
        totalPaginas: Math.ceil(total / porPagina),
    };
}
