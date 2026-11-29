// apps/web/src/lib/date-utils.ts

/**
 * Returns today's date (YYYY-MM-DD) in a specific timezone.
 * @param timezone The IANA timezone string (e.g., 'Africa/Lagos', 'Europe/London')
 */
export function getLocalToday(timezone: string = 'UTC'): string {
  try {
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    })
    return formatter.format(new Date()) // Returns YYYY-MM-DD
  } catch (err) {
    console.warn(`Invalid timezone: ${timezone}, falling back to UTC`)
    return new Date().toISOString().split('T')[0]
  }
}

/**
 * Returns the start and end dates for a given range (e.g., '30d', '6m', '1y').
 */
export function getDateRange(range: string, timezone: string = 'UTC') {
  const today = new Date()
  const start = new Date()
  
  if (range === '7d') start.setDate(today.getDate() - 7)
  else if (range === '30d') start.setDate(today.getDate() - 30)
  else if (range === '90d') start.setDate(today.getDate() - 90)
  else if (range === '6m') start.setMonth(today.getMonth() - 6)
  else if (range === '1y') start.setFullYear(today.getFullYear() - 1)

  return {
    startDate: start.toISOString(),
    endDate: today.toISOString(),
  }
}