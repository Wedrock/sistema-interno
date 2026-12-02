import type { PapelUsuario } from '../generated/prisma/client';

declare global {
    namespace Express {
        interface Request {
            usuario?: {
                id: string;
                email: string;
                papel: PapelUsuario;
                funcionarioId: string | null;
            };
        }
    }
}

export {};
