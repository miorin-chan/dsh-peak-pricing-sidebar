import {
  Button,
  IconClockOutlineMedium,
  IconRefreshOutlineRegular,
  IconSlidersTwoOutlineMedium,
  Input,
  Switch,
} from '@deepseek-ai/dsh-client-ui-primitives'
import type { PropsLocale } from '@deepseek-ai/dsh-client-ui-slots'
import {
  KNOBS_INPUT_GROUP_CLASS,
  KNOBS_PREVIEW_CLASS,
  KNOBS_RESET_BUTTON_CLASS,
  KnobRow,
  KnobsPanel,
} from '@miorin/dsh-plugin-knobs-ui'
import { createElement, useId, useState, useSyncExternalStore, type ChangeEvent, type KeyboardEvent } from 'react'
import { formatDurationTemplate } from './duration.js'
import type { NS } from './labels.js'

const SCOPE = '@miorin/dsh-peak-pricing-sidebar'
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

const EXTRA_STYLES = `
[data-knobs-scope="${SCOPE}"] .dsh-pp-input {
  width: 11rem;
  max-width: 100%;
  min-width: 0;
  box-sizing: border-box;
}
[data-knobs-scope="${SCOPE}"] .dsh-pp-input input {
  font-family: var(--ds-font-family-code, ui-monospace, monospace);
  font-size: 13px;
}
@media (pointer: coarse) {
  [data-knobs-scope="${SCOPE}"] .dsh-pp-input input {
    font-size: 16px;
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

  return createElement(KnobsPanel, {
    scope: SCOPE,
    heading: t('sectionTitle'),
    className: 'dsh-peak-countdown-settings',
    'data-dsh-peak-pricing-settings': '',
    styles: EXTRA_STYLES,
    feedback: failed ? { text: t('saveFailed'), tone: 'alert' } : undefined,
  },
    createElement(KnobRow, {
      wrap: 'wide',
      icon: createElement(IconClockOutlineMedium, { size: 16 }),
      title: t('showCountdown'),
      onTitleClick: () => setFailed(!preference.setEnabled(!preference.getEnabled())),
      description: t('showCountdownHint'),
      control: createElement(Switch, {
        checked: enabled,
        onChange: (next: boolean) => setFailed(!preference.setEnabled(next)),
        label: t('showCountdown'),
      }),
    }),
    createElement(KnobRow, {
      wrap: 'wide',
      align: 'start',
      icon: createElement(IconSlidersTwoOutlineMedium, { size: 16 }),
      title: t('countdownFormat'),
      titleFor: inputId,
      description: t('formatHelp'),
      descriptionId: `${inputId}-help`,
      extraCopy: createElement('p', {
        id: `${inputId}-preview`,
        className: KNOBS_PREVIEW_CLASS,
        role: preview === undefined ? 'alert' : undefined,
      }, preview === undefined ? t('invalidFormat') : t('formatPreview', {
        duration: candidate === '' ? `${EXAMPLE_TEMPLATE} → ${preview}` : preview,
      })),
      control: createElement('div', { className: KNOBS_INPUT_GROUP_CLASS },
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
          className: KNOBS_RESET_BUTTON_CLASS,
          icon: createElement(IconRefreshOutlineRegular, { size: 13 }),
          title: resetLabel,
          'aria-label': resetLabel,
          disabled: text === '' && template === '',
          onClick: () => saveTemplate(''),
        }),
      ),
    }),
  )
}
