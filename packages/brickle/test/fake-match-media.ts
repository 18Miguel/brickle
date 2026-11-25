import { act } from '@testing-library/react'

class FakeMediaQueryList extends EventTarget implements MediaQueryList {
  matches: boolean
  readonly media: string
  onchange: MediaQueryList['onchange'] = null
  listenerCount = 0

  constructor(media: string, matches: boolean) {
    super()
    this.media = media
    this.matches = matches
  }

  override addEventListener(
    ...parameters: Parameters<EventTarget['addEventListener']>
  ) {
    this.listenerCount++
    super.addEventListener(...parameters)
  }

  override removeEventListener(
    ...parameters: Parameters<EventTarget['removeEventListener']>
  ) {
    this.listenerCount--
    super.removeEventListener(...parameters)
  }

  addListener() {}

  removeListener() {}
}

function installFakeMatchMedia(initialMatches: Record<string, boolean> = {}) {
  const lists = new Map<string, FakeMediaQueryList>()

  const listFor = (query: string) => {
    let list = lists.get(query)
    if (!list) {
      list = new FakeMediaQueryList(query, initialMatches[query] ?? false)
      lists.set(query, list)
    }
    return list
  }

  window.matchMedia = (query: string) => listFor(query)

  return {
    setMatches(query: string, matches: boolean) {
      const list = listFor(query)
      act(() => {
        list.matches = matches
        list.dispatchEvent(new Event('change'))
      })
    },
    listenerCount(query: string) {
      return listFor(query).listenerCount
    }
  }
}

export { installFakeMatchMedia }
