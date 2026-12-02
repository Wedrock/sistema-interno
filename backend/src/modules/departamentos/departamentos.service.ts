import { prisma } from '../../lib/prisma';

interface DadosDepartamento {
    nome: string;
}

async function listar() {
    return prisma.departamento.findMany({
        orderBy: { nome: 'asc' },
    });
}   

async function buscarPorId(id: string) {
    return prisma.departamento.findUnique({
        where: { id },
    });
}

async function criar(dados: DadosDepartamento) {
    return prisma.departamento.create({
        data: dados,
    });
}

async function atualizar(id: string, dados: DadosDepartamento) {
    return prisma.departamento.update({
        where: { id },
        data: dados,
    });
}

async function excluir (id: string) {
    return prisma.departamento.delete({
        where: { id },
    });
}

const  departamentosService = {
    listar,
    buscarPorId,
    criar,
    atualizar,
    excluir,
};

export { departamentosService };
export type { DadosDepartamento };
