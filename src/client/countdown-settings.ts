import type { PropsLocale } from '@deepseek-ai/dsh-client-ui-slots'
import { createElement, useState, useSyncExternalStore, type ChangeEvent } from 'react'
import type { CountdownFormat } from './duration.js'
import type { NS } from './labels.js'

const ENABLED_KEY = 'dsh.peak-pricing.show-countdown'
const FORMAT_KEY = 'dsh.peak-pricing.countdown-format'

type PreferenceBrowser = Pick<Window, 'localStorage' | 'addEventListener' | 'removeEventListener'>

/** Display preferences shared by the details and sidebar within this browser. */
export function countdownPreference(browser: PreferenceBrowser) {
  const listeners = new Set<() => void>()
  const read = (key: string) => {
    try { return browser.localStorage.getItem(key) } catch { return null }
  }
  const write = (key: string, value: string) => {
    try { browser.localStorage.setItem(key, value) } catch { return false }
    for (const listener of listeners) listener()
    return true
  }
  return {
    getEnabled: () => read(ENABLED_KEY) === 'true',
    getFormat: (): CountdownFormat => read(FORMAT_KEY) === 'iso' ? 'iso' : 'localized',
    subscribe(listener: () => void) {
      const onStorage = (event: StorageEvent) => {
        if (event.key === ENABLED_KEY || event.key === FORMAT_KEY || event.key === null) listener()
      }
      listeners.add(listener)
      browser.addEventListener('storage', onStorage)
      return () => {
        browser.removeEventListener('storage', onStorage)
        listeners.delete(listener)
      }
    },
    setEnabled: (enabled: boolean) => write(ENABLED_KEY, String(enabled)),
    setFormat: (format: CountdownFormat) => write(FORMAT_KEY, format),
  }
}

export type CountdownPreference = ReturnType<typeof countdownPreference>

const STYLES = `
  .dsh-peak-countdown-setting, .dsh-peak-countdown-format {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    min-block-size: 36px;
    color: var(--dsw-alias-label-primary);
    font: inherit;
    text-align: start;
  }
  .dsh-peak-countdown-setting {
    width: 100%;
    padding: 3px 0;
    border: 0;
    background: transparent;
    cursor: pointer;
  }
  .dsh-peak-countdown-format { flex-wrap: wrap; }
  .dsh-peak-countdown-format select {
    min-block-size: 28px;
    max-inline-size: 100%;
    padding-inline: 8px;
    border: 1px solid var(--dsw-alias-border-l3);
    border-radius: 6px;
    background: var(--dsw-alias-bg-layer-1);
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
  body[data-ds-dark-theme] .dsh-peak-countdown-format select { color-scheme: dark; }
  .dsh-peak-countdown-setting:focus-visible, .dsh-peak-countdown-format select:focus-visible {
    outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-brand-primary));
    outline-offset: 2px;
  }
  .dsh-peak-countdown-switch-track {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    flex: 0 0 36px;
    block-size: 20px;
    padding: 2px;
    border-radius: 999px;
    corner-shape: round;
    background: var(--dsw-alias-border-l3);
    box-shadow: inset 0 0 0 1px var(--dsw-alias-label-secondary);
  }
  .dsh-peak-countdown-switch-track::before {
    content: '';
    inline-size: 16px;
    block-size: 16px;
    border-radius: 50%;
    corner-shape: round;
    background: var(--dsw-alias-switch-thumb);
  }
  .dsh-peak-countdown-setting[aria-checked='true'] .dsh-peak-countdown-switch-track {
    justify-content: flex-end;
    background: var(--dsw-alias-brand-primary);
    box-shadow: none;
  }
  .dsh-peak-countdown-setting[aria-checked='true'] .dsh-peak-countdown-switch-track::before {
    background: var(--dsw-alias-label-primary-foreground);
  }
  .dsh-peak-countdown-save-error { margin: 4px 0 0; color: var(--dsw-alias-label-secondary); }
`

export function CountdownSettings({ preference, t }: PropsLocale<typeof NS> & { preference: CountdownPreference }) {
  const enabled = useSyncExternalStore(preference.subscribe, preference.getEnabled)
  const format = useSyncExternalStore(preference.subscribe, preference.getFormat)
  const [failed, setFailed] = useState(false)

  return createElement('div', null,
    createElement('style', null, STYLES),
    createElement('button', {
      type: 'button', role: 'switch', className: 'dsh-peak-countdown-setting', 'aria-checked': enabled,
      onClick: () => setFailed(!preference.setEnabled(!preference.getEnabled())),
    },
      t('showCountdown'),
      createElement('span', { className: 'dsh-peak-countdown-switch-track', 'aria-hidden': true }),
    ),
    createElement('label', { className: 'dsh-peak-countdown-format' },
      t('countdownFormat'),
      createElement('select', {
        value: format,
        onChange: ({ currentTarget }: ChangeEvent<HTMLSelectElement>) => {
          const value = currentTarget.value
          if (value === 'localized' || value === 'iso') setFailed(!preference.setFormat(value))
        },
      },
        createElement('option', { value: 'localized' }, t('localizedFormat')),
        createElement('option', { value: 'iso' }, 'ISO 8601'),
      ),
    ),
    failed && createElement('p', { className: 'dsh-peak-countdown-save-error', role: 'alert' }, t('saveFailed')),
  )
}
