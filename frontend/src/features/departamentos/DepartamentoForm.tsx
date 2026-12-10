import { ModalForm } from '@/components/ui/Modal'
import { chaves } from '@/hooks/useDadosBase'
import { useFormulario } from '@/hooks/useFormulario'
import { useMutacao } from '@/hooks/useMutacao'
import type { Departamento } from '@/types/api'

import { departamentosApi } from './api'

export function DepartamentoForm({ departamento: d, onFechar }: { departamento: Departamento | null; onFechar: () => void }) {
  const { valores, campo } = useFormulario({ nome: d?.nome ?? '' })

  const salvar = useMutacao(departamentosApi.salvar, {
    invalidar: [chaves.departamentos, ['funcionarios']],
    sucesso: d ? 'Departamento atualizado' : 'Departamento criado',
    aoConcluir: onFechar,
  })

  return (
    <ModalForm
      titulo={d ? 'Editar departamento' : 'Novo departamento'}
      larguraMax={400}
      onFechar={onFechar}
      onSubmit={() => salvar.mutate({ id: d?.id, nome: valores.nome.trim() })}
      salvando={salvar.isPending}
    >
      <label>Nome</label>
      <input {...campo('nome')} required />
    </ModalForm>
  )
}
