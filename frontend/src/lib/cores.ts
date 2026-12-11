// Tons sóbrios, legíveis com texto branco nos dois temas
export const CORES = ['#3f6b8a', '#2f7560', '#9a6b25', '#9e463d', '#64598a', '#4a7a80', '#85566e', '#6b675f']

/** Cor estável derivada de um texto (mesmo nome → mesma cor). */
export function corDe(texto: string) {
  let h = 0
  for (const c of String(texto)) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return CORES[h % CORES.length]
}
