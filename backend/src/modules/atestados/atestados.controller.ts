import { Request, Response } from 'express';
import path from 'node:path';

import { ErroHttp, lerData, lerOrdenacao, lerPaginacao, lerTexto, RequestComId, respostaPaginada, tratarErro } from '../../lib/http';
import { AtestadoService, DadosAnexo, DadosAtestado } from './atestados.service';

const CAMPOS_ORDENACAO = ['dataInicio', 'dataFim', 'criadoEm'] as const;
export const TIPOS_ANEXO = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
export const TAMANHO_MAX_ANEXO = 10 * 1024 * 1024; // 10 MB
export const MAX_ANEXOS_CRIACAO = 5;
// Formulário de criação: até 5 arquivos de 10 MB + folga para os campos e separadores do multipart
export const LIMITE_FORMULARIO = TAMANHO_MAX_ANEXO * MAX_ANEXOS_CRIACAO + 1024 * 1024;

type RequestAnexo = Request<{ id: string; anexoId: string }>;

const mensagens = {
    relacao: 'Funcionário não encontrado',
    naoEncontrado: 'Atestado não encontrado',
};

function converterData(valor: unknown, campo: string) {
    if (valor === undefined || valor === null || valor === '') return undefined;
    const data = new Date(String(valor));
    if (Number.isNaN(data.getTime())) throw new ErroHttp(400, `Data inválida em "${campo}"`);
    return data;
}

function lerCorpo(body: any): Partial<DadosAtestado> {
    const dados: Partial<DadosAtestado> = {
        funcionarioId: body?.funcionarioId,
        dataInicio: converterData(body?.dataInicio, 'dataInicio'),
        dataFim: converterData(body?.dataFim, 'dataFim'),
        cid: body?.cid,
        motivo: body?.motivo,
        observacoes: body?.observacoes,
    };
    if (dados.dataInicio && dados.dataFim && dados.dataFim < dados.dataInicio) {
        throw new ErroHttp(400, 'A data final não pode ser anterior à data inicial');
    }
    return dados;
}

function validarAnexo(tipo: string, tamanho: number, nome: string) {
    if (!TIPOS_ANEXO.includes(tipo)) throw new ErroHttp(400, `"${nome}": envie uma imagem (JPG, PNG, WEBP) ou um PDF`);
    if (tamanho === 0) throw new ErroHttp(400, `"${nome}": arquivo vazio`);
    if (tamanho > TAMANHO_MAX_ANEXO) throw new ErroHttp(400, `"${nome}" passa de 10 MB`);
}

const nomeSeguro = (nome: string) => path.basename(nome || 'anexo').slice(0, 200) || 'anexo';

/** Lê o corpo multipart/form-data (já recebido como Buffer) com o parser nativo do Node. */
async function lerFormulario(req: Request): Promise<FormData> {
    const tipo = req.headers['content-type'] ?? '';
    if (!tipo.toLowerCase().startsWith('multipart/form-data') || !Buffer.isBuffer(req.body)) {
        throw new ErroHttp(400, 'Envie o atestado junto com a foto ou PDF do comprovante');
    }
    try {
        return await new Response(new Uint8Array(req.body), { headers: { 'content-type': tipo } }).formData();
    } catch {
        throw new ErroHttp(400, 'Formulário inválido');
    }
}

/** Admin escolhe o funcionário; usuário comum só registra para si mesmo. */
function funcionarioPermitido(req: Request, funcionarioId: string | undefined) {
    const usuario = req.usuario!;
    if (usuario.papel === 'ADMIN') {
        if (!funcionarioId) throw new ErroHttp(400, 'Informe o funcionário');
        return funcionarioId;
    }
    if (!usuario.funcionarioId) throw new ErroHttp(403, 'Seu usuário não está vinculado a um funcionário');
    if (funcionarioId && funcionarioId !== usuario.funcionarioId) {
        throw new ErroHttp(403, 'Você só pode registrar atestados para você mesmo');
    }
    return usuario.funcionarioId;
}

export class AtestadoController {
    constructor(private readonly atestadoService: AtestadoService) {}

    listar = async (req: Request, res: Response) => {
        try {
            const { query } = req;
            const paginacao = lerPaginacao(query);
            const { dados, total } = await this.atestadoService.listar(
                {
                    funcionarioId: lerTexto(query, 'funcionarioId'),
                    de: lerData(query, 'de'),
                    ate: lerData(query, 'ate'),
                },
                paginacao,
                lerOrdenacao(query, CAMPOS_ORDENACAO, 'dataInicio'),
            );
            res.json(respostaPaginada(dados, total, paginacao));
        } catch (error) {
            tratarErro(error, res, 'Erro ao listar atestados');
        }
    };

    buscarPorId = async (req: RequestComId, res: Response) => {
        try {
            const atestado = await this.atestadoService.buscarPorId(req.params.id);
            if (!atestado) throw new ErroHttp(404, mensagens.naoEncontrado);
            res.json(atestado);
        } catch (error) {
            tratarErro(error, res, 'Erro ao buscar atestado');
        }
    };

