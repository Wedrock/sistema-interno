import { useState, type ChangeEvent } from 'react'

type Elemento = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement

/**
 * Estado de formulário controlado.
 * Uso: <input {...campo('nome')} />  ·  <input type="checkbox" {...marcador('ativo')} />
 */
export function useFormulario<T extends Record<string, string | boolean>>(inicial: T) {
  const [valores, setValores] = useState<T>(inicial)

  const definir = <K extends keyof T>(nome: K, valor: T[K]) => setValores((v) => ({ ...v, [nome]: valor }))

  const campo = (nome: keyof T & string) => ({
    name: nome,
    value: valores[nome] as string,
    onChange: (e: ChangeEvent<Elemento>) => definir(nome, e.target.value as T[typeof nome]),
  })

  const marcador = (nome: keyof T & string) => ({
    name: nome,
    checked: valores[nome] as boolean,
    onChange: (e: ChangeEvent<HTMLInputElement>) => definir(nome, e.target.checked as T[typeof nome]),
  })

  return { valores, definir, setValores, campo, marcador }
}
