import { readFile } from 'node:fs/promises'
import { basename, dirname, extname, resolve, sep } from 'node:path'

import { compile, optimize } from '@tailwindcss/node'
import { Scanner } from '@tailwindcss/oxide'
import type { TsdownPlugin } from 'tsdown'

function normalizePath(file: string): string {
  return resolve(file).split(sep).join('/')
}

function getEntryFiles(entry: unknown): string[] {
  if (!entry || typeof entry !== 'object') return []

  return Object.values(entry).filter(
    (file): file is string => typeof file === 'string'
  )
}

function getExtension(file: string): string | undefined {
  const extension = extname(file).slice(1)

  if (extension === 'ts' || extension === 'tsx') return extension

  return undefined
}

function getCssFileName(chunkFileName: string): string {
  const extension = extname(chunkFileName)
  const name = basename(chunkFileName, extension)

  return `${dirname(chunkFileName)}/${name}.css`
}

function hasMeaningfulCss(css: string): boolean {
  const meaningfulCss = css
    // Remove comments, including Tailwind's version banner.
    .replace(/\/\*[\s\S]*?\*\//g, '')
    // Remove layer ordering declarations and empty layer statements.
    .replace(/@layer\s+[^;{}]+;\s*/g, '')
    // Remove empty layer blocks.
    .replace(/@layer\s+[^{}]+\{\s*\}/g, '')
    .trim()

  return meaningfulCss.length > 0
}

function injectCssImport(
  code: string,
  cssFileName: string,
  minify = false
): string {
  // Directives Regex: "use strict", "use client", and others
  const DirectivePattern = /^(?:\s*)(["'])(?:\\.|(?!\1)[^\\])*?\1\s*;?/

  const importStatement = `import "./${cssFileName}";`
  const shebangEnd = code.startsWith('#!') ? code.indexOf('\n') + 1 : 0
  const prefix = code.slice(0, shebangEnd)
  const body = code.slice(shebangEnd)

  let offset = 0

  while (offset < body.length) {
    const remaining = body.slice(offset)
    const match = DirectivePattern.exec(remaining)

    if (!match) break

    offset += match[0].length
  }

  const before = body.slice(0, offset)
  const after = body.slice(offset)

  if (minify) return `${prefix}${before}${importStatement}${after}`

  const separator = before && !before.endsWith('\n') ? '\n\n' : ''

  return `${prefix}${before}${separator}${importStatement}\n${after}`
}

interface TailwindPerComponentOptions {
  /**
   * Path to the global Tailwind CSS entrypoint.
   */
  stylesheet: string
  /**
   * Override tsdown's minify setting for generated CSS.
   * Defaults to tsdown's minify configuration.
   */
  minify?: boolean
}

function tailwindPerComponent(
  options: TailwindPerComponentOptions
): TsdownPlugin {
  const cssPath = resolve(options.stylesheet)

  let cssInput = ''
  let entryFiles = new Set<string>()
  let minify = options.minify || false

  return {
    name: 'tailwind-per-component',

    tsdownConfigResolved(config) {
      entryFiles = new Set(getEntryFiles(config.entry).map(normalizePath))
      minify =
        options.minify != undefined ? options.minify : Boolean(config.minify)
    },

    async buildStart() {
      this.addWatchFile(cssPath)

      cssInput = await readFile(cssPath, 'utf8')
    },

    async generateBundle(_outputOptions, bundle) {
      const emittedCss = new Set<string>()

      for (const output of Object.values(bundle)) {
        if (output.type !== 'chunk' || !output.isEntry) continue

        const facadeModuleId = output.facadeModuleId?.split('?').at(0)

        if (!facadeModuleId) continue

        const entryPath = normalizePath(facadeModuleId)

        if (!entryFiles.has(entryPath)) continue

        const extension = getExtension(entryPath)

        if (!extension) continue

        const compiler = await compile(cssInput, {
          base: dirname(cssPath),
          onDependency: (dependency) => this.addWatchFile(dependency)
        })

        const scanner = new Scanner({ sources: compiler.sources })

        const candidates = scanner.scanFiles([{ file: entryPath, extension }])

        if (candidates.length === 0) continue

        const rawCss = compiler.build(candidates)
        const { code: css } = optimize(rawCss, { minify })
        if (!hasMeaningfulCss(css)) continue

        const cssFileName = getCssFileName(output.fileName)

        // Avoid emitting the same stylesheet more than once.
        if (emittedCss.has(cssFileName)) continue

        emittedCss.add(cssFileName)

        this.emitFile({ type: 'asset', fileName: cssFileName, source: css })

        output.code = injectCssImport(
          output.code,
          basename(cssFileName),
          minify
        )
      }
    }
  }
}

export { type TailwindPerComponentOptions, tailwindPerComponent }
