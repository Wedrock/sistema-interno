import { Request, Response } from 'express'

import { Prisma } from '../../generated/prisma/client'
import { departamentosService, DadosDepartamento } from './departamentos.service'

type RequestComId = Request<{ id: string }>

function tratarErro(error: unknown, response: Response, mensagemPadrao: string) {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      response.status(409).json({ mensagem: 'Já existe um departamento com esse nome' })
      return
    }
    if (error.code === 'P2003') {
      response.status(409).json({ mensagem: 'Não é possível excluir: o departamento possui funcionários' })
      return
    }
  }

  console.error(error)
  response.status(500).json({ mensagem: mensagemPadrao })
}

async function listar(request: Request, response: Response) {
  try {
    const departamentos = await departamentosService.listar()

    response.json(departamentos)
  } catch (error) {
    tratarErro(error, response, 'Erro ao listar departamentos')
  }
}

async function buscarPorId(request: RequestComId, response: Response) {
  try {
    const departamento = await departamentosService.buscarPorId(request.params.id)

    if (!departamento) {
      response.status(404).json({ mensagem: 'Departamento não encontrado' })
      return
    }

    response.json(departamento)
  } catch (error) {
    tratarErro(error, response, 'Erro ao buscar departamento')
  }
}

async function criar(request: Request, response: Response) {
  const dados: DadosDepartamento = request.body

  try {
    const departamento = await departamentosService.criar(dados)

    response.status(201).json(departamento)
  } catch (error) {
    tratarErro(error, response, 'Erro ao criar departamento')
  }
}

async function atualizar(request: RequestComId, response: Response) {
  const { id } = request.params
  const dados: DadosDepartamento = request.body

  try {
    const departamentoExiste = await departamentosService.buscarPorId(id)

    if (!departamentoExiste) {
      response.status(404).json({ mensagem: 'Departamento não encontrado' })
      return
    }

    const departamento = await departamentosService.atualizar(id, dados)

    response.json(departamento)
  } catch (error) {
    tratarErro(error, response, 'Erro ao atualizar departamento')
  }
}

async function excluir(request: RequestComId, response: Response) {
  const { id } = request.params

  try {
    const departamentoExiste = await departamentosService.buscarPorId(id)

    if (!departamentoExiste) {
      response.status(404).json({ mensagem: 'Departamento não encontrado' })
      return
    }

    await departamentosService.excluir(id)

    response.status(204).send()
  } catch (error) {
    tratarErro(error, response, 'Erro ao excluir departamento')
  }
}

const departamentosController = {
  listar,
  buscarPorId,
  criar,
  atualizar,
  excluir,
}

export { departamentosController }
