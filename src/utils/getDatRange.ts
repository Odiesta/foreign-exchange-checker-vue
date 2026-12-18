export default function getDateRange(range: string) {
  const to = new Date()
  const from = new Date()

  switch (range) {
    case '1D':
      from.setDate(from.getDate() - 1)
      break
    case '1W':
      from.setDate(from.getDate() - 7)
      break
    case '1M':
      from.setMonth(from.getMonth() - 1)
      break
    case '3M':
      from.setMonth(from.getMonth() - 3)
      break
    case '6M':
      from.setMonth(from.getMonth() - 6)
      break
    case '1Y':
      from.setFullYear(from.getFullYear() - 1)
      break
    case '5Y':
      from.setFullYear(from.getFullYear() - 5)
      break
    default:
      break
  }
  return {
    from: from.toISOString().slice(0, 10),
    to: to.toISOString().slice(0, 10),
  }
}
