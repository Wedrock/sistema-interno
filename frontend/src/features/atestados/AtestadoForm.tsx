import { OpcoesFuncionarios } from '@/components/ui/Filtros'
import { Campo, ModalForm } from '@/components/ui/Modal'
import { useTodosFuncionarios } from '@/hooks/useDadosBase'
import { useFormulario } from '@/hooks/useFormulario'
import { useMutacao } from '@/hooks/useMutacao'
import { hojeISO } from '@/lib/datas'
import { vazioNulo } from '@/lib/formato'
import { toast } from '@/lib/toast'
import type { Atestado } from '@/types/api'

import { atestadosApi, CHAVES_ATESTADOS, diaISO } from './api'

interface Props {
  atestado: Atestado | null
  funcionarioSugerido?: string
  onFechar: () => void
}

export function AtestadoForm({ atestado: a, funcionarioSugerido, onFechar }: Props) {
  const { funcionarios } = useTodosFuncionarios()
  const { valores, campo } = useFormulario({
    funcionarioId: a?.funcionarioId ?? funcionarioSugerido ?? '',
    dataInicio: a ? diaISO(a.dataInicio) : hojeISO(),
    dataFim: a ? diaISO(a.dataFim) : hojeISO(),
    cid: a?.cid ?? '',
    motivo: a?.motivo ?? '',
    observacoes: a?.observacoes ?? '',
  })

  const salvar = useMutacao(atestadosApi.salvar, {
    invalidar: CHAVES_ATESTADOS,
    sucesso: a ? 'Atestado atualizado' : 'Atestado registrado',
    aoConcluir: onFechar,
  })

  const enviar = () => {
    if (valores.dataFim < valores.dataInicio) {
      return toast.erro('A data final não pode ser anterior à data inicial')
    }
    salvar.mutate({
      id: a?.id,
      funcionarioId: valores.funcionarioId,
      dataInicio: valores.dataInicio,
      dataFim: valores.dataFim,
      cid: vazioNulo(valores.cid)?.toUpperCase() ?? null,
      motivo: vazioNulo(valores.motivo),
      observacoes: vazioNulo(valores.observacoes),
    })
  }

  return (
    <ModalForm titulo={a ? 'Editar atestado' : 'Registrar atestado'} onFechar={onFechar} onSubmit={enviar} salvando={salvar.isPending}>
      <div className="campos">
        <Campo rotulo="Funcionário" inteiro>
          <select {...campo('funcionarioId')} required>
            <option value="">Selecione…</option>
            <OpcoesFuncionarios funcionarios={funcionarios} soAtivos={!a} />
          </select>
        </Campo>
        <Campo rotulo="Início"><input {...campo('dataInicio')} type="date" required /></Campo>
        <Campo rotulo="Fim"><input {...campo('dataFim')} type="date" required min={valores.dataInicio} /></Campo>
        <Campo rotulo="CID (opcional)"><input {...campo('cid')} maxLength={10} placeholder="Ex.: J11" /></Campo>
        <Campo rotulo="Motivo (opcional)"><input {...campo('motivo')} maxLength={200} placeholder="Ex.: Gripe, consulta…" /></Campo>
        <Campo rotulo="Observações (opcional)" inteiro>
          <textarea {...campo('observacoes')} placeholder="Médico, clínica, detalhes…" />
        </Campo>
      </div>
    </ModalForm>
  )
}
