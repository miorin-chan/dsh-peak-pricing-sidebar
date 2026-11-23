import type { PropsLocale } from '@deepseek-ai/dsh-client-ui-slots'
import { createElement, useState, useSyncExternalStore } from 'react'
import type { NS } from './labels.js'

const STORAGE_KEY = 'dsh.peak-pricing.show-countdown'

type PreferenceBrowser = Pick<Window, 'localStorage' | 'addEventListener' | 'removeEventListener'>

/** One view preference shared by the details and sidebar within this browser. */
export function countdownPreference(browser: PreferenceBrowser) {
  const listeners = new Set<() => void>()
  return {
    getSnapshot() {
      try { return browser.localStorage.getItem(STORAGE_KEY) === 'true' } catch { return false }
    },
    subscribe(listener: () => void) {
      const onStorage = (event: StorageEvent) => {
        if (event.key === STORAGE_KEY || event.key === null) listener()
      }
      listeners.add(listener)
      browser.addEventListener('storage', onStorage)
      return () => {
        browser.removeEventListener('storage', onStorage)
        listeners.delete(listener)
      }
    },
    set(value: boolean) {
      try { browser.localStorage.setItem(STORAGE_KEY, String(value)) } catch { return false }
      for (const listener of listeners) listener()
      return true
    },
  }
}

export type CountdownPreference = ReturnType<typeof countdownPreference>

const STYLES = `
  .dsh-peak-countdown-setting {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    width: 100%;
    min-block-size: 36px;
    padding: 3px 0;
    border: 0;
    background: transparent;
    color: var(--dsw-alias-label-primary);
    font: inherit;
    text-align: start;
    cursor: pointer;
  }
  .dsh-peak-countdown-setting:focus-visible {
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
  const enabled = useSyncExternalStore(preference.subscribe, preference.getSnapshot)
  const [failed, setFailed] = useState(false)

  return createElement('div', null,
    createElement('style', null, STYLES),
    createElement('button', {
      type: 'button', role: 'switch', className: 'dsh-peak-countdown-setting', 'aria-checked': enabled,
      onClick: () => setFailed(!preference.set(!preference.getSnapshot())),
    },
      t('showCountdown'),
      createElement('span', { className: 'dsh-peak-countdown-switch-track', 'aria-hidden': true }),
    ),
    failed && createElement('p', { className: 'dsh-peak-countdown-save-error', role: 'alert' }, t('saveFailed')),
  )
}
