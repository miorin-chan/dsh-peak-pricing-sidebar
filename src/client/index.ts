import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-client-locale/client'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
import type {} from '@deepseek-ai/dsh-client-ui-sidebar/client'
import type { PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
import { createElement, useEffect, useState } from 'react'
import type { PricingPeriod } from './schedule.js'
import { timelineAt } from './schedule.js'

const NS = 'dsh-peak-pricing-sidebar'
const SLOT = 'sidebar.footer.action'
const MINUTE = 60_000
const COLORS = { peak: '#D97757', valley: '#4D6BFE', holiday: '#239668' } satisfies Record<PricingPeriod, string>
const beijingClock = new Intl.DateTimeFormat(undefined, {
  timeZone: 'Asia/Shanghai', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
})

const LABELS = {
  en: { peak: 'Peak hours', valley: 'Off-peak hours', holiday: 'Public holiday', beijing: 'Beijing time' },
  zh: { peak: '峰时', valley: '谷时', holiday: '节假日', beijing: '北京时间' },
  ja: { peak: 'ピーク時間帯', valley: 'オフピーク時間帯', holiday: '祝日', beijing: '北京時間' },
  de: { peak: 'Spitzenzeit', valley: 'Nebenzeit', holiday: 'Feiertag', beijing: 'Pekinger Zeit' },
  es: { peak: 'Hora punta', valley: 'Hora valle', holiday: 'Día festivo', beijing: 'Hora de Pekín' },
  fr: { peak: 'Heures pleines', valley: 'Heures creuses', holiday: 'Jour férié', beijing: 'Heure de Pékin' },
  pt: { peak: 'Horário de pico', valley: 'Fora de pico', holiday: 'Feriado', beijing: 'Hora de Pequim' },
  ru: { peak: 'Пиковые часы', valley: 'Непиковые часы', holiday: 'Праздничный день', beijing: 'Пекинское время' },
}

const STYLES = `
  /* The 0.2.2-rc.5 sidebar footer lays out its slot entries as a flex row. */
  div:has(> [data-slot="sidebar.footer.action"] > .dsh-peak-pricing) {
    flex-wrap: wrap;
  }
  .dsh-peak-pricing {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    align-items: center;
    flex: 0 0 100%;
    box-sizing: border-box;
    min-inline-size: 0;
    block-size: 14px;
    padding-inline: var(--dsh-sidebar-row-padding, 12px);
  }
  .dsh-peak-pricing > span { grid-area: 1 / 1; }
  .dsh-peak-pricing-line { block-size: 2px; border-radius: 2px; }
  .dsh-peak-pricing-line, .dsh-peak-pricing-dot { corner-shape: round; }
  .dsh-peak-pricing-dot {
    justify-self: center;
    inline-size: 7px;
    block-size: 7px;
    border-radius: 50%;
  }
`

declare module '@deepseek-ai/dsh-client-ui-slots' {
  interface LocaleNamespaceMap {
    'dsh-peak-pricing-sidebar': PricingPeriod | 'beijing'
  }
}

function PricingTimeline({ t }: PropsLocale<typeof NS>) {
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
  const caption = `${t(period)} · DeepSeek · ${t('beijing')} ${beijingClock.format(now)}`
  const intervals = segments.map(segment =>
    `${beijingClock.format(segment.start)}–${beijingClock.format(segment.end)} ${t(segment.period)}`)
  return createElement('div', {
    className: 'dsh-peak-pricing', role: 'img', title: caption, 'aria-label': `${caption} · ${intervals.join(' · ')}`,
  },
    createElement('style', null, STYLES),
    createElement('span', { className: 'dsh-peak-pricing-line', style: { background }, 'aria-hidden': true }),
    createElement('span', {
      className: 'dsh-peak-pricing-dot', style: { backgroundColor: COLORS[period] }, 'aria-hidden': true,
    }),
  )
}

export const inject = ['slots', 'locale']

export function apply(ctx: Context) {
  ctx.effect(() => ctx.locale.register(NS, LABELS))
  ctx.slots.inject(SLOT, () => ctx.slots.register({ name: SLOT, id: NS, order: 200, locale: NS },
    ({ wide, t }: PropsRuntime<typeof SLOT> & PropsLocale<typeof NS>) => wide ? createElement(PricingTimeline, { t }) : null,
  ))
}
