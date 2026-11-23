import assert from 'node:assert/strict'
import { test } from 'node:test'
import { formatDuration, formatDurationTemplate } from '../src/client/duration.ts'
import { LABELS } from '../src/client/labels.ts'

const chinese: Parameters<typeof formatDuration>[1] = (key, values) => LABELS.zh[key].replace('{value}', String(values?.value))

test('the localized format uses minute, hour and day labels', () => {
  assert.equal(formatDuration(0, chinese), '0分')
  assert.equal(formatDuration(112, chinese), '1小时 52分')
  assert.equal(formatDuration(12945, chinese), '8天 23小时 45分')
})

test('custom formatting pads units and preserves the whole countdown across days', () => {
  const cases = [
    [7, 'HH:mm', '00:07'],
    [147, 'HH:mm', '02:27'],
    [147, 'H小时 m分', '2小时 27分'],
    [147, 'm分', '147分'],
    [1567, 'hh:MM', '26:07'],
    [1567, 'DD天 HH:mm', '01天 02:07'],
    [1567, 'D天 m分', '1天 127分'],
    [12945, 'D[d] H[h] mm[m]', '8d 23h 45m'],
  ] as const
  for (const [minutes, template, expected] of cases) {
    assert.equal(formatDurationTemplate(minutes, template), expected)
  }
})

test('custom formatting rejects unknown, malformed and literal-only templates', () => {
  for (const template of ['', 'iso', 'localized', 'HH:mm:ss', 'HHH:mm', 'HH:[text', 'HH:]m', '[HH]', '2:27']) {
    assert.equal(formatDurationTemplate(147, template), undefined)
  }
})
