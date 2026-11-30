import { fetchLatestStatic } from '@/util/data'
import { Crypt } from './crypt'

type BlogListener = (data: string[]) => void

export type BlogStateType = {
  state: string[]
  subscriber: Set<BlogListener>
  subscribe: (listener: BlogListener) => BlogStateType
  setData: (data: string[]) => void
  fetch: () => Promise<string[]>
  load: () => Promise<void>
}

export const BlogState: BlogStateType = {
  state: [] as string[],
  subscriber: new Set<BlogListener>(),

  subscribe: (listener: BlogListener): BlogStateType => {
    BlogState.subscriber.add(listener)
    if (BlogState.state.length > 0) listener(BlogState.state)
    return BlogState
  },

  setData: (data: string[]): void => {
    BlogState.state = data
    BlogState.subscriber.forEach((l) => l(data))
  },

  fetch: async (): Promise<string[]> =>
    await Promise.all(
      (await (await fetchLatestStatic('data/blog/history.txt')).text())
        .trim()
        .split('\n')
        .map(async (item) => await Crypt.decryptData(item.split(',')[1])),
    ),

  load: async (): Promise<void> => BlogState.setData(await BlogState.fetch()),
}
