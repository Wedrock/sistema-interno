export const CORES = ['#4f7cff', '#3ccf91', '#f5b544', '#ff5d6c', '#a78bfa', '#38bdf8', '#f472b6', '#94a3b8']

/** Cor estável derivada de um texto (mesmo nome → mesma cor). */
export function corDe(texto: string) {
  let h = 0
  for (const c of String(texto)) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return CORES[h % CORES.length]
}
