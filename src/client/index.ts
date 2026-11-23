import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-client-locale/client'
import type {} from '@deepseek-ai/dsh-client-ui-plugin-manager/client'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
import type {} from '@deepseek-ai/dsh-client-ui-sidebar/client'
import type { PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
import { createElement, useEffect, useState, useSyncExternalStore } from 'react'
import { CountdownSettings, countdownPreference, type CountdownPreference } from './countdown-settings.js'
import { LABELS, NS } from './labels.js'
import { nextChangeAt, timelineAt, type PricingPeriod } from './schedule.js'

const FOOTER_SLOT = 'sidebar.footer.action'
const CONFIG_SLOT = 'plugins.bundle.config'
const BUNDLE = '@miorin/dsh-peak-pricing-sidebar'
const MINUTE = 60_000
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
    flex: 0 0 100%;
    box-sizing: border-box;
    min-inline-size: 0;
    padding-inline: var(--dsh-sidebar-row-padding, 12px);
    text-align: center;
  }
  .dsh-peak-pricing-countdown {
    display: inline-block;
    vertical-align: top;
    padding-inline: 4px;
    border-radius: 4px;
    background: #080808;
    font-size: 12px;
    font-weight: 600;
    line-height: 16px;
    font-variant-numeric: tabular-nums;
  }
  .dsh-peak-pricing-readout { line-height: 0; }
  .dsh-peak-pricing-track {
    display: grid;
    grid-template: 14px / minmax(0, 1fr);
    align-items: center;
  }
  .dsh-peak-pricing-track > span { grid-area: 1 / 1; }
  .dsh-peak-pricing-line { block-size: 2px; border-radius: 2px; }
  .dsh-peak-pricing-line, .dsh-peak-pricing-dot { corner-shape: round; }
  .dsh-peak-pricing-dot {
    justify-self: center;
    inline-size: 7px;
    block-size: 7px;
    border-radius: 50%;
  }
`

function formatDuration(milliseconds: number, t: PropsLocale<typeof NS>['t']): string {
  const minutes = Math.ceil(milliseconds / MINUTE)
  const units = [
    ['days', Math.floor(minutes / 1440)],
    ['hours', Math.floor(minutes / 60) % 24],
    ['minutes', minutes % 60],
  ] as const
  return units.filter(([, value]) => value > 0).map(([unit, value]) => t(unit, { value })).join(' ')
}

function PricingTimeline({ preference, t }: PropsLocale<typeof NS> & { preference: CountdownPreference }) {
  const showCountdown = useSyncExternalStore(preference.subscribe, preference.getSnapshot)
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
  const stops = segments.map(segment => `${COLORS[segment.period]} ${percent(segment.start)}% ${percent(segment.end)}%`)
  const background = segments.length === 1 ? COLORS[period] : `linear-gradient(to right, ${stops.join(', ')})`
  const next = showCountdown ? nextChangeAt(now) : undefined
  const duration = next === undefined ? undefined : formatDuration(next - now, t)
  const caption = [
    t(period), 'DeepSeek', `${t('beijing')} ${beijingClock.format(now)}`,
    ...(duration === undefined ? [] : [t('remaining', { duration })]),
  ].join(' · ')
  const intervals = segments.map(segment =>
    `${beijingClock.format(segment.start)}–${beijingClock.format(segment.end)} ${t(segment.period)}`)
  const color = COLORS[period]
  return createElement('div', {
    className: 'dsh-peak-pricing', role: 'img', title: caption, 'aria-label': `${caption} · ${intervals.join(' · ')}`,
  },
    createElement('style', null, STYLES),
    duration === undefined ? null : createElement('div', { className: 'dsh-peak-pricing-readout', 'aria-hidden': true },
      createElement('span', { className: 'dsh-peak-pricing-countdown', style: { color } }, duration),
    ),
    createElement('div', { className: 'dsh-peak-pricing-track', 'aria-hidden': true },
      createElement('span', { className: 'dsh-peak-pricing-line', style: { background } }),
      createElement('span', { className: 'dsh-peak-pricing-dot', style: { backgroundColor: color } }),
    ),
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
}
