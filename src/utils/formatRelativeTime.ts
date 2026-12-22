export default function formatRelativeTime(isoTimestamp: string, now = Date.now()): string {
  const date = new Date(isoTimestamp)
  const diffMs = now - date.getTime()
  const diffMins = Math.floor(diffMs / 60_000)
  const diffHours = Math.floor(diffMs / 3_600_000)

  if (diffMins < 1) {
    return 'JUST NOW'
  } else if (diffMins < 60) {
    return `${diffMins}M`
  } else if (diffHours < 24) {
    return `${diffHours}H`
  } else if (date.getFullYear() !== new Date().getFullYear()) {
    return date
      .toLocaleString('en-US', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
      .toUpperCase()
  } else {
    return date
      .toLocaleString('en-US', {
        day: 'numeric',
        month: 'short',
      })
      .toUpperCase()
  }
}
