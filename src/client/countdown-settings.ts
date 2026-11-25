import {
  Button,
  IconClockOutlineMedium,
  IconRefreshOutlineRegular,
  IconSlidersTwoOutlineMedium,
  Input,
  Switch,
} from '@deepseek-ai/dsh-client-ui-primitives'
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
.dsh-peak-countdown-settings {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
  container-type: inline-size;
  color: var(--dsw-alias-label-primary);
}
[data-dsh-aggregate-member] .dsh-pp-head {
  display: none;
}
.dsh-pp-head {
  display: flex;
  align-items: baseline;
  gap: 10px;
}
.dsh-pp-heading {
  margin: 0;
  font-size: 14px;
  line-height: 20px;
  font-weight: 500;
  color: var(--dsw-alias-label-primary);
}
.dsh-pp-card {
  display: flex;
  flex-direction: column;
  min-width: 0;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-lg, 16px);
  background: var(--dsw-alias-card-fill);
  overflow: hidden;
}
.dsh-pp-row {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  padding: 14px 16px;
}
.dsh-pp-row + .dsh-pp-row {
  border-top: 0.5px solid var(--dsw-alias-border-l2);
}
.dsh-pp-format-row {
  align-items: flex-start;
}
.dsh-pp-icon {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  box-sizing: border-box;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-sm, 8px);
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-secondary);
}
.dsh-pp-copy {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.dsh-pp-title {
  font-size: 13.5px;
  line-height: 20px;
  font-weight: 500;
  color: var(--dsw-alias-label-primary);
}
.dsh-pp-toggle-label {
  cursor: pointer;
}
.dsh-pp-desc,
.dsh-pp-preview {
  margin: 0;
  font-size: 12px;
  line-height: 18px;
  overflow-wrap: anywhere;
}
.dsh-pp-desc {
  color: var(--dsw-alias-label-tertiary);
}
.dsh-pp-preview {
  margin-top: 2px;
  color: var(--dsw-alias-label-secondary);
  font-variant-numeric: tabular-nums;
}
.dsh-pp-preview[role='alert'] {
  color: var(--dsw-alias-state-error-primary);
}
.dsh-pp-control {
  display: inline-flex;
  flex: none;
  align-items: center;
}
.dsh-pp-editor {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  max-width: 100%;
  min-width: 0;
}
.dsh-pp-input {
  width: 11rem;
  max-width: 100%;
  min-width: 0;
  box-sizing: border-box;
}
.dsh-pp-input input {
  font-family: var(--ds-font-family-code, ui-monospace, monospace);
  font-size: 13px;
}
.dsh-pp-input:has(input[aria-invalid='true']) {
  border-color: var(--dsw-alias-state-error-primary);
}
.dsh-pp-reset {
  width: 32px;
  height: 32px;
  padding: 0;
  flex: none;
}
.dsh-pp-error {
  margin: 0;
  padding: 10px 16px;
  border-top: 0.5px solid var(--dsw-alias-border-l2);
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-state-error-primary);
  overflow-wrap: anywhere;
}
@media (pointer: coarse) {
  .dsh-pp-input input {
    font-size: 16px;
  }
}
@container (max-width: 520px) {
  .dsh-pp-row {
    flex-wrap: wrap;
    align-items: flex-start;
  }
  .dsh-pp-copy {
    flex: 1 1 calc(100% - 44px);
  }
  .dsh-pp-control {
    width: 100%;
    box-sizing: border-box;
    padding-inline-start: 44px;
  }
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

  return createElement('div', { className: 'dsh-peak-countdown-settings', 'data-dsh-peak-pricing-settings': '' },
    createElement('style', null, STYLES),
    createElement('div', { className: 'dsh-pp-head' },
      createElement('h4', { className: 'dsh-pp-heading' }, t('sectionTitle')),
    ),
    createElement('div', { className: 'dsh-pp-card' },
      createElement('div', { className: 'dsh-pp-row' },
        createElement('span', { className: 'dsh-pp-icon', 'aria-hidden': true },
          createElement(IconClockOutlineMedium, { size: 16 }),
        ),
        createElement('div', { className: 'dsh-pp-copy' },
          createElement('span', {
            className: 'dsh-pp-title dsh-pp-toggle-label',
            onClick: () => setFailed(!preference.setEnabled(!preference.getEnabled())),
          }, t('showCountdown')),
          createElement('p', { className: 'dsh-pp-desc' }, t('showCountdownHint')),
        ),
        createElement('div', { className: 'dsh-pp-control' },
          createElement(Switch, {
            checked: enabled,
            onChange: (next: boolean) => setFailed(!preference.setEnabled(next)),
            label: t('showCountdown'),
          }),
        ),
      ),
      createElement('div', { className: 'dsh-pp-row dsh-pp-format-row' },
        createElement('span', { className: 'dsh-pp-icon', 'aria-hidden': true },
          createElement(IconSlidersTwoOutlineMedium, { size: 16 }),
        ),
        createElement('div', { className: 'dsh-pp-copy' },
          createElement('label', { htmlFor: inputId, className: 'dsh-pp-title' }, t('countdownFormat')),
          createElement('p', { id: `${inputId}-help`, className: 'dsh-pp-desc' }, t('formatHelp')),
          createElement('p', {
            id: `${inputId}-preview`,
            className: 'dsh-pp-preview',
            role: preview === undefined ? 'alert' : undefined,
          }, preview === undefined ? t('invalidFormat') : t('formatPreview', {
            duration: candidate === '' ? `${EXAMPLE_TEMPLATE} → ${preview}` : preview,
          })),
        ),
        createElement('div', { className: 'dsh-pp-control' },
          createElement('div', { className: 'dsh-pp-editor' },
            createElement(Input, {
              type: 'text',
              id: inputId,
              className: 'dsh-pp-input',
              value: text,
              placeholder: t('localizedFormat'),
              spellCheck: false,
              autoComplete: 'off',
              autoCapitalize: 'off',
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
            createElement(Button, {
              variant: 'outline',
              size: 'sm',
              className: 'dsh-pp-reset',
              icon: createElement(IconRefreshOutlineRegular, { size: 13 }),
              title: resetLabel,
              'aria-label': resetLabel,
              disabled: text === '' && template === '',
              onClick: () => saveTemplate(''),
            }),
          ),
        ),
      ),
      failed && createElement('p', { className: 'dsh-pp-error', role: 'alert' }, t('saveFailed')),
    ),
  )
}
