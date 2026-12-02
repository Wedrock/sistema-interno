import { useEffect, useState } from 'react'

/** useState que persiste no localStorage. */
export function useArmazenado<T extends string>(chave: string, padrao: T) {
  const [valor, setValor] = useState<T>(() => (localStorage.getItem(chave) as T | null) ?? padrao)
  useEffect(() => localStorage.setItem(chave, valor), [chave, valor])
  return [valor, setValor] as const
}
