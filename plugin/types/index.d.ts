declare module 'claude-code' {
  interface PluginState {
    claudron: {
      working: Shaped<boolean>
      enabled: Shaped<boolean>
      brew: Shaped<Brew>
      activity: Shaped<Activity>
    }
  }
}
export type Brew = 'orange' | 'purple' | 'green' | 'red'
export type Act = 'none' | 'read' | 'edit' | 'cmd' | 'web'
export type Activity = { act: Act; since: number; isLeaving: boolean; routineOffset: number }
