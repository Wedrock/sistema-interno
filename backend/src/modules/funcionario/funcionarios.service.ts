import { prisma } from '../../lib/prisma';

interface DadosFuncionario {
    nome: string;
    email: string;
    cargo: string;
    salario: number | string;
    dataAdmissao: string;
    ativo?: boolean;
    departamentoId: string;
}

function prepararDados(dados: Partial<DadosFuncionario>) {
    const { dataAdmissao, ...resto } = dados;

    return {
        ...resto,
        ...(dataAdmissao !== undefined && { dataAdmissao: new Date(dataAdmissao) }),
    };
}

export class FuncionarioService {
    async listar() {
        return prisma.funcionario.findMany({
            orderBy: { nome: 'asc' },
            include: { departamento: true },
        });
    }

    async buscarPorId(id: string) {
        return prisma.funcionario.findUnique({
            where: { id },
            include: { departamento: true },
        });
    }

    async criar(dados: DadosFuncionario) {
        return prisma.funcionario.create({
            data: prepararDados(dados) as DadosFuncionario & { dataAdmissao: Date },
        });
    }

    async atualizar(id: string, dados: Partial<DadosFuncionario>) {
        return prisma.funcionario.update({
            where: { id },
            data: prepararDados(dados),
        });
    }

    async excluir(id: string) {
        return prisma.funcionario.delete({
            where: { id },
        });
    }
}

export type { DadosFuncionario };
