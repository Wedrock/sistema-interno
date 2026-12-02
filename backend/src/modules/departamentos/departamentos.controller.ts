import { Request, Response } from 'express'

import { departamentosService, DadosDepartamento } from './departamentos.service'

type RequestComId = Request<{ id: string }>

async function listar(request: Request, response: Response) {
  const departamentos = await departamentosService.listar()

  response.json(departamentos)
}

async function buscarPorId(request: RequestComId, response: Response) {
  const departamento = await departamentosService.buscarPorId(request.params.id)

  if (!departamento) {
    response.status(404).json({ mensagem: 'Departamento não encontrado' })
    return
  }

  response.json(departamento)
}

async function criar(request: Request, response: Response) {
  const dados: DadosDepartamento = request.body

  const departamento = await departamentosService.criar(dados)

  response.status(201).json(departamento)
}

async function atualizar(request: RequestComId, response: Response) {
  const { id } = request.params
  const dados: DadosDepartamento = request.body

  const departamentoExiste = await departamentosService.buscarPorId(id)

  if (!departamentoExiste) {
    response.status(404).json({ mensagem: 'Departamento não encontrado' })
    return
  }

  const departamento = await departamentosService.atualizar(id, dados)

  response.json(departamento)
}

async function excluir(request: RequestComId, response: Response) {
  const { id } = request.params

  const departamentoExiste = await departamentosService.buscarPorId(id)

  if (!departamentoExiste) {
    response.status(404).json({ mensagem: 'Departamento não encontrado' })
    return
  }

  await departamentosService.excluir(id)

  response.status(204).send()
}

const departamentosController = {
  listar,
  buscarPorId,
  criar,
  atualizar,
  excluir,
}

export { departamentosController }