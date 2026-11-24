import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { test } from 'node:test'
import * as React from 'react'
import type { CountdownPreference } from '../src/client/countdown-settings.ts'

const id = 'dsh-peak-pricing-sidebar'
const bundleName = '@miorin/dsh-peak-pricing-sidebar'
const footer = 'sidebar.footer.action'
const config = 'plugins.bundle.config'
const detail = 'plugins.detail.section'
type DetailSubject = { kind: 'row' } | {
  kind: 'bundle'
  pkg: { name: string; enabled: boolean; rows: { rowId: string; moduleName: string; enabled: boolean }[] }
}
type Entry = (props: { wide?: boolean; view?: string; subject?: DetailSubject; t: (key: string) => string }) => React.ReactElement<{
  preference: CountdownPreference
}> | null

function loadClient(browser = {}, reactHooks: Record<string, unknown> = {}) {
  let plugin: { inject: string[]; apply: (ctx: unknown) => void } | undefined
  runInNewContext(readFileSync(new URL('../client.js', import.meta.url), 'utf8'), {
    window: { ...browser, __ModuleLoader__: { load: ({ id, factory }) => {
      assert.equal(id, bundleName)
      plugin = factory((name: string) => {
        assert.equal(name, 'react')
        return { ...React, ...reactHooks }
      })
    } } },
  })
  assert.ok(plugin)
  return plugin
}

function mount(browser = {}, reactHooks: Record<string, unknown> = {}) {
  const plugin = loadClient(browser, reactHooks)
  const disposers: Array<() => void> = []
  const dictionaries = new Map<string, Record<string, string>>()
  const entries = new Map<string, Entry>()
  assert.deepEqual(Array.from(plugin.inject), ['slots', 'locale'])
  plugin.apply({
    effect: (activate: () => () => void) => disposers.push(activate()),
    locale: { register: (namespace: string, labels: Record<string, Record<string, string>>) => {
      assert.equal(namespace, id)
      for (const [locale, dictionary] of Object.entries(labels)) dictionaries.set(locale, dictionary)
      return () => dictionaries.clear()
    } },
    slots: {
      inject: (name: string, activate: () => () => void) => {
        assert.ok(name === footer || name === config || name === detail)
        disposers.push(activate())
      },
      register: (meta: { name: string; id?: string; key?: string; order?: number; locale: string }, render: Entry) => {
        assert.equal(meta.locale, id)
        if (meta.name === footer) {
          assert.equal(meta.id, id)
          assert.equal(meta.order, 200)
        } else if (meta.name === config) {
          assert.equal(meta.key, bundleName)
        } else {
          assert.equal(meta.name, detail)
          assert.equal(meta.id, id)
        }
        entries.set(meta.name, render)
        return () => { entries.delete(meta.name) }
      },
    },
  })
  return { entries, dictionaries, dispose: () => disposers.reverse().forEach(dispose => dispose()) }
}

test('the distributed Client registers its wide footer and its own localized bundle detail', () => {
  const { entries, dictionaries, dispose } = mount()
  const renderFooter = entries.get(footer)
  const renderConfig = entries.get(config)
  assert.ok(renderFooter && renderConfig)
  assert.equal(renderFooter({ wide: false, t: String }), null)
  assert.equal(renderConfig({ view: 'summary', t: String }), null)
  const timeline = renderFooter({ wide: true, t: String })
  const settings = renderConfig({ view: 'page', t: String })
  assert.ok(React.isValidElement(timeline) && React.isValidElement(settings))
  assert.equal(timeline.props.preference, settings.props.preference)
  assert.deepEqual([...dictionaries.keys()].sort(), ['de', 'en', 'es', 'fr', 'ja', 'pt', 'ru', 'zh'])
  assert.equal(dictionaries.get('zh')?.showCountdown, '显示下次换色倒计时')
  assert.equal(dictionaries.get('zh')?.countdownFormat, '倒计时格式')
  for (const labels of dictionaries.values()) {
    assert.ok(labels.countdownFormat && labels.localizedFormat && labels.resetFormat && labels.formatHelp && labels.formatPreview && labels.invalidFormat)
  }
  dispose()
  assert.equal(entries.size, 0)
  assert.equal(dictionaries.size, 0)
})

