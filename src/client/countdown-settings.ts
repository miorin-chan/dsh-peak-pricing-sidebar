import type { PropsLocale } from '@deepseek-ai/dsh-client-ui-slots'
import { createElement, useId, useState, useSyncExternalStore, type ChangeEvent, type KeyboardEvent } from 'react'
import { formatDurationTemplate } from './duration.js'
import type { NS } from './labels.js'

const ENABLED_KEY = 'dsh.peak-pricing.show-countdown'
const FORMAT_KEY = 'dsh.peak-pricing.countdown-format'
const EXAMPLE_TEMPLATE = 'HH:mm'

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
    getTemplate() {
      const stored = read(FORMAT_KEY)?.trim() ?? ''
      // Older selections ('iso' and 'localized') fall back to localized display.
      return formatDurationTemplate(0, stored) === undefined ? '' : stored
    },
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
    setTemplate(template: string) {
      const normalized = template.trim()
      return (normalized === '' || formatDurationTemplate(0, normalized) !== undefined) && write(FORMAT_KEY, normalized)
    },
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
  .dsh-peak-countdown-format-editor {
    display: flex;
    align-items: center;
    gap: 6px;
    min-inline-size: 0;
    max-inline-size: 100%;
  }
  .dsh-peak-countdown-format-editor input, .dsh-peak-countdown-format-editor button {
    box-sizing: border-box;
    min-block-size: 28px;
    padding-inline: 8px;
    border: 1px solid var(--dsw-alias-border-l3);
    border-radius: 6px;
    color: inherit;
    font: inherit;
    background: var(--dsw-alias-bg-layer-1);
  }
  .dsh-peak-countdown-format-editor input {
    inline-size: 11rem;
    min-inline-size: 0;
    font-family: ui-monospace, monospace;
  }
  .dsh-peak-countdown-format-editor input::placeholder { color: var(--dsw-alias-label-secondary); }
  .dsh-peak-countdown-format-editor input[aria-invalid='true'] { border-color: var(--dsw-alias-state-error-primary); }
  .dsh-peak-countdown-format-editor button {
    display: grid;
    place-items: center;
    inline-size: 28px;
    padding: 0;
    font-size: 18px;
    line-height: 1;
    cursor: pointer;
    flex-shrink: 0;
  }
  .dsh-peak-countdown-format-editor button:disabled { cursor: default; opacity: 0.55; }
  .dsh-peak-countdown-format-editor button:enabled:hover { background: var(--dsw-alias-interactive-bg-hover); }
  .dsh-peak-countdown-format-note {
    margin: 4px 0 0;
    color: var(--dsw-alias-label-secondary);
    font-size: 12px;
    line-height: 1.5;
    overflow-wrap: anywhere;
  }
  .dsh-peak-countdown-format-note[role='alert'] { color: var(--dsw-alias-state-error-primary); }
  .dsh-peak-countdown-setting:focus-visible, .dsh-peak-countdown-format-editor :focus-visible {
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
  /* @deepseek-ai/dsh-client-ui-plugin-manager 0.2.2-rc.5, src/client/PluginManagerPage.tsx & PluginManagerPage.module.css:
     .detailSections flex column and [data-slot="plugins.detail.section"] display:contents. */
  [data-plugin-detail] > div:has(> [data-slot="plugins.detail.section"] > .dsh-peak-countdown-settings) > [data-detail-document] {
    order: -2;
  }
  [data-plugin-detail] > div:has(> [data-slot="plugins.detail.section"] > .dsh-peak-countdown-settings) > [data-plugin-config],
  [data-plugin-detail] [data-slot="plugins.detail.section"] > .dsh-peak-countdown-settings {
    order: -1;
  }
`

export function CountdownSettings({ preference, t }: PropsLocale<typeof NS> & { preference: CountdownPreference }) {
  const enabled = useSyncExternalStore(preference.subscribe, preference.getEnabled)
  const template = useSyncExternalStore(preference.subscribe, preference.getTemplate)
  const [draft, setDraft] = useState<string>()
  const [failed, setFailed] = useState(false)
  const inputId = useId()
  const resetLabel = t('resetFormat')
  const text = draft ?? template
  const candidate = text.trim()
  const preview = formatDurationTemplate(147, candidate || EXAMPLE_TEMPLATE)

  function saveTemplate(value: string) {
    const saved = value === preference.getTemplate() || preference.setTemplate(value)
    setFailed(!saved)
    if (saved) setDraft(undefined)
  }

  function commitTemplate() {
    if (draft !== undefined && preview !== undefined) saveTemplate(candidate)
  }

  return createElement('div', { className: 'dsh-peak-countdown-settings' },
    createElement('style', null, STYLES),
    createElement('button', {
      type: 'button', role: 'switch', className: 'dsh-peak-countdown-setting', 'aria-checked': enabled,
      onClick: () => setFailed(!preference.setEnabled(!preference.getEnabled())),
    },
      t('showCountdown'),
      createElement('span', { className: 'dsh-peak-countdown-switch-track', 'aria-hidden': true }),
    ),
    createElement('div', { className: 'dsh-peak-countdown-format' },
      createElement('label', { htmlFor: inputId }, t('countdownFormat')),
      createElement('div', { className: 'dsh-peak-countdown-format-editor' },
        createElement('input', {
          type: 'text', id: inputId, value: text, placeholder: t('localizedFormat'),
          spellCheck: false, autoComplete: 'off', autoCapitalize: 'off',
          'aria-describedby': `${inputId}-help ${inputId}-preview`,
          'aria-invalid': preview === undefined || undefined,
          onChange: ({ currentTarget }: ChangeEvent<HTMLInputElement>) => setDraft(currentTarget.value),
          onBlur: commitTemplate,
          onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => {
            if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
              event.preventDefault()
              commitTemplate()
            }
          },
        }),
        createElement('button', {
          type: 'button', title: resetLabel, 'aria-label': resetLabel,
          disabled: text === '' && template === '', onClick: () => saveTemplate(''),
        }, createElement('span', { 'aria-hidden': true }, '↺')),
      ),
    ),
    createElement('p', { id: `${inputId}-help`, className: 'dsh-peak-countdown-format-note' }, t('formatHelp')),
    createElement('p', {
      id: `${inputId}-preview`, className: 'dsh-peak-countdown-format-note', role: preview === undefined ? 'alert' : undefined,
    }, preview === undefined ? t('invalidFormat') : t('formatPreview', {
      duration: candidate === '' ? `${EXAMPLE_TEMPLATE} → ${preview}` : preview,
    })),
    failed && createElement('p', { className: 'dsh-peak-countdown-save-error', role: 'alert' }, t('saveFailed')),
  )
}
