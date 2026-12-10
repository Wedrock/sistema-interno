import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';

import type { PapelUsuario } from '../../generated/prisma/client';
import { ErroHttp } from '../../lib/http';
import { prisma } from '../../lib/prisma';
import { segredoJwt } from '../../middlewares/autenticar';

export interface DadosUsuario {
    nome: string;
    email: string;
    senha: string;
    papel?: PapelUsuario;
    ativo?: boolean;
    funcionarioId?: string | null;
}

const camposPublicos = {
    id: true,
    nome: true,
    email: true,
    papel: true,
    ativo: true,
    funcionarioId: true,
    criadoEm: true,
    atualizadoEm: true,
} as const;

function validarSenha(senha: unknown) {
    if (typeof senha !== 'string' || senha.length < 8) {
        throw new ErroHttp(400, 'A senha deve ter pelo menos 8 caracteres');
    }
}

export class AuthService {
    async login(email: string, senha: string) {
        if (!email || !senha) {
            throw new ErroHttp(400, 'Informe email e senha');
        }

        const usuario = await prisma.usuario.findUnique({ where: { email } });
        const senhaConfere = usuario ? await bcrypt.compare(senha, usuario.senhaHash) : false;

        if (!usuario || !senhaConfere || !usuario.ativo) {
            throw new ErroHttp(401, 'Email ou senha inválidos');
        }

        const token = jwt.sign({ email: usuario.email, papel: usuario.papel }, segredoJwt(), {
            subject: usuario.id,
            expiresIn: (process.env.JWT_EXPIRES_IN ?? '8h') as SignOptions['expiresIn'],
        });

        const { senhaHash: _, ...publico } = usuario;
        return { token, usuario: publico };
    }

    async existeAlgumUsuario() {
        return (await prisma.usuario.count()) > 0;
    }

    async criar(dados: DadosUsuario) {
        validarSenha(dados.senha);
        const { senha, ...resto } = dados;

        return prisma.usuario.create({
            data: { ...resto, senhaHash: await bcrypt.hash(senha, 10) },
            select: camposPublicos,
        });
    }

    async atualizar(id: string, dados: Partial<DadosUsuario>) {
        const { senha, ...resto } = dados;
        if (senha !== undefined) validarSenha(senha);

        return prisma.usuario.update({
            where: { id },
            data: {
                ...resto,
                ...(senha !== undefined && { senhaHash: await bcrypt.hash(senha, 10) }),
            },
            select: camposPublicos,
        });
    }

    async listar() {
        return prisma.usuario.findMany({ orderBy: { nome: 'asc' }, select: camposPublicos });
    }

    async buscarPorId(id: string) {
        return prisma.usuario.findUnique({
            where: { id },
            select: { ...camposPublicos, funcionario: { select: { id: true, nome: true, cargo: true } } },
        });
    }
}
