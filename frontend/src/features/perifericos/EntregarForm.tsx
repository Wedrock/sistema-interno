import { useState } from 'react'

import { OpcoesFuncionarios } from '@/components/ui/Filtros'
import { ModalForm } from '@/components/ui/Modal'
import { useNomes, useTodosFuncionarios } from '@/hooks/useDadosBase'
import { useMutacao } from '@/hooks/useMutacao'
import type { Periferico } from '@/types/api'

import { CHAVES_PERIFERICOS, descreverPeriferico, perifericosApi } from './api'

/** Entrega um periférico a um funcionário. */
export function EntregarForm({ periferico, onFechar }: { periferico: Periferico; onFechar: () => void }) {
  const { funcionarios } = useTodosFuncionarios()
  const { nomeFunc } = useNomes()
  const [funcionarioId, setFuncionarioId] = useState('')

  const atribuir = useMutacao(perifericosApi.atribuir, {
    invalidar: CHAVES_PERIFERICOS,
    sucesso: (v) => `Entregue para ${nomeFunc(v.funcionarioId)}`,
    aoConcluir: onFechar,
  })

  return (
    <ModalForm
      titulo="Entregar periférico"
      larguraMax={420}
      textoSalvar="Entregar"
      onFechar={onFechar}
      onSubmit={() => atribuir.mutate({ id: periferico.id, funcionarioId })}
      salvando={atribuir.isPending}
    >
      <p style={{ margin: '0 0 12px', color: 'var(--suave)' }}>{descreverPeriferico(periferico)}</p>
      <label>Para qual funcionário?</label>
      <select value={funcionarioId} onChange={(e) => setFuncionarioId(e.target.value)} required>
        <option value="">Selecione…</option>
        <OpcoesFuncionarios funcionarios={funcionarios} soAtivos />
      </select>
    </ModalForm>
  )
}
