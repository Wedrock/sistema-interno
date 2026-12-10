// Diálogo de confirmação acessível por hook: const confirmar = useConfirmar()

import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'

import { toast } from '@/lib/toast'

import { Modal } from './Modal'

interface Opcoes {
  texto: string
  titulo?: string
  botao?: string
  acao: () => Promise<unknown> | unknown
}

const ContextoConfirmar = createContext<(opcoes: Opcoes) => void>(() => {})

export const useConfirmar = () => useContext(ContextoConfirmar)

export function ConfirmarProvider({ children }: { children: ReactNode }) {
  const [pedido, setPedido] = useState<Opcoes | null>(null)
  const fechar = useCallback(() => setPedido(null), [])

  const confirmarOk = async () => {
    const acao = pedido?.acao
    fechar()
    try {
      await acao?.()
    } catch (e) {
      toast.erro((e as Error).message)
    }
  }

  return (
    <ContextoConfirmar.Provider value={setPedido}>
      {children}
      {pedido && (
        <Modal titulo={pedido.titulo ?? 'Confirmar exclusão'} onFechar={fechar} larguraMax={400}>
          <div className="painel-corpo">
            <p style={{ margin: 0, color: 'var(--suave)' }}>{pedido.texto}</p>
            <div className="rodape">
              <button className="btn" type="button" onClick={fechar}>Cancelar</button>
              <button className="btn perigo" type="button" onClick={confirmarOk} autoFocus>
                {pedido.botao ?? 'Excluir'}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </ContextoConfirmar.Provider>
  )
}
