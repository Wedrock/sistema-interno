import { useEffect, useState } from 'react'

/** Devolve o valor só depois que ele para de mudar por `espera` ms. */
export function useDebounce<T>(valor: T, espera = 300): T {
  const [atrasado, setAtrasado] = useState(valor)
  useEffect(() => {
    const t = setTimeout(() => setAtrasado(valor), espera)
    return () => clearTimeout(t)
  }, [valor, espera])
  return atrasado
}
