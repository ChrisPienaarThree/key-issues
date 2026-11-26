import { expect, test } from 'claude-code/testing'

const PANE = {
  plugin: 'key-issues',
  component: 'Pane',
  requestId: 'key-issues',
  props: {
    title: 'Key issues',
    isFocused: false,
    bodyColumns: 40,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 20 },
    view: {},
  },
} as const

test('flag, resolve and show issues', async ($, on) => {
  on('tool.register', () => ({ value: { tool: 'x' } }))
  on('command.register', () => ({ value: { command: 'x' } }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))

  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  const a = await $.tool.run({ tool_use_id: 't1', tool: 'mcp__key-issues__flag_issue', kind: 'risk', text: 'Pump guard missing' })
  expect(a.result).toBe('Flagged as issue 1.')
  await $.tool.run({ tool_use_id: 't2', tool: 'mcp__key-issues__flag_issue', kind: 'deadline', text: 'Report due Friday' })
  await $.tool.run({ tool_use_id: 't3', tool: 'mcp__key-issues__resolve_issue', id: 2 })
  const bad = await $.tool.run({ tool_use_id: 't4', tool: 'mcp__key-issues__resolve_issue', id: 9 })
  expect(bad.deny).toBe('No issue 9.')

  for (const surface of ['terminal', 'desktop', 'vscode', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...PANE, surface })
    expect((await ui.find({ type: 'Text', text: /Pump guard/ })) !== undefined).toBe(true)
    expect(await ui.find({ type: 'Text', text: /Report due/ })).toBe(undefined)
    expect((await ui.find({ type: 'Text', text: /1 resolved/ }))?.text).toBe('1 resolved')
    await ui.unmount()
  }
})
