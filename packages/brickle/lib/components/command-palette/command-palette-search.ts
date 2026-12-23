type Matcher = (text: string) => boolean

function normalize(text: string) {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
}

function createMatcher(query: string): Matcher {
  const words = normalize(query).trim().split(/\s+/)
  return (text) => {
    const normalizedText = normalize(text)
    return words.every((word) => normalizedText.includes(word))
  }
}

export { createMatcher }
