// Conversões entre inputs de data do HTML e ISO para a API.

/** Filtro "de": início do dia no fuso local. */
export const inicioDoDia = (d: string) => (d ? new Date(`${d}T00:00:00`).toISOString() : undefined)

/** Filtro "até": inclui o dia inteiro. */
export const fimDoDia = (d: string) => (d ? new Date(`${d}T23:59:59.999`).toISOString() : undefined)

/** AAAA-MM-DD de hoje no fuso local. */
export const hojeISO = () => new Date().toLocaleDateString('sv-SE')

/** Valor para <input type="datetime-local"> a partir de um ISO (ou agora). */
export function paraInputLocal(iso?: string) {
  const d = iso ? new Date(iso) : new Date()
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 16)
}
