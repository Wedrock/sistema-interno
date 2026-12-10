import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';

import type { PapelUsuario } from '../generated/prisma/client';
import { prisma } from '../lib/prisma';

interface PayloadToken {
    sub: string;
    email: string;
    papel: PapelUsuario;
}

export function segredoJwt() {
    const segredo = process.env.JWT_SECRET;
    if (!segredo) {
        throw new Error('JWT_SECRET não configurado no .env');
    }
    return segredo;
}

export async function autenticar(req: Request, res: Response, next: NextFunction) {
    const [tipo, token] = req.headers.authorization?.split(' ') ?? [];

    if (tipo !== 'Bearer' || !token) {
        res.status(401).json({ mensagem: 'Token não informado' });
        return;
    }

    let payload: PayloadToken;
    try {
        payload = jwt.verify(token, segredoJwt()) as PayloadToken;
    } catch {
        res.status(401).json({ mensagem: 'Token inválido ou expirado' });
        return;
    }

    // Garante que o usuário ainda existe e está ativo (permite desativar acesso na hora)
    const usuario = await prisma.usuario.findUnique({
        where: { id: payload.sub },
        select: { id: true, email: true, papel: true, ativo: true, funcionarioId: true },
    });

    if (!usuario || !usuario.ativo) {
        res.status(401).json({ mensagem: 'Usuário inativo ou inexistente' });
        return;
    }

    req.usuario = { id: usuario.id, email: usuario.email, papel: usuario.papel, funcionarioId: usuario.funcionarioId };
    next();
}

export function autorizar(...papeis: PapelUsuario[]) {
    return (req: Request, res: Response, next: NextFunction) => {
        if (!req.usuario || !papeis.includes(req.usuario.papel)) {
            res.status(403).json({ mensagem: 'Acesso negado' });
            return;
        }
        next();
    };
}