test('the aggregate detail exposes the same settings only when its timeline row is enabled', () => {
  const { entries, dispose } = mount()
  const render = entries.get(detail)
  assert.ok(render)
  const row = { rowId: id, moduleName: bundleName, enabled: true }
  const aggregate = { name: '@miorin/dsh-atlas-list', enabled: true, rows: [row] }
  const section = (pkg: typeof aggregate) => render({ subject: { kind: 'bundle', pkg }, t: String })
  const standalone = entries.get(config)?.({ view: 'page', t: String })
  assert.ok(standalone)
  assert.equal(section(aggregate)?.props.preference, standalone.props.preference)
  assert.equal(section({ ...aggregate, name: bundleName }), null)
  assert.equal(section({ ...aggregate, enabled: false }), null)
  assert.equal(section({ ...aggregate, rows: [] }), null)
  assert.equal(section({ ...aggregate, rows: [{ ...row, enabled: false }] }), null)
  assert.equal(render({ subject: { kind: 'row' }, t: String }), null)
  dispose()

  let nextId = 0
  const stubReact = {
    useId: () => `:peak-${nextId++}:`,
    useState: <T,>(initial: T) => [initial, () => {}] as const,
    useSyncExternalStore: (subscribe: (cb: () => void) => () => void, getSnapshot: () => unknown) => {
      void subscribe
      return getSnapshot()
    },
  }
  const mounted = mount({}, stubReact)
  const renderSettings = mounted.entries.get(detail)
  assert.ok(renderSettings)
  const element = renderSettings({ subject: { kind: 'bundle', pkg: aggregate }, t: String })
  assert.ok(element)
  const rendered = (element.type as (props: unknown) => React.ReactElement)(element.props)
  assert.equal((rendered.props as { className?: string }).className, 'dsh-peak-countdown-settings')
  const children = React.Children.toArray((rendered.props as { children?: React.ReactNode }).children) as React.ReactElement[]
  const style = children.find(child => child.type === 'style')
  const cssText = String((style?.props as { children?: unknown } | undefined)?.children ?? '')
  assert.match(cssText, /\[data-detail-document\][^}]*order:\s*-2/)
  assert.match(cssText, /\[data-slot="plugins\.detail\.section"\]\s*>\s*\.dsh-peak-countdown-settings[^}]*order:\s*-1/)
  mounted.dispose()
})

test('display preferences persist independently and survive a rejected write', () => {
  const data = new Map<string, string>()
  const browser = {
    localStorage: {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => { data.set(key, value) },
    },
    addEventListener: () => {},
    removeEventListener: () => {},
  }
  const firstMount = mount(browser)
  const preference = firstMount.entries.get(footer)?.({ wide: true, t: String })?.props.preference
  assert.ok(preference)
  assert.equal(preference.getEnabled(), false)
  assert.equal(preference.getTemplate(), '')
  data.set('dsh.peak-pricing.show-countdown', 'true')
  data.set('dsh.peak-pricing.countdown-format', 'iso')
  assert.equal(preference.getEnabled(), true)
  assert.equal(preference.getTemplate(), '')
  let changes = 0
  const stop = preference.subscribe(() => { changes += 1 })
  assert.equal(preference.setTemplate(' HH:mm '), true)
  assert.equal(preference.getEnabled(), true)
  assert.equal(preference.setTemplate('HH:mm:ss'), false)
  assert.equal(changes, 1)
  assert.equal(preference.setEnabled(false), true)
  assert.equal(changes, 2)
  assert.equal(preference.getTemplate(), 'HH:mm')
  stop()
  firstMount.dispose()

  const secondMount = mount(browser)
  const restored = secondMount.entries.get(config)?.({ view: 'page', t: String })?.props.preference
  assert.ok(restored)
  assert.equal(restored.getEnabled(), false)
  assert.equal(restored.getTemplate(), 'HH:mm')
  const successfulWrite = browser.localStorage.setItem
  browser.localStorage.setItem = () => { throw new Error('Storage unavailable') }
  assert.equal(restored.setEnabled(true), false)
  assert.equal(restored.setTemplate(''), false)
  assert.equal(restored.getEnabled(), false)
  assert.equal(restored.getTemplate(), 'HH:mm')
  browser.localStorage.setItem = successfulWrite
  assert.equal(restored.setTemplate(''), true)
  assert.equal(restored.getTemplate(), '')
  secondMount.dispose()
})
