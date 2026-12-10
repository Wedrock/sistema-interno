import { OpcoesFuncionarios } from '@/components/ui/Filtros'
import { Campo, ModalForm } from '@/components/ui/Modal'
import { useAuth } from '@/features/auth/AuthProvider'
import { useTodosFuncionarios } from '@/hooks/useDadosBase'
import { useFormulario } from '@/hooks/useFormulario'
import { useMutacao } from '@/hooks/useMutacao'
import { paraInputLocal } from '@/lib/datas'
import { vazioNulo } from '@/lib/formato'
import type { Atividade } from '@/types/api'

import { atividadesApi, CHAVES_ATIVIDADES } from './api'

interface Props {
  atividade: Atividade | null
  /** Funcionário pré-selecionado (filtro atual da tela). */
  funcionarioSugerido?: string
  onFechar: () => void
}

export function AtividadeForm({ atividade: a, funcionarioSugerido, onFechar }: Props) {
  const { ehAdmin } = useAuth()
  const { funcionarios } = useTodosFuncionarios()
  const { valores, campo } = useFormulario({
    titulo: a?.titulo ?? '',
    descricao: a?.descricao ?? '',
    data: paraInputLocal(a?.data),
    duracaoMinutos: a?.duracaoMinutos?.toString() ?? '',
    funcionarioId: a?.funcionarioId ?? (ehAdmin ? (funcionarioSugerido ?? '') : ''),
  })

  const salvar = useMutacao(atividadesApi.salvar, {
    invalidar: CHAVES_ATIVIDADES,
    sucesso: a ? 'Atividade atualizada' : 'Atividade registrada',
    aoConcluir: onFechar,
  })

  const enviar = () =>
    salvar.mutate({
      id: a?.id,
      titulo: valores.titulo.trim(),
      descricao: vazioNulo(valores.descricao),
      data: new Date(valores.data).toISOString(),
      duracaoMinutos: valores.duracaoMinutos === '' ? null : Number(valores.duracaoMinutos),
      ...(ehAdmin && { funcionarioId: valores.funcionarioId }),
    })

  return (
    <ModalForm titulo={a ? 'Editar atividade' : 'Registrar atividade'} onFechar={onFechar} onSubmit={enviar} salvando={salvar.isPending}>
      <div className="campos">
        <Campo rotulo="O que foi feito" inteiro>
          <input {...campo('titulo')} required maxLength={200} placeholder="Ex.: Instalação do Office no financeiro" />
        </Campo>
        <Campo rotulo="Descrição (opcional)" inteiro>
          <textarea {...campo('descricao')} placeholder="Detalhes, chamado, cliente…" />
        </Campo>
        <Campo rotulo="Quando"><input {...campo('data')} type="datetime-local" required /></Campo>
        <Campo rotulo="Duração (minutos)">
          <input {...campo('duracaoMinutos')} type="number" min="0" step="5" placeholder="Ex.: 45" />
        </Campo>
        {ehAdmin && (
          <Campo rotulo="Funcionário" inteiro>
            <select {...campo('funcionarioId')} required>
              <option value="">Selecione…</option>
              <OpcoesFuncionarios funcionarios={funcionarios} soAtivos={!a} />
            </select>
          </Campo>
        )}
      </div>
    </ModalForm>
  )
}
