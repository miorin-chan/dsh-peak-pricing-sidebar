import type { PropsLocale } from '@deepseek-ai/dsh-client-ui-slots'
import type { NS } from './labels.js'

export type CountdownFormat = 'localized' | 'iso'

/** Represent the same whole-minute duration in the two display formats. */
export function formatDuration(totalMinutes: number, t: PropsLocale<typeof NS>['t']): Record<CountdownFormat, string> {
  const days = Math.floor(totalMinutes / (24 * 60))
  const hours = Math.floor(totalMinutes / 60) % 24
  const minutes = totalMinutes % 60
  const units = [['days', days], ['hours', hours], ['minutes', minutes]] as const
  const day = days ? `${days}D` : ''
  const time = `${hours ? `${hours}H` : ''}${minutes ? `${minutes}M` : ''}`
  return {
    localized: units.filter(([, value]) => value > 0).map(([unit, value]) => t(unit, { value })).join(' ')
      || t('minutes', { value: 0 }),
    iso: totalMinutes === 0 ? 'PT0M' : `P${day}${time ? `T${time}` : ''}`,
  }
}
