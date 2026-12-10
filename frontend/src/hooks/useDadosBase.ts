// Dados usados em várias telas (selects, dashboard, cards): departamentos e todos os funcionários.

import { useQuery } from '@tanstack/react-query'

import { api, buscarTodos } from '@/lib/api'
import type { Departamento, Funcionario } from '@/types/api'

export const chaves = {
  departamentos: ['departamentos'] as const,
  todosFuncionarios: ['funcionarios', 'todos'] as const,
}

export function useDepartamentos() {
  const { data = [], ...resto } = useQuery({
    queryKey: chaves.departamentos,
    queryFn: () => api.get<Departamento[]>('/departamentos'),
  })
  return { departamentos: data, ...resto }
}

export function useTodosFuncionarios() {
  const { data = [], ...resto } = useQuery({
    queryKey: chaves.todosFuncionarios,
    queryFn: () => buscarTodos<Funcionario>('/funcionarios'),
  })
  return { funcionarios: data, ...resto }
}

/** Funções de busca de nome por id (para colunas e histórico). */
export function useNomes() {
  const { departamentos } = useDepartamentos()
  const { funcionarios } = useTodosFuncionarios()
  return {
    nomeDep: (id: string) => departamentos.find((d) => d.id === id)?.nome ?? '—',
    nomeFunc: (id: string) => funcionarios.find((f) => f.id === id)?.nome ?? '—',
  }
}
