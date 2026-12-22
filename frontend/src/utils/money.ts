const AMOUNT_PATTERN = /^(\d{1,7})(?:[.,](\d{1,2}))?$/

const formatter = new Intl.NumberFormat('uk-UA', {
  style: 'currency',
  currency: 'UAH',
})

export const formatCents = (cents: number): string => formatter.format(cents / 100)

export const parseCents = (input: string): number | null => {
  const match = AMOUNT_PATTERN.exec(input.trim())
  if (!match) return null

  const [, whole, fraction = ''] = match
  const cents = Number(whole) * 100 + Number(fraction.padEnd(2, '0'))
  return cents > 0 ? cents : null
}
