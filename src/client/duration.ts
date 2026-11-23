import type { PropsLocale } from '@deepseek-ai/dsh-client-ui-slots'
import type { NS } from './labels.js'

const MINUTES_PER_DAY = 24 * 60

/** Use the active locale's whole-minute duration labels. */
export function formatDuration(totalMinutes: number, t: PropsLocale<typeof NS>['t']): string {
  const days = Math.floor(totalMinutes / MINUTES_PER_DAY)
  const hours = Math.floor(totalMinutes / 60) % 24
  const minutes = totalMinutes % 60
  const units = [['days', days], ['hours', hours], ['minutes', minutes]] as const
  return units.filter(([, value]) => value > 0).map(([unit, value]) => t(unit, { value })).join(' ')
    || t('minutes', { value: 0 })
}

/** Fill D, H and m tokens. Brackets quote literal text. */
export function formatDurationTemplate(totalMinutes: number, template: string): string | undefined {
  const parts = Array.from(template.matchAll(/\[([^\[\]]*)\]|(d+|h+|m+)|[^a-z\[\]]+/gi))
  const tokens = parts.flatMap(([, , token]) => token === undefined ? [] : [token])
  if (parts.map(([text]) => text).join('') !== template || tokens.length === 0 || tokens.some(token => token.length > 2)) {
    return undefined
  }

  const units = new Set(tokens.map(token => token[0].toLowerCase()))
  const hours = Math.floor(totalMinutes / 60)
  const minuteBase = units.has('h') ? 60 : units.has('d') ? MINUTES_PER_DAY : undefined
  const values = {
    d: Math.floor(totalMinutes / MINUTES_PER_DAY),
    h: units.has('d') ? hours % 24 : hours,
    m: minuteBase === undefined ? totalMinutes : totalMinutes % minuteBase,
  }
  return parts.map(([text, literal, token]) => {
    if (token === undefined) return literal ?? text
    const unit = token[0].toLowerCase() as keyof typeof values
    return String(values[unit]).padStart(token.length, '0')
  }).join('')
}
