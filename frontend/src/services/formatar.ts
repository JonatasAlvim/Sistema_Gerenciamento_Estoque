export function formatarMoeda(valor: string | number) {
  return Number(valor).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  })
}

export function formatarData(valor: string | null) {
  if (!valor) {
    return '-'
  }
  return valor.slice(0, 10).split('-').reverse().join('/')
}

export function formatarQuantidade(valor: string | number) {
  return Number(valor).toLocaleString('pt-BR', { maximumFractionDigits: 3 })
}
