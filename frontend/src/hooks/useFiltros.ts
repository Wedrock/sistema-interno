import { useState } from 'react'

/**
 * Estado de filtros + página atual de uma listagem.
 * Qualquer mudança de filtro volta para a página 1.
 */
export function useFiltros<T extends Record<string, string>>(iniciais: T) {
  const [filtros, setFiltros] = useState<T>(iniciais)
  const [pagina, setPagina] = useState(1)

  const mudar = <K extends keyof T>(campo: K, valor: T[K]) => {
    setFiltros((f) => ({ ...f, [campo]: valor }))
    setPagina(1)
  }

  const limpar = () => {
    setFiltros(iniciais)
    setPagina(1)
  }

  return { filtros, mudar, limpar, pagina, setPagina }
}
