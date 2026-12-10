// Formatação de valores para exibição (pt-BR).

type Numerico = number | string | null | undefined

export const moeda = (v: Numerico) =>
  Number(v ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

export const moedaCurta = (v: Numerico) =>
  'R$ ' + Number(v ?? 0).toLocaleString('pt-BR', { notation: 'compact', maximumFractionDigits: 1 })

/** Datas "puras" (admissão, compra) são gravadas em UTC: exibe sem converter fuso. */
export const data = (v: string) => new Date(v).toLocaleDateString('pt-BR', { timeZone: 'UTC' })
export const dataLocal = (v: string) => new Date(v).toLocaleDateString('pt-BR')
export const dataHora = (v: string) =>
  new Date(v).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })

export function duracao(min: number | null | undefined) {
  if (min === null || min === undefined) return '—'
  const h = Math.floor(min / 60)
  const m = min % 60
  return h ? `${h}h${m ? String(m).padStart(2, '0') : ''}` : `${m} min`
}

export const iniciais = (nome: string | null | undefined) =>
  String(nome || '?')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('')

/** Texto vazio vira null; demais strings são aparadas. */
export const vazioNulo = (v: string) => (v.trim() === '' ? null : v.trim())
