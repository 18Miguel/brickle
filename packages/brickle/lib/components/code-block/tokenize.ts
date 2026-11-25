type TokenKind =
  | 'attribute'
  | 'comment'
  | 'function'
  | 'keyword'
  | 'literal'
  | 'number'
  | 'property'
  | 'string'
  | 'tag'
  | 'variable'

interface Token {
  kind: TokenKind | undefined
  text: string
}

type Grammar = 'bash' | 'css' | 'html' | 'javascript' | 'json' | 'jsx'

type Rule = [TokenKind, string]

const GRAMMAR_BY_LANGUAGE: Record<string, Grammar> = {
  bash: 'bash',
  cjs: 'javascript',
  console: 'bash',
  css: 'css',
  html: 'html',
  javascript: 'javascript',
  js: 'javascript',
  json: 'json',
  jsonc: 'json',
  jsx: 'jsx',
  mjs: 'javascript',
  sh: 'bash',
  shell: 'bash',
  ts: 'javascript',
  tsx: 'jsx',
  typescript: 'javascript',
  xml: 'html',
  zsh: 'bash'
}

const END_OF_INPUT = '(?![\\s\\S])'
const BLOCK_COMMENT = `\\/\\*[\\s\\S]*?(?:\\*\\/|${END_OF_INPUT})`
const DOUBLE_QUOTED = `"(?:[^"\\\\\\n]|\\\\.)*"?`
const SINGLE_QUOTED = `'(?:[^'\\\\\\n]|\\\\.)*'?`

const JAVASCRIPT_COMMENT: Rule = ['comment', `\\/\\/[^\\n]*|${BLOCK_COMMENT}`]
const JAVASCRIPT_STRING: Rule = [
  'string',
  `${DOUBLE_QUOTED}|${SINGLE_QUOTED}|\`(?:[^\`\\\\]|\\\\[\\s\\S])*\`?`
]
const JAVASCRIPT_REST: Rule[] = [
  [
    'number',
    '\\b0[xXbBoO][\\da-fA-F_]+n?\\b|\\b\\d[\\d_]*(?:\\.\\d+)?(?:[eE][+-]?\\d+)?n?\\b'
  ],
  ['literal', '\\b(?:true|false|null|undefined|NaN|Infinity)\\b'],
  [
    'keyword',
    '\\b(?:abstract|as|async|await|break|case|catch|class|const|continue|debugger|declare|default|delete|do|else|enum|export|extends|finally|for|from|function|if|implements|import|in|instanceof|interface|keyof|let|new|of|private|protected|public|readonly|return|satisfies|static|super|switch|this|throw|try|type|typeof|var|void|while|with|yield)\\b'
  ],
  ['function', '(?<![\\w$])[A-Za-z_$][\\w$]*(?=\\s*\\()']
]

