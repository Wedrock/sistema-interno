import { useRef } from 'react'

import { Icone } from '@/components/ui/Icone'
import { toast } from '@/lib/toast'
import type { AnexoAtestado } from '@/types/api'

import { abrirAnexo, TAMANHO_MAX_ANEXO, TIPOS_ANEXO, tamanhoArquivo } from './api'

const erroAoAbrir = (e: unknown) => toast.erro(e instanceof Error ? e.message : 'Não foi possível abrir o anexo')

/** Link que abre o anexo (foto ou PDF) numa nova aba. */
export function LinkAnexo({ atestadoId, anexo }: { atestadoId: string; anexo: AnexoAtestado }) {
  return (
    <button type="button" className="link-anexo" title={`Abrir ${anexo.nome}`} onClick={() => abrirAnexo(atestadoId, anexo).catch(erroAoAbrir)}>
      <Icone nome="clipe" />
      <span>{anexo.nome}</span>
    </button>
  )
}

interface Props {
  atestadoId?: string
  existentes: AnexoAtestado[]
  novos: File[]
  onRemoverExistente: (id: string) => void
  onMudarNovos: (arquivos: File[]) => void
}

/** Campo do formulário: lista os comprovantes e permite anexar fotos/PDFs. */
export function CampoAnexos({ atestadoId, existentes, novos, onRemoverExistente, onMudarNovos }: Props) {
  const input = useRef<HTMLInputElement>(null)

  const adicionar = (lista: FileList | null) => {
    const validos: File[] = []
    for (const arquivo of Array.from(lista ?? [])) {
      if (!TIPOS_ANEXO.includes(arquivo.type)) {
        toast.erro(`"${arquivo.name}": envie uma imagem (JPG, PNG, WEBP) ou um PDF`)
      } else if (arquivo.size > TAMANHO_MAX_ANEXO) {
        toast.erro(`"${arquivo.name}" passa de 10 MB`)
      } else {
        validos.push(arquivo)
      }
    }
    if (validos.length) onMudarNovos([...novos, ...validos])
    if (input.current) input.current.value = ''
  }

  return (
    <div className="anexos">
      {existentes.length + novos.length > 0 && (
        <ul>
          {existentes.map((anexo) => (
            <li key={anexo.id}>
              {atestadoId ? <LinkAnexo atestadoId={atestadoId} anexo={anexo} /> : <span>{anexo.nome}</span>}
              <small>{tamanhoArquivo(anexo.tamanho)}</small>
              <button type="button" className="remover" title="Remover anexo" onClick={() => onRemoverExistente(anexo.id)}>×</button>
            </li>
          ))}
          {novos.map((arquivo, i) => (
            <li key={`${arquivo.name}-${i}`} className="novo">
              <span className="link-anexo"><Icone nome="clipe" /><span>{arquivo.name}</span></span>
              <small>{tamanhoArquivo(arquivo.size)} · a enviar</small>
              <button type="button" className="remover" title="Remover" onClick={() => onMudarNovos(novos.filter((_, j) => j !== i))}>×</button>
            </li>
          ))}
        </ul>
      )}
      <label className="btn enviar-anexo">
        <Icone nome="clipe" />
        Anexar foto ou PDF
        <input ref={input} type="file" accept={TIPOS_ANEXO.join(',')} multiple hidden onChange={(e) => adicionar(e.target.files)} />
      </label>
      <div className="dica">Foto do atestado ou documento em PDF, até 10 MB cada.</div>
    </div>
  )
}