    buscarPorFuncionario = async (req: Request, res: Response) => {
        try {
            const funcionarioId = funcionarioPermitido(req, lerTexto(req.query, 'funcionarioId'));
            const { query } = req;
            const paginacao = lerPaginacao(query);
            const { dados, total } = await this.atestadoService.listar(
                {
                    funcionarioId,
                    de: lerData(query, 'de'),
                    ate: lerData(query, 'ate'),
                },
                paginacao,
                lerOrdenacao(query, CAMPOS_ORDENACAO, 'dataInicio'),
            );
            res.json(respostaPaginada(dados, total, paginacao));
        } catch (error) {
            tratarErro(error, res, 'Erro ao listar atestados do funcionário');
        }
    }

    criar = async (req: Request, res: Response) => {
        try {
            const form = await lerFormulario(req);

            let corpo: unknown;
            try {
                corpo = JSON.parse(String(form.get('dados') ?? ''));
            } catch {
                throw new ErroHttp(400, 'Campo "dados" inválido');
            }
            const dados = lerCorpo(corpo);
            if (!dados.dataInicio || !dados.dataFim) throw new ErroHttp(400, 'Informe a data inicial e a final');
            dados.funcionarioId = funcionarioPermitido(req, dados.funcionarioId);

            const arquivos = form.getAll('anexos').filter((x): x is File => typeof x !== 'string');
            if (arquivos.length === 0) throw new ErroHttp(400, 'Anexe a foto ou o PDF do atestado');
            if (arquivos.length > MAX_ANEXOS_CRIACAO) throw new ErroHttp(400, `Envie no máximo ${MAX_ANEXOS_CRIACAO} arquivos`);

            const anexos: DadosAnexo[] = [];
            for (const arquivo of arquivos) {
                const tipo = arquivo.type.split(';')[0].trim().toLowerCase();
                validarAnexo(tipo, arquivo.size, arquivo.name);
                anexos.push({ nome: nomeSeguro(arquivo.name), tipo, dados: Buffer.from(await arquivo.arrayBuffer()) });
            }

            // O histórico registra os campos do atestado, não o corpo binário
            req.body = { ...dados, anexos: anexos.map((a) => a.nome) };
            res.status(201).json(await this.atestadoService.criar(dados as DadosAtestado, anexos));
        } catch (error) {
            tratarErro(error, res, 'Erro ao cadastrar atestado', mensagens);
        }
    };

    atualizar = async (req: RequestComId, res: Response) => {
        try {
            res.json(await this.atestadoService.atualizar(req.params.id, lerCorpo(req.body)));
        } catch (error) {
            tratarErro(error, res, 'Erro ao atualizar atestado', mensagens);
        }
    };

    excluir = async (req: RequestComId, res: Response) => {
        try {
            await this.atestadoService.excluir(req.params.id);
            res.status(204).send();
        } catch (error) {
            tratarErro(error, res, 'Erro ao excluir atestado', mensagens);
        }
    };

    adicionarAnexo = async (req: RequestComId, res: Response) => {
        try {
            const tipo = req.headers['content-type']?.split(';')[0].trim().toLowerCase() ?? '';
            let nome = 'anexo';
            try {
                nome = decodeURIComponent(String(req.headers['x-nome-arquivo'] ?? '')) || nome;
            } catch {}
            nome = nomeSeguro(nome);
            validarAnexo(tipo, Buffer.isBuffer(req.body) ? req.body.length : 0, nome);

            const anexo = await this.atestadoService.adicionarAnexo(req.params.id, { nome, tipo, dados: req.body });
            res.status(201).json(anexo);
        } catch (error) {
            tratarErro(error, res, 'Erro ao anexar arquivo', { relacao: mensagens.naoEncontrado });
        }
    };

    baixarAnexo = async (req: RequestAnexo, res: Response) => {
        try {
            const anexo = await this.atestadoService.buscarAnexo(req.params.id, req.params.anexoId);
            if (!anexo) throw new ErroHttp(404, 'Anexo não encontrado');
            res.setHeader('Content-Type', anexo.tipo);
            res.setHeader('Content-Disposition', `inline; filename*=UTF-8''${encodeURIComponent(anexo.nome)}`);
            res.setHeader('X-Content-Type-Options', 'nosniff');
            res.send(Buffer.from(anexo.dados));
        } catch (error) {
            tratarErro(error, res, 'Erro ao baixar anexo');
        }
    };

    excluirAnexo = async (req: RequestAnexo, res: Response) => {
        try {
            const resultado = await this.atestadoService.excluirAnexo(req.params.id, req.params.anexoId);
            if (resultado === 'naoEncontrado') throw new ErroHttp(404, 'Anexo não encontrado');
            if (resultado === 'ultimo') throw new ErroHttp(400, 'O atestado precisa ter ao menos um comprovante');
            res.status(204).send();
        } catch (error) {
            tratarErro(error, res, 'Erro ao excluir anexo');
        }
    };
}