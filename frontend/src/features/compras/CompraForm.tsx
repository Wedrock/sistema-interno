import { OpcoesDepartamentos, OpcoesFuncionarios } from '@/components/ui/Filtros'
import { Campo, ModalForm } from '@/components/ui/Modal'
import { useAuth } from '@/features/auth/AuthProvider'
import { useDepartamentos, useTodosFuncionarios } from '@/hooks/useDadosBase'
import { useFormulario } from '@/hooks/useFormulario'
import { useMutacao } from '@/hooks/useMutacao'
import { hojeISO } from '@/lib/datas'
import { moeda, vazioNulo } from '@/lib/formato'
import type { Compra } from '@/types/api'

import { CHAVES_COMPRAS, comprasApi } from './api'

export function CompraForm({ compra: c, onFechar }: { compra: Compra | null; onFechar: () => void }) {
  const { usuario, ehAdmin } = useAuth()
  const { departamentos } = useDepartamentos()
  const { funcionarios } = useTodosFuncionarios()

  // Nova compra: solicitante = eu, departamento = o meu
  const eu = funcionarios.find((f) => f.id === usuario?.funcionarioId)
  const { valores, campo } = useFormulario({
    descricao: c?.descricao ?? '',
    fornecedor: c?.fornecedor ?? '',
    notaFiscal: c?.notaFiscal ?? '',
    quantidade: c?.quantidade.toString() ?? '1',
    valorUnitario: c ? String(Number(c.valorUnitario)) : '',
    dataCompra: c?.dataCompra.slice(0, 10) ?? hojeISO(),
    departamentoId: c ? (c.departamentoId ?? '') : (eu?.departamentoId ?? ''),
    solicitanteId: c ? (c.solicitanteId ?? '') : (usuario?.funcionarioId ?? ''),
  })

  const salvar = useMutacao(comprasApi.salvar, {
    invalidar: CHAVES_COMPRAS,
    sucesso: c ? 'Compra atualizada' : ehAdmin ? 'Compra registrada' : 'Solicitação enviada',
    aoConcluir: onFechar,
  })

  const enviar = () =>
    salvar.mutate({
      id: c?.id,
      descricao: valores.descricao.trim(),
      fornecedor: vazioNulo(valores.fornecedor),
      notaFiscal: vazioNulo(valores.notaFiscal),
      quantidade: Number(valores.quantidade),
      valorUnitario: valores.valorUnitario,
      dataCompra: valores.dataCompra,
      departamentoId: vazioNulo(valores.departamentoId),
      ...(ehAdmin && { solicitanteId: vazioNulo(valores.solicitanteId) }),
    })

  const total = Number(valores.quantidade || 0) * Number(valores.valorUnitario || 0)

  return (
    <ModalForm
      titulo={c ? 'Editar compra' : ehAdmin ? 'Nova compra' : 'Solicitar compra'}
      onFechar={onFechar}
      onSubmit={enviar}
      salvando={salvar.isPending}
    >
      <div className="campos">
        <Campo rotulo="Descrição" inteiro><input {...campo('descricao')} required placeholder="Ex.: Mouse sem fio Logitech" /></Campo>
        <Campo rotulo="Fornecedor"><input {...campo('fornecedor')} /></Campo>
        <Campo rotulo="Nota fiscal"><input {...campo('notaFiscal')} /></Campo>
        <Campo rotulo="Quantidade"><input {...campo('quantidade')} type="number" min="1" step="1" required /></Campo>
        <Campo rotulo="Valor unitário (R$)"><input {...campo('valorUnitario')} type="number" min="0" step="0.01" required /></Campo>
        <div className="total-previa"><span>Total</span><b>{moeda(total)}</b></div>
        <Campo rotulo="Data da compra"><input {...campo('dataCompra')} type="date" required /></Campo>
        <Campo rotulo="Departamento">
          <select {...campo('departamentoId')}>
            <option value="">Sem departamento</option>
            <OpcoesDepartamentos departamentos={departamentos} />
          </select>
        </Campo>
        {ehAdmin && (
          <Campo rotulo="Solicitante" inteiro>
            <select {...campo('solicitanteId')}>
              <option value="">Ninguém</option>
              <OpcoesFuncionarios funcionarios={funcionarios} />
            </select>
          </Campo>
        )}
      </div>
      {!ehAdmin && (
        <div className="dica">Sua solicitação entra como “Solicitada” e precisa ser aprovada por um administrador.</div>
      )}
    </ModalForm>
  )
}
