import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { Issue } from '../types'

const PANE = 'key-issues'
const KINDS = ['decision', 'risk', 'unverified', 'deadline', 'skipped', 'action']
const issues = atom({ plugin: 'key-issues', key: 'issues' } as const, [], {
  shape: 'issues-1',
})

const GUIDE = `Key issues pane (key-issues mod): call mcp__key-issues__flag_issue whenever something comes up that the user must not miss: a decision only he can make, a risk or safety concern, a fact or standard you could not verify, a deadline or date, a step you skipped or did not test, or an action he must take himself. One short line per issue, no duplicates. Call mcp__key-issues__resolve_issue with the id once an issue is settled. Still mention the issue in your reply; the pane is a backstop, not a replacement.`

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.tool.register({
      name: 'flag_issue',
      description:
        'Flag a key issue the user must not miss into their Key issues pane. Returns the issue id.',
      isDeferred: false,
      inputSchema: {
        type: 'object',
        properties: {
          kind: { type: 'string', enum: KINDS },
          text: { type: 'string', description: 'One short, plain line.' },
        },
        required: ['kind', 'text'],
      },
    })
    await $.tool.register({
      name: 'resolve_issue',
      description: 'Mark a flagged key issue as settled, by its id.',
      isDeferred: false,
      inputSchema: {
        type: 'object',
        properties: { id: { type: 'number' } },
        required: ['id'],
      },
    })
    await $.command.register({ name: 'issues', description: 'Open the Key issues pane' })
    await $.command.register({
      name: 'issues-clear',
      description: 'Clear all flagged key issues',
    })
    void $.ui.open({ id: PANE, title: 'Key issues' })

    return next(e)
  })

  on('prompt.compose', async ($, e, next) => {
    const out = await next(e)

    return {
      sections: [...out.sections, { id: 'key-issues:guide', text: GUIDE, scope: 'session' }],
    }
  })

  on('tool.run', { tool: 'mcp__key-issues__flag_issue' }, async ($, e) => {
    const kind = String(e.kind ?? 'action')
    const text = String(e.text ?? '').trim()
    if (!text) return { deny: 'text is empty' }
    let id = 0
    await update($, issues, list => {
      id = list.reduce((max, one) => Math.max(max, one.id), 0) + 1
      return [...list, { id, kind, text, isOpen: true }]
    })
    void $.ui.open({ id: PANE, title: 'Key issues' })

    return { result: `Flagged as issue ${id}.` }
  })

  on('tool.run', { tool: 'mcp__key-issues__resolve_issue' }, async ($, e) => {
    const id = Number(e.id)
    const list = await read($, issues)
    if (!list.some(one => one.id === id)) return { deny: `No issue ${id}.` }
    await update($, issues, all =>
      all.map(one => (one.id === id ? { ...one, isOpen: false } : one)),
    )

    return { result: `Issue ${id} resolved.` }
  })

  on('command.run', { command: 'issues' }, async $ => {
    const { isPlaced } = await $.ui.open({ id: PANE, title: 'Key issues' })
    const open = (await read($, issues)).filter(one => one.isOpen)
    const list = open.map(one => `${one.id}. [${one.kind}] ${one.text}`).join('\n')

    return {
      text: isPlaced
        ? `Key issues pane opened (${open.length} open).`
        : `${open.length} open key issues:\n${list || '(none)'}`,
    }
  })

  on('command.run', { command: 'issues-clear' }, async $ => {
    await update($, issues, () => [])

    return { text: 'Key issues cleared.' }
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text } = $.ui.resolve(e)
    const list = await read($, issues)
    const open = list.filter(one => one.isOpen)
    const done = list.filter(one => !one.isOpen)
    const room = Math.max(1, (e.viewport?.rows ?? 24) - 4)

    return (
      <Box flexDirection="column">
        {open.length === 0 && <Text dimColor>No open issues.</Text>}
        {open.slice(-room).map(one => (
          <Text>
            <Text bold color={one.kind === 'risk' ? 'red' : 'yellow'}>
              {one.id}. {one.kind}
            </Text>{' '}
            {one.text}
          </Text>
        ))}
        {done.length > 0 && <Text dimColor>{done.length} resolved</Text>}
      </Box>
    )
  })
}
