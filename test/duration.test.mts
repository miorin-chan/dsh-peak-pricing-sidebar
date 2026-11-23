import assert from 'node:assert/strict'
import { test } from 'node:test'
import { formatDuration } from '../src/client/duration.ts'
import { LABELS } from '../src/client/labels.ts'

const chinese: Parameters<typeof formatDuration>[1] = (key, values) => LABELS.zh[key].replace('{value}', String(values?.value))

test('the two formats represent the same minute, hour and day components', () => {
  const cases = [
    [0, 'PT0M', '0分'],
    [1, 'PT1M', '1分'],
    [120, 'PT2H', '2小时'],
    [112, 'PT1H52M', '1小时 52分'],
    [1440, 'P1D', '1天'],
    [3720, 'P2DT14H', '2天 14小时'],
    [12945, 'P8DT23H45M', '8天 23小时 45分'],
  ] as const
  for (const [minutes, iso, localized] of cases) {
    assert.deepEqual(formatDuration(minutes, chinese), { iso, localized })
  }
})
