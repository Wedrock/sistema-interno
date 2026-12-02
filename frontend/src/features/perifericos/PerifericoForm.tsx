import { OpcoesFuncionarios } from '@/components/ui/Filtros'
import { Campo, ModalForm } from '@/components/ui/Modal'
import { useComprasRecentes } from '@/features/compras/api'
import { useTodosFuncionarios } from '@/hooks/useDadosBase'
import { useFormulario } from '@/hooks/useFormulario'
import { useMutacao } from '@/hooks/useMutacao'
import { data, vazioNulo } from '@/lib/formato'
import { STATUS_PERIFERICO } from '@/lib/status'
import type { Periferico, StatusPeriferico } from '@/types/api'

import { CHAVES_PERIFERICOS, perifericosApi } from './api'

export function PerifericoForm({ periferico: p, onFechar }: { periferico: Periferico | null; onFechar: () => void }) {
  const { funcionarios } = useTodosFuncionarios()
  const { data: compras = [] } = useComprasRecentes()
  const { valores, campo, definir } = useFormulario({
    tipo: p?.tipo ?? '',
    status: (p?.status ?? 'DISPONIVEL') as string,
    marca: p?.marca ?? '',
    modelo: p?.modelo ?? '',
    numeroSerie: p?.numeroSerie ?? '',
    patrimonio: p?.patrimonio ?? '',
    funcionarioId: p?.funcionarioId ?? '',
    compraId: p?.compraId ?? '',
    observacoes: p?.observacoes ?? '',
  })

  const salvar = useMutacao(perifericosApi.salvar, {
    invalidar: CHAVES_PERIFERICOS,
    sucesso: p ? 'Periférico atualizado' : 'Periférico cadastrado',
    aoConcluir: onFechar,
  })

  // Ao escolher responsável, sugere o status "Em uso" (e vice-versa)
  const mudarResponsavel = (funcionarioId: string) => {
    definir('funcionarioId', funcionarioId)
    if (funcionarioId && valores.status === 'DISPONIVEL') definir('status', 'EM_USO')
    if (!funcionarioId && valores.status === 'EM_USO') definir('status', 'DISPONIVEL')
  }

  const enviar = () =>
    salvar.mutate({
      id: p?.id,
      tipo: valores.tipo.trim(),
      status: valores.status as StatusPeriferico,
      marca: vazioNulo(valores.marca),
      modelo: vazioNulo(valores.modelo),
      numeroSerie: vazioNulo(valores.numeroSerie),
      patrimonio: vazioNulo(valores.patrimonio),
      observacoes: vazioNulo(valores.observacoes),
      funcionarioId: vazioNulo(valores.funcionarioId),
      compraId: vazioNulo(valores.compraId),
    })

  // A compra já vinculada pode não estar entre as 100 mais recentes
  const compraAtualForaDaLista = p?.compra && !compras.some((c) => c.id === p.compraId)

  return (
    <ModalForm titulo={p ? 'Editar periférico' : 'Novo periférico'} onFechar={onFechar} onSubmit={enviar} salvando={salvar.isPending}>
      <div className="campos">
        <Campo rotulo="Tipo"><input {...campo('tipo')} list="tipos-perifericos" required placeholder="Mouse, Teclado, Monitor…" /></Campo>
        <Campo rotulo="Status">
          <select {...campo('status')}>
            {Object.entries(STATUS_PERIFERICO).map(([k, v]) => <option key={k} value={k}>{v.rotulo}</option>)}
          </select>
        </Campo>
        <Campo rotulo="Marca"><input {...campo('marca')} /></Campo>
        <Campo rotulo="Modelo"><input {...campo('modelo')} /></Campo>
        <Campo rotulo="Nº de série"><input {...campo('numeroSerie')} /></Campo>
        <Campo rotulo="Patrimônio"><input {...campo('patrimonio')} /></Campo>
        <Campo rotulo="Responsável" inteiro>
          <select name="funcionarioId" value={valores.funcionarioId} onChange={(e) => mudarResponsavel(e.target.value)}>
            <option value="">Ninguém (em estoque)</option>
            <OpcoesFuncionarios funcionarios={funcionarios} />
          </select>
        </Campo>
        <Campo rotulo="Compra de origem (opcional)" inteiro>
          <select {...campo('compraId')}>
            <option value="">Nenhuma</option>
            {compraAtualForaDaLista && p.compra && (
              <option value={p.compra.id}>{data(p.compra.dataCompra)} · {p.compra.descricao}</option>
            )}
            {compras.map((c) => <option key={c.id} value={c.id}>{data(c.dataCompra)} · {c.descricao}</option>)}
          </select>
        </Campo>
        <Campo rotulo="Observações" inteiro><textarea {...campo('observacoes')} /></Campo>
      </div>
    </ModalForm>
  )
}
