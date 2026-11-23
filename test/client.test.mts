import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { test } from 'node:test'
import * as React from 'react'

type FooterEntry = (props: { wide: boolean; t: (key: string) => string }) => React.ReactElement | null

function loadClient() {
  let plugin: { inject: string[]; apply: (ctx: unknown) => void } | undefined
  runInNewContext(readFileSync(new URL('../client.js', import.meta.url), 'utf8'), {
    window: { __ModuleLoader__: { load: ({ id, factory }) => {
      assert.equal(id, '@miorin/dsh-peak-pricing-sidebar')
      plugin = factory((name: string) => {
        assert.equal(name, 'react')
        return React
      })
    } } },
  })
  assert.ok(plugin)
  return plugin
}

test('the distributed Client adds and removes its localized wide-only footer entry', () => {
  const plugin = loadClient()
  const disposers: Array<() => void> = []
  const dictionaries = new Map<string, Record<string, string>>()
  let entry: FooterEntry | undefined
  assert.deepEqual(Array.from(plugin.inject), ['slots', 'locale'])
  plugin.apply({
    effect: (activate: () => () => void) => disposers.push(activate()),
    locale: { register: (namespace: string, labels: Record<string, Record<string, string>>) => {
      assert.equal(namespace, 'dsh-peak-pricing-sidebar')
      for (const [locale, dictionary] of Object.entries(labels)) dictionaries.set(locale, dictionary)
      return () => dictionaries.clear()
    } },
    slots: {
      inject: (name: string, mount: () => () => void) => {
        assert.equal(name, 'sidebar.footer.action')
        disposers.push(mount())
      },
      register: (meta: { id: string; name: string; order: number; locale: string }, render: FooterEntry) => {
        assert.equal(meta.id, 'dsh-peak-pricing-sidebar')
        assert.equal(meta.name, 'sidebar.footer.action')
        assert.equal(meta.locale, meta.id)
        assert.equal(meta.order, 200)
        entry = render
        return () => { entry = undefined }
      },
    },
  })
  assert.ok(entry)
  assert.equal(entry({ wide: false, t: String }), null)
  assert.ok(React.isValidElement(entry({ wide: true, t: String })))
  assert.deepEqual([...dictionaries.keys()].sort(), ['de', 'en', 'es', 'fr', 'ja', 'pt', 'ru', 'zh'])
  assert.equal(dictionaries.get('zh')?.holiday, '节假日')
  for (const dispose of disposers.reverse()) dispose()
  assert.equal(entry, undefined)
  assert.equal(dictionaries.size, 0)
})
