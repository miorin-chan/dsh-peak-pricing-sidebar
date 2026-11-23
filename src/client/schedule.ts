const HOUR = 3_600_000
const DAY = 24 * HOUR
const BEIJING_OFFSET = 8 * HOUR
const HALF_WINDOW = 6 * HOUR
const PEAK_WINDOWS = [[9, 12], [14, 18]] as const
const TRANSITION_HOURS = [0, ...PEAK_WINDOWS.flat()]

// Inclusive Beijing calendar dates from dsh-cost-meter 1.9.70 and the 2027 holiday notice.
const HOLIDAYS = [
  ['2026-09-25', '2026-09-27'],
  ['2026-10-01', '2026-10-07'],
  ['2027-01-01', '2027-01-03'],
  ['2027-02-05', '2027-02-13'],
  ['2027-04-03', '2027-04-05'],
  ['2027-05-01', '2027-05-05'],
  ['2027-06-09', '2027-06-09'],
  ['2027-09-15', '2027-09-15'],
  ['2027-10-01', '2027-10-07'],
].map(([first, last]) => ({
  start: Date.parse(`${first}T00:00:00+08:00`),
  end: Date.parse(`${last}T00:00:00+08:00`) + DAY,
}))

export type PricingPeriod = 'peak' | 'valley' | 'holiday'

interface TimelineSegment {
  period: PricingPeriod
  start: number
  end: number
}

/** Classify an instant using the DeepSeek direct API's Beijing calendar. */
export function periodAt(time: number): PricingPeriod {
  if (HOLIDAYS.some(({ start, end }) => start <= time && time < end)) return 'holiday'
  const beijing = new Date(time + BEIJING_OFFSET)
  const weekday = beijing.getUTCDay()
  if (weekday === 0 || weekday === 6) return 'valley'
  const hour = beijing.getUTCHours()
  return PEAK_WINDOWS.some(([start, end]) => start <= hour && hour < end) ? 'peak' : 'valley'
}

function* boundariesBetween(start: number, end: number): Generator<number> {
  const firstDay = Math.floor((start + BEIJING_OFFSET) / DAY) * DAY - BEIJING_OFFSET
  for (let day = firstDay; day < end; day += DAY) {
    for (const hour of TRANSITION_HOURS) {
      const at = day + hour * HOUR
      if (start < at && at < end) yield at
    }
  }
}

/** Find the next color change, including one beyond the visible window. */
export function nextChangeAt(now: number): number | undefined {
  if (!Number.isFinite(now)) return undefined
  const current = periodAt(now)
  // Outside the published holidays, even a full weekend ends within three days.
  const horizon = Math.max(now, HOLIDAYS.at(-1)?.end ?? now) + 3 * DAY
  for (const at of boundariesBetween(now, horizon)) {
    if (periodAt(at) !== current) return at
  }
}

/** Clip adjacent pricing periods to the 12-hour window. Boundaries are epoch milliseconds. */
export function timelineAt(now: number) {
  const start = now - HALF_WINDOW
  const end = now + HALF_WINDOW
  const boundaries = [start, ...boundariesBetween(start, end), end]
  const segments: TimelineSegment[] = []
  for (let index = 0; index < boundaries.length - 1; index += 1) {
    const from = boundaries[index]
    const to = boundaries[index + 1]
    const period = periodAt(from)
    const previous = segments.at(-1)
    if (previous?.period === period) previous.end = to
    else segments.push({ period, start: from, end: to })
  }
  return { period: periodAt(now), start, end, segments }
}
