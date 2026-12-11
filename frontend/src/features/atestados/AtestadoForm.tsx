import { useState } from 'react'

import { OpcoesFuncionarios } from '@/components/ui/Filtros'
import { Campo, ModalForm } from '@/components/ui/Modal'
import { useAuth } from '@/features/auth/AuthProvider'
import { useTodosFuncionarios } from '@/hooks/useDadosBase'
import { useFormulario } from '@/hooks/useFormulario'
import { useMutacao } from '@/hooks/useMutacao'
import { hojeISO } from '@/lib/datas'
import { vazioNulo } from '@/lib/formato'
import { toast } from '@/lib/toast'
import type { Atestado } from '@/types/api'

import { CampoAnexos } from './Anexos'
import { atestadosApi, CHAVES_ATESTADOS, diaISO, MAX_ANEXOS_CRIACAO, type DadosAtestado } from './api'

interface Props {
  atestado: Atestado | null
  funcionarioSugerido?: string
  onFechar: () => void
}

export function AtestadoForm({ atestado: a, funcionarioSugerido, onFechar }: Props) {
  const { ehAdmin } = useAuth()
  const { funcionarios } = useTodosFuncionarios()
  const { valores, campo } = useFormulario({
    funcionarioId: a?.funcionarioId ?? (ehAdmin ? (funcionarioSugerido ?? '') : ''),
    dataInicio: a ? diaISO(a.dataInicio) : hojeISO(),
    dataFim: a ? diaISO(a.dataFim) : hojeISO(),
    cid: a?.cid ?? '',
    motivo: a?.motivo ?? '',
    observacoes: a?.observacoes ?? '',
  })

  const [novos, setNovos] = useState<File[]>([])
  const [removidos, setRemovidos] = useState<string[]>([])
  const existentes = (a?.anexos ?? []).filter((x) => !removidos.includes(x.id))

  // Novo: dados + arquivos vão juntos numa única requisição (o comprovante é obrigatório).
  // Edição: salva os dados, envia os novos arquivos e só depois remove os excluídos,
  // para o atestado nunca ficar sem comprovante.
  const salvarComAnexos = async (dados: DadosAtestado) => {
    if (!a) {
      await atestadosApi.criar(dados, novos)
      return
    }
    await atestadosApi.atualizar(a.id, dados)
    for (const arquivo of novos) await atestadosApi.anexar(a.id, arquivo)
    await Promise.all(removidos.map((anexoId) => atestadosApi.excluirAnexo(a.id, anexoId)))
  }

  const salvar = useMutacao(salvarComAnexos, {
    invalidar: CHAVES_ATESTADOS,
    sucesso: a ? 'Atestado atualizado' : 'Atestado registrado',
    aoConcluir: onFechar,
  })

  const enviar = () => {
    if (valores.dataFim < valores.dataInicio) {
      return toast.erro('A data final não pode ser anterior à data inicial')
    }
    if (existentes.length + novos.length === 0) {
      return toast.erro('Anexe a foto ou o PDF do atestado')
    }
    if (!a && novos.length > MAX_ANEXOS_CRIACAO) {
      return toast.erro(`Envie no máximo ${MAX_ANEXOS_CRIACAO} arquivos`)
    }
    salvar.mutate({
      ...(ehAdmin && { funcionarioId: valores.funcionarioId }),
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
        {ehAdmin && (
          <Campo rotulo="Funcionário" inteiro>
            <select {...campo('funcionarioId')} required>
              <option value="">Selecione…</option>
              <OpcoesFuncionarios funcionarios={funcionarios} soAtivos={!a} />
            </select>
          </Campo>
        )}
        <Campo rotulo="Início"><input {...campo('dataInicio')} type="date" required /></Campo>
        <Campo rotulo="Fim"><input {...campo('dataFim')} type="date" required min={valores.dataInicio} /></Campo>
        <Campo rotulo="CID (opcional)"><input {...campo('cid')} maxLength={10} placeholder="Ex.: J11" /></Campo>
        <Campo rotulo="Motivo (opcional)"><input {...campo('motivo')} maxLength={200} placeholder="Ex.: Gripe, consulta…" /></Campo>
        <Campo rotulo="Observações (opcional)" inteiro>
          <textarea {...campo('observacoes')} placeholder="Médico, clínica, detalhes…" />
        </Campo>
        <Campo rotulo="Comprovante (foto ou PDF) *" inteiro>
          <CampoAnexos
            atestadoId={a?.id}
            existentes={existentes}
            novos={novos}
            onRemoverExistente={(id) => setRemovidos((r) => [...r, id])}
            onMudarNovos={setNovos}
          />
        </Campo>
      </div>
    </ModalForm>
  )
}
