import { formatAmount } from '@/utils/formatAmount.ts'

export default function formatRate(val: string | number) {
  if (Math.abs(Number(val)) >= 100 && Math.abs(Number(val)) < 1000) {
    return formatAmount(val, 2)
  } else if (Math.abs(Number(val)) >= 1000) {
    return formatAmount(val, 0)
  } else {
    return formatAmount(val, 4)
  }
}