const RULES: Record<Grammar, Rule[]> = {
  javascript: [JAVASCRIPT_COMMENT, JAVASCRIPT_STRING, ...JAVASCRIPT_REST],
  jsx: [
    JAVASCRIPT_COMMENT,
    JAVASCRIPT_STRING,
    ['tag', '(?<=<\\/?)[A-Za-z][\\w.]*'],
    ['attribute', '(?<=\\s)[A-Za-z][\\w-]*(?==[{"\'])'],
    ...JAVASCRIPT_REST
  ],
  json: [
    ['comment', `\\/\\/[^\\n]*|${BLOCK_COMMENT}`],
    ['property', `${DOUBLE_QUOTED}(?=\\s*:)`],
    ['string', DOUBLE_QUOTED],
    ['number', '-?\\b\\d+(?:\\.\\d+)?(?:[eE][+-]?\\d+)?\\b'],
    ['literal', '\\b(?:true|false|null)\\b']
  ],
  bash: [
    ['comment', '(?<![^\\s;|&(])#[^\\n]*'],
    ['string', `"(?:[^"\\\\]|\\\\[\\s\\S])*"?|'[^']*'?`],
    ['variable', '\\$\\{[^}\\n]*\\}?|\\$[A-Za-z_]\\w*|\\$[0-9@#?*$!-]'],
    [
      'keyword',
      '\\b(?:if|then|else|elif|fi|for|in|do|done|while|until|case|esac|function|return|export|local|readonly|unset|exit)\\b'
    ],
    [
      'function',
      '(?<=^[ \\t]*|[|;&(][ \\t]*)[A-Za-z_.\\/~][\\w.\\/~+-]*(?![\\w=])'
    ]
  ],
  css: [
    ['comment', BLOCK_COMMENT],
    ['string', `${DOUBLE_QUOTED}|${SINGLE_QUOTED}`],
    ['keyword', '@[\\w-]+|!important\\b'],
    ['variable', '--[\\w-]+'],
    ['attribute', '\\[[^\\]\\n]*\\]'],
    ['property', '(?<=[{;]\\s*|^\\s*)[a-z-]+(?=\\s*:(?!:))'],
    ['function', '[\\w-]+(?=\\()'],
    ['number', '-?(?:\\b\\d+(?:\\.\\d+)?|\\.\\d+)(?:%|[a-zA-Z]+)?'],
    ['literal', '#[\\da-fA-F]{3,8}\\b']
  ],
  html: [
    ['comment', `<!--[\\s\\S]*?(?:-->|${END_OF_INPUT})`],
    ['tag', '(?<=<\\/?)[A-Za-z][\\w-]*'],
    ['attribute', '(?<=\\s)[A-Za-z_:@][\\w:.-]*(?=\\s*=)'],
    ['string', '(?<==\\s*)(?:"[^"]*"?|\'[^\']*\'?)']
  ]
}

const compiledGrammars = new Map<
  Grammar,
  { expression: RegExp; kinds: TokenKind[] }
>()

function compile(grammar: Grammar) {
  const cached = compiledGrammars.get(grammar)
  if (cached) return cached

  const rules = RULES[grammar]
  const compiled = {
    expression: new RegExp(
      rules.map(([, pattern]) => `(${pattern})`).join('|'),
      'gm'
    ),
    kinds: rules.map(([kind]) => kind)
  }
  compiledGrammars.set(grammar, compiled)
  return compiled
}

function tokenizeText(text: string, grammar: Grammar | undefined): Token[] {
  if (!grammar || !text) return [{ kind: undefined, text }]

  const { expression, kinds } = compile(grammar)
  const tokens: Token[] = []
  let lastIndex = 0
  expression.lastIndex = 0

  for (
    let match = expression.exec(text);
    match;
    match = expression.exec(text)
  ) {
    if (!match[0]) {
      expression.lastIndex++
      continue
    }
    if (match.index > lastIndex)
      tokens.push({ kind: undefined, text: text.slice(lastIndex, match.index) })

    const group = match.findIndex(
      (value, index) => index > 0 && value !== undefined
    )
    tokens.push({ kind: kinds[group - 1], text: match[0] })
    lastIndex = match.index + match[0].length
  }

  if (lastIndex < text.length)
    tokens.push({ kind: undefined, text: text.slice(lastIndex) })

  return tokens
}

function splitIntoLines(tokens: Token[]): Token[][] {
  const lines: Token[][] = [[]]

  for (const { kind, text } of tokens)
    text.split('\n').forEach((part, index) => {
      if (index > 0) lines.push([])
      if (part) lines.at(-1)?.push({ kind, text: part })
    })

  return lines
}

function tokenize(code: string, language: string | undefined): Token[][] {
  const grammar = language
    ? GRAMMAR_BY_LANGUAGE[language.toLowerCase()]
    : undefined
  return splitIntoLines(tokenizeText(code, grammar))
}

function normalizeCode(code: string) {
  return code.replace(/\r\n?/g, '\n').replace(/\n$/, '')
}

export { normalizeCode, tokenize, type Token, type TokenKind }
