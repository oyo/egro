export type NavOption = 'home' | 'account' | 'chart' | 'land' | 'flur' | 'docs'

export type NavListener = (page: NavOption) => void

export type NavStateType = {
  state: NavOption
  subscriber: NavListener[]
  subscribe: (listener: NavListener) => NavStateType
  setPage: (page: NavOption) => void
}

export const NavState: NavStateType = {
  state: 'home' as NavOption,
  subscriber: [] as NavListener[],

  subscribe: (listener: NavListener) => {
    NavState.subscriber = [...new Set([...NavState.subscriber, listener])]
    if (NavState.state !== 'home') listener(NavState.state)
    return NavState
  },

  setPage: (page: NavOption) => NavState.subscriber.forEach((l) => l(page)),
}
