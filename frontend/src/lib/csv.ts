/** Gera e baixa um CSV (separador ";" e BOM para abrir certo no Excel). */
export function baixarCsv(nome: string, linhas: unknown[][]) {
  const csv = linhas
    .map((l) => l.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(';'))
    .join('\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv' }))
  a.download = nome
  a.click()
  URL.revokeObjectURL(a.href)
}
