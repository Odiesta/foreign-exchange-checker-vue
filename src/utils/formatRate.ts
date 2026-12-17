export default function formatRate(value: number) {
  return Math.abs(value) > 100 ? value.toFixed(2) : value.toFixed(4)
}
