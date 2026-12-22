const formatter = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const formatterWithFourDecimal = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 4,
  maximumFractionDigits: 4,
})

const formatterWithoutDecimal = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
})

export function formatAmount(amount: string | number, decimal = 2): string {
  if (decimal === 0) {
    return formatterWithoutDecimal.format(Number(amount))
  } else if (decimal === 4) {
    return formatterWithFourDecimal.format(Number(amount))
  } else {
    return formatter.format(Number(amount))
  }
}
