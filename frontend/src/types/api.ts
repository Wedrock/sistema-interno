// Tipos que espelham as respostas da API (backend/prisma/schema.prisma).
// Decimais do Prisma chegam como string no JSON.

export type Papel = 'ADMIN' | 'USUARIO'
export type StatusCompra = 'SOLICITADA' | 'APROVADA' | 'RECEBIDA' | 'CANCELADA'
export type StatusPeriferico = 'DISPONIVEL' | 'EM_USO' | 'MANUTENCAO' | 'DESCARTADO'

export interface Paginado<T> {
  dados: T[]
  pagina: number
  porPagina: number
  total: number
  totalPaginas: number
}

export interface Departamento {
  id: string
  nome: string
  criadoEm: string
}

export interface Funcionario {
  id: string
  nome: string
  email: string
  cargo: string
  salario: string
  dataAdmissao: string
  ativo: boolean
  departamentoId: string
  departamento?: { id: string; nome: string }
}

export interface Usuario {
  id: string
  nome: string
  email: string
  papel: Papel
  ativo: boolean
  funcionarioId: string | null
  criadoEm: string
}

export interface UsuarioLogado extends Usuario {
  funcionario: { id: string; nome: string; cargo: string } | null
}

interface FuncionarioResumido {
  id: string
  nome: string
  cargo: string
}

export interface Atividade {
  id: string
  titulo: string
  descricao: string | null
  data: string
  duracaoMinutos: number | null
  funcionarioId: string
  funcionario: FuncionarioResumido
}

export interface Atestado {
  id: string
  funcionarioId: string
  dataInicio: string
  dataFim: string
  cid: string | null
  motivo: string | null
  observacoes: string | null
  criadoEm: string
  funcionario: { id: string; nome: string; departamento: { id: string; nome: string } | null }
  anexos: AnexoAtestado[]
}

export interface AnexoAtestado {
  id: string
  nome: string
  tipo: string
  tamanho: number
  criadoEm: string
}

export interface ResumoAtividade {
  funcionarioId: string
  quantidade: number
  totalMinutos: number
  funcionario: FuncionarioResumido | null
}

export interface Compra {
  id: string
  descricao: string
  fornecedor: string | null
  notaFiscal: string | null
  quantidade: number
  valorUnitario: string
  valorTotal: string
  dataCompra: string
  status: StatusCompra
  departamentoId: string | null
  departamento: { id: string; nome: string } | null
  solicitanteId: string | null
  solicitante: { id: string; nome: string } | null
  _count: { perifericos: number }
}

export interface ResumoCompras {
  quantidade: number
  valorTotal: string | number
  porStatus: { status: StatusCompra; quantidade: number; valorTotal: string | number }[]
}

export interface Periferico {
  id: string
  tipo: string
  marca: string | null
  modelo: string | null
  numeroSerie: string | null
  patrimonio: string | null
  status: StatusPeriferico
  observacoes: string | null
  funcionarioId: string | null
  funcionario: { id: string; nome: string; departamento?: { nome: string } | null } | null
  compraId: string | null
  compra: { id: string; descricao: string; dataCompra: string } | null
}

export interface RegistroHistorico {
  id: string
  acao: string
  entidade: string
  entidadeId: string | null
  detalhes: Record<string, unknown> | null
  criadoEm: string
  usuario: { id: string; nome: string; email: string } | null
}
