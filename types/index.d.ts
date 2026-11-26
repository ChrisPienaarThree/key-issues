export type Issue = { id: number; kind: string; text: string; isOpen: boolean }

declare module 'claude-code' {
  interface PluginState {
    'key-issues': { issues: Shaped<Issue[]> }
  }
}
