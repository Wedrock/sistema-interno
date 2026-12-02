import { useEffect, useState, type RefObject } from 'react'

/** Largura atual de um elemento (atualiza ao redimensionar / recolher o menu). */
export function useLargura(ref: RefObject<Element | null>, padrao = 600) {
  const [largura, setLargura] = useState(padrao)
  useEffect(() => {
    if (!ref.current) return
    const obs = new ResizeObserver(([e]) => setLargura(Math.round(e.contentRect.width) || padrao))
    obs.observe(ref.current)
    return () => obs.disconnect()
  }, [ref, padrao])
  return largura
}
