import type { RateHistoryType } from '@/types/RateHistoryType'

const BASE_URL = 'https://api.frankfurter.dev/v2'

export async function fetchLatestRate(base: string, target: string): Promise<number> {
  if (base === target) {
    return 1
  }

  const res = await fetch(`${BASE_URL}/rate/${base}/${target}`)
  if (!res.ok) throw new Error('Failed to fetch rates')
  const data = await res.json()
  return data.rate
}

export async function fetchComparisonRates(base: string): Promise<Record<string, number>> {
  const res = await fetch(`${BASE_URL}/rates?base=${base}`)
  if (!res.ok) throw new Error('Failed to fetch rates')
  const data = await res.json()
  return Object.fromEntries(
    data.map((item: { quote: string; rate: number }) => [item.quote, item.rate]),
  )
}

export async function fetchRateHistory(
  base: string,
  quote: string,
  from: string,
  to: string,
): Promise<RateHistoryType[]> {
  const res = await fetch(`${BASE_URL}/rates?base=${base}&quotes=${quote}&from=${from}&to=${to}`)
  if (!res.ok) throw new Error('Failed to fetch rates')
  const data: RateHistoryType[] = await res.json()
  return data
    .filter((item) => item.quote === quote && typeof item.rate === 'number')
    .sort((a, b) => a.date.localeCompare(b.date))
}
