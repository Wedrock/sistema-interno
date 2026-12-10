import { api } from '@/lib/api'

export const departamentosApi = {
  salvar: ({ id, nome }: { id?: string; nome: string }) =>
    id ? api.put(`/departamentos/${id}`, { nome }) : api.post('/departamentos', { nome }),
  excluir: (id: string) => api.delete(`/departamentos/${id}`),
}
