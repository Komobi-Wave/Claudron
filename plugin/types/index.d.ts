declare module 'claude-code' {
  interface PluginState {
    claudron: {
      working: Shaped<boolean>
      enabled: Shaped<boolean>
      brew: Shaped<Brew>
    }
  }
}
export type Brew = 'orange' | 'purple' | 'green' | 'red'
