import { OpcoesDepartamentos } from '@/components/ui/Filtros'
import { Campo, ModalForm } from '@/components/ui/Modal'
import { useDepartamentos } from '@/hooks/useDadosBase'
import { useFormulario } from '@/hooks/useFormulario'
import { useMutacao } from '@/hooks/useMutacao'
import type { Funcionario } from '@/types/api'

import { funcionariosApi } from './api'

interface Props {
  funcionario: Funcionario | null // null = novo
  onFechar: () => void
}

export function FuncionarioForm({ funcionario: f, onFechar }: Props) {
  const { departamentos } = useDepartamentos()
  const { valores, campo, marcador } = useFormulario({
    nome: f?.nome ?? '',
    email: f?.email ?? '',
    cargo: f?.cargo ?? '',
    departamentoId: f?.departamentoId ?? '',
    salario: f?.salario ?? '',
    dataAdmissao: f?.dataAdmissao.slice(0, 10) ?? '',
    ativo: f?.ativo ?? true,
  })

  const salvar = useMutacao(funcionariosApi.salvar, {
    invalidar: [['funcionarios']],
    sucesso: f ? 'Funcionário atualizado' : 'Funcionário criado',
    aoConcluir: onFechar,
  })

  const enviar = () =>
    salvar.mutate({
      id: f?.id,
      nome: valores.nome.trim(),
      email: valores.email.trim(),
      cargo: valores.cargo.trim(),
      salario: Number(valores.salario),
      dataAdmissao: valores.dataAdmissao,
      departamentoId: valores.departamentoId,
      ativo: valores.ativo,
    })

  return (
    <ModalForm titulo={f ? 'Editar funcionário' : 'Novo funcionário'} onFechar={onFechar} onSubmit={enviar} salvando={salvar.isPending}>
      <div className="campos">
        <Campo rotulo="Nome" inteiro><input {...campo('nome')} required /></Campo>
        <Campo rotulo="Email" inteiro><input {...campo('email')} type="email" required /></Campo>
        <Campo rotulo="Cargo"><input {...campo('cargo')} required /></Campo>
        <Campo rotulo="Departamento">
          <select {...campo('departamentoId')} required>
            <option value="">Selecione…</option>
            <OpcoesDepartamentos departamentos={departamentos} />
          </select>
        </Campo>
        <Campo rotulo="Salário (R$)"><input {...campo('salario')} type="number" step="0.01" min="0" required /></Campo>
        <Campo rotulo="Data de admissão"><input {...campo('dataAdmissao')} type="date" required /></Campo>
        <label className="interruptor inteiro"><input type="checkbox" {...marcador('ativo')} /> Funcionário ativo</label>
      </div>
    </ModalForm>
  )
}
