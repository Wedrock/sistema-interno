import { useEffect, useRef, type FormEvent, type ReactNode } from 'react'

interface ModalProps {
  titulo: string
  onFechar: () => void
  larguraMax?: number
  children: ReactNode
}

/** Janela modal: fecha com Esc ou clicando fora, e foca o primeiro campo. */
export function Modal({ titulo, onFechar, larguraMax, children }: ModalProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const aoTeclar = (e: KeyboardEvent) => e.key === 'Escape' && onFechar()
    document.addEventListener('keydown', aoTeclar)
    return () => document.removeEventListener('keydown', aoTeclar)
  }, [onFechar])

  useEffect(() => {
    ref.current
      ?.querySelector<HTMLElement>('input:not([type=hidden]):not([type=checkbox]), select, textarea')
      ?.focus()
  }, [])

  return (
    <div className="fundo-modal" onMouseDown={(e) => e.target === e.currentTarget && onFechar()}>
      <div className="painel modal" style={larguraMax ? { maxWidth: larguraMax } : undefined} ref={ref} role="dialog" aria-modal aria-label={titulo}>
        <div className="painel-cab">
          <h2>{titulo}</h2>
        </div>
        {children}
      </div>
    </div>
  )
}

interface ModalFormProps extends ModalProps {
  onSubmit: () => void
  salvando?: boolean
  textoSalvar?: string
}

/** Modal com <form>, botões Cancelar/Salvar e trava enquanto salva. */
export function ModalForm({ onSubmit, salvando, textoSalvar = 'Salvar', children, ...modal }: ModalFormProps) {
  const enviar = (e: FormEvent) => {
    e.preventDefault()
    onSubmit()
  }
  return (
    <Modal {...modal}>
      <form onSubmit={enviar}>
        {children}
        <div className="rodape">
          <button className="btn" type="button" onClick={modal.onFechar}>
            Cancelar
          </button>
          <button className="btn primario" type="submit" disabled={salvando}>
            {salvando ? 'Salvando…' : textoSalvar}
          </button>
        </div>
      </form>
    </Modal>
  )
}

/** Rótulo + campo dentro de um formulário de modal. */
export function Campo({ rotulo, inteiro, className, children }: { rotulo: string; inteiro?: boolean; className?: string; children: ReactNode }) {
  return (
    <div className={[inteiro && 'inteiro', className].filter(Boolean).join(' ') || undefined}>
      <label>{rotulo}</label>
      {children}
    </div>
  )
}
