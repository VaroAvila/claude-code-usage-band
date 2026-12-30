import { expect, test } from 'claude-code/testing'

const NOW = Date.parse('2026-01-01T00:00:00Z')
const BAND = {
  plugin: 'usage-band',
  component: 'AbovePrompt',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 10,
    bodyColumns: 120,
    scroll: { offset: 0, bodyRows: 10 },
    view: {},
  },
} as const
const at = (ms: number) => new Date(NOW + ms).toISOString()
const H = 3_600_000

for (const surface of ['vscode', 'desktop', 'terminal', 'mobile'] as const) {
  test(`shows all three figures: ${surface}`, async ($, on) => {
    on('clock.now', () => ({ value: NOW }))
    on('session.usage', () => ({
      value: {
        startedAt: NOW,
        context: { tokens: 82000, window: 200000, percent: 41 },
        rateLimits: [
          { kind: 'five_hour', percentUsed: 23.5, resetsAt: at(2 * H + 14 * 60_000) },
          { kind: 'seven_day', percentUsed: 35, resetsAt: at(101 * H) },
        ],
      },
    }))
    const ui = await $.ui.mount({ ...BAND, surface })
    const text = async (label: RegExp) => (await ui.find({ type: 'Text', text: label }))?.text
    expect(await text(/Session/)).toBe('Session 24% · 2h 14m')
    expect(await text(/Week/)).toBe('Week 35% · 4d 5h')
    // The first Text drawn is the context, at the far left.
    expect((await ui.find({ type: 'Text' }))?.text).toBe('Context 41%')
    await ui.unmount()
  })
}

test('no readings yet, and a window past its reset', async ($, on) => {
  on('clock.now', () => ({ value: NOW }))
  on('session.usage', () => ({
    value: {
      startedAt: NOW,
      context: { window: 200000 },
      rateLimits: [{ kind: 'five_hour', percentUsed: 90, resetsAt: at(-H) }],
    },
  }))
  const ui = await $.ui.mount({ ...BAND, surface: 'vscode' })
  const text = async (label: RegExp) => (await ui.find({ type: 'Text', text: label }))?.text
  expect(await text(/Context/)).toBe('Context —')
  expect(await text(/Session/)).toBe('Session 0%')
  expect(await text(/Week/)).toBe('Week —')
  await ui.unmount()
})
