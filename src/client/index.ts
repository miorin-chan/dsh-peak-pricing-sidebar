import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-client-locale/client'
import type {} from '@deepseek-ai/dsh-client-ui-plugin-manager/client'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
import type {} from '@deepseek-ai/dsh-client-ui-sidebar/client'
import type { PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
import { createElement, useEffect, useState, useSyncExternalStore, type CSSProperties } from 'react'
import { CountdownSettings, countdownPreference, type CountdownPreference } from './countdown-settings.js'
import { formatDuration, formatDurationTemplate } from './duration.js'
import { LABELS, NS } from './labels.js'
import { nextChangeAt, timelineAt, type PricingPeriod } from './schedule.js'

const FOOTER_SLOT = 'sidebar.footer.action'
const CONFIG_SLOT = 'plugins.bundle.config'
const DETAIL_SLOT = 'plugins.detail.section'
const BUNDLE = '@miorin/dsh-peak-pricing-sidebar'
const MINUTE = 60_000
/** Half the width of the blend at each color change. */
const BLEND = '3px'
/** Line marks keep each period's hue at one OKLCH lightness and a chroma cap, so no color reads heavier on the thin line. */
const lineColor = (period: PricingPeriod) => `oklch(from ${COLORS[period]} 0.64 min(c, 0.15) h)`
const COLORS = { peak: '#D97757', valley: '#4D6BFE', holiday: '#239668' } satisfies Record<PricingPeriod, string>
const beijingClock = new Intl.DateTimeFormat(undefined, {
  timeZone: 'Asia/Shanghai', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
})

const STYLES = `
  /* The 0.2.2-rc.5 sidebar footer lays out its slot entries as a flex row. */
  div:has(> [data-slot="sidebar.footer.action"] > .dsh-peak-pricing) {
    flex-wrap: wrap;
  }
  .dsh-peak-pricing {
    display: grid;
    grid-template: minmax(14px, auto) / minmax(0, 1fr) auto minmax(0, 1fr);
    align-items: center;
    flex: 0 0 100%;
    box-sizing: border-box;
    min-inline-size: 0;
    padding-inline: var(--dsh-sidebar-row-padding, 12px);
    container-type: inline-size;
  }
  .dsh-peak-pricing > span, .dsh-peak-pricing-countdown::before { corner-shape: round; }
  /* The lines, the dot, and the capsule ring share one row-wide gradient, aligned at their start, end, or center. */
  .dsh-peak-pricing-line, .dsh-peak-pricing-dot, .dsh-peak-pricing-countdown::before {
    background: var(--dsh-peak-line) left / 100cqi 100% no-repeat;
  }
  .dsh-peak-pricing-line { block-size: 2px; border-radius: 2px 0 0 2px; }
  .dsh-peak-pricing-line:last-child { border-radius: 0 2px 2px 0; background-position: right; }
  .dsh-peak-pricing-dot, .dsh-peak-pricing-countdown::before { background-position: center; }
  .dsh-peak-pricing-dot {
    inline-size: 7px;
    block-size: 7px;
    border-radius: 50%;
  }
  .dsh-peak-pricing-countdown {
    position: relative;
    box-sizing: border-box;
    max-inline-size: 100cqi;
    padding-inline: 6px;
    border-radius: 7px;
    color: color-mix(in srgb, var(--dsh-peak-period-color) 60%, var(--dsw-alias-label-primary));
    font-size: 11px;
    font-weight: 500;
    line-height: 14px;
    font-variant-numeric: tabular-nums;
    text-align: center;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
  .dsh-peak-pricing-countdown::before {
    content: '';
    position: absolute;
    inset: 0;
    padding: 1px;
    border-radius: inherit;
    mask-image: linear-gradient(#000 0 0), linear-gradient(#000 0 0);
    mask-clip: content-box, border-box;
    mask-composite: exclude;
  }
`

function PricingTimeline({ preference, t }: PropsLocale<typeof NS> & { preference: CountdownPreference }) {
  const showCountdown = useSyncExternalStore(preference.subscribe, preference.getEnabled)
  const template = useSyncExternalStore(preference.subscribe, preference.getTemplate)
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    let timer: number
    const update = () => {
      const time = Date.now()
      setNow(time)
      timer = window.setTimeout(update, MINUTE - time % MINUTE)
    }
    const onVisibility = () => {
      if (document.visibilityState !== 'visible') return
      window.clearTimeout(timer)
      update()
    }
    update()
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  const { period, start, end, segments } = timelineAt(now)
  const percent = (at: number) => 100 * (at - start) / (end - start)
  // Neighboring colors blend across BLEND centered on each change; the outer ends keep their color.
  const stops = segments.map(segment =>
    `${lineColor(segment.period)} calc(${percent(segment.start)}% + ${BLEND}) calc(${percent(segment.end)}% - ${BLEND})`)
  const next = showCountdown ? nextChangeAt(now) : undefined
  const minutes = next === undefined ? undefined : Math.ceil((next - now) / MINUTE)
  const duration = minutes === undefined ? undefined : formatDuration(minutes, t)
  const custom = minutes === undefined || template === '' ? undefined : formatDurationTemplate(minutes, template)
  const caption = [
    t(period), 'DeepSeek', `${t('beijing')} ${beijingClock.format(now)}`,
    ...(duration === undefined ? [] : [t('remaining', { duration })]),
  ].join(' · ')
  const intervals = segments.map(segment =>
    `${beijingClock.format(segment.start)}–${beijingClock.format(segment.end)} ${t(segment.period)}`)
  return createElement('div', {
    className: 'dsh-peak-pricing', role: 'img', title: caption, 'aria-label': `${caption} · ${intervals.join(' · ')}`,
    style: {
      '--dsh-peak-period-color': COLORS[period],
      '--dsh-peak-line': `linear-gradient(in oklab to right, ${stops.join(', ')})`,
    } as CSSProperties,
  },
    createElement('style', null, STYLES),
    createElement('span', { className: 'dsh-peak-pricing-line', 'aria-hidden': true }),
    createElement('span', {
      className: duration === undefined ? 'dsh-peak-pricing-dot' : 'dsh-peak-pricing-countdown',
      'aria-hidden': true,
    }, custom ?? duration),
    createElement('span', { className: 'dsh-peak-pricing-line', 'aria-hidden': true }),
  )
}

export const inject = ['slots', 'locale']

export function apply(ctx: Context) {
  const preference = countdownPreference(window)
  ctx.effect(() => ctx.locale.register(NS, LABELS))
  ctx.slots.inject(FOOTER_SLOT, () => ctx.slots.register({ name: FOOTER_SLOT, id: NS, order: 200, locale: NS },
    ({ wide, t }: PropsRuntime<typeof FOOTER_SLOT> & PropsLocale<typeof NS>) =>
      wide ? createElement(PricingTimeline, { preference, t }) : null,
  ))
  ctx.slots.inject(CONFIG_SLOT, () => ctx.slots.register({ name: CONFIG_SLOT, key: BUNDLE, locale: NS },
    ({ view, t }: PropsRuntime<typeof CONFIG_SLOT> & PropsLocale<typeof NS>) =>
      view === 'page' ? createElement(CountdownSettings, { preference, t }) : null,
  ))
  ctx.slots.inject(DETAIL_SLOT, () => ctx.slots.register({ name: DETAIL_SLOT, id: NS, locale: NS },
    ({ subject, t }: PropsRuntime<typeof DETAIL_SLOT> & PropsLocale<typeof NS>) => {
      if (subject.kind !== 'bundle' || subject.pkg.name === BUNDLE || !subject.pkg.enabled) return null
      const ownsTimeline = subject.pkg.rows.some(row =>
        row.rowId === NS && row.moduleName === BUNDLE && row.enabled)
      return ownsTimeline ? createElement(CountdownSettings, { preference, t }) : null
    },
  ))
}
