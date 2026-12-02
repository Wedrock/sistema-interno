import { useToastAtual } from '@/lib/toast'

export function Toast() {
  const { mensagem, erro, visivel } = useToastAtual()
  return (
    <div className={['toast', visivel && 'show', erro && 'erro'].filter(Boolean).join(' ')} role="status">
      {mensagem}
    </div>
  )
}
