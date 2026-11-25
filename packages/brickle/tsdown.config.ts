import { globSync, readFileSync } from 'node:fs'

import react from '@vitejs/plugin-react'
import { defineConfig, type RolldownChunk } from 'tsdown'

// @ts-ignore
import { tailwindPerComponent } from './tools/tailwind-per-component.plugin.ts'

const USE_CLIENT = /^\s*['"]use client['"]/

function isClientModule(file: string) {
  return USE_CLIENT.test(readFileSync(file, 'utf8'))
}

function serverComponentFiles() {
  return globSync('lib/**/*.{ts,tsx}')
    .filter((file) => !isClientModule(file))
    .map((file) => file.replaceAll('\\', '/').replace(/[.]/g, '\\.'))
    .map((file) => new RegExp(`${file}$`))
}

function assertClientDirectives(chunks: RolldownChunk[]) {
  for (const chunk of chunks) {
    if (chunk.type !== 'chunk') continue
    const libModules = chunk.moduleIds.filter(
      (id) => /[\\/]lib[\\/].+\.tsx?$/.test(id) && !id.endsWith('.d.ts')
    )
    if (libModules.length === 0) continue
    const clientModules = libModules.filter(isClientModule)
    const isClientChunk = USE_CLIENT.test(chunk.code)
    const isMixed =
      clientModules.length > 0 && clientModules.length < libModules.length
    if (isMixed || isClientChunk !== clientModules.length > 0) {
      throw new Error(
        `${chunk.fileName} does not match the "use client" directive of its modules: ${libModules.join(', ')}`
      )
    }
  }
}

export default defineConfig((config) => ({
  entry: ['lib/**/*.{ts,tsx}', '!lib/**/*.test.*'],
  format: 'esm',
  platform: 'neutral',
  dts: true,
  suppressWarnings: /module level directive "use client"/,
  hooks: {
    'build:done': ({ chunks }) => assertClientDirectives(chunks)
  },
  minify: config.env?.['NODE_ENV'] !== 'development',
  exports: {
    customExports(exports) {
      return {
        ...Object.fromEntries(
          Object.entries(exports)
            .filter(([, value]) => String(value).includes('index.js'))
            .map(([key, value]) => [
              key.replace(/^\.\/(components|hooks)\//, './'),
              {
                source: String(value)
                  .replace(/^\.\/dist\//, './lib/')
                  .replace(/\.js$/, '.ts'),
                default: value
              }
            ])
        ),
        './code-block/themes/*': './themes/code-block/*',
        './CHANGELOG.md': './CHANGELOG.md'
      }
    }
  },
  plugins: [
    react({
      compiler: true,
      // Only needed when `dts: true`: prevent the plugin from
      // transforming the generated .d.ts files
      exclude: [/node_modules/, /\.d\.ts$/, ...serverComponentFiles()]
    }),
    tailwindPerComponent({ stylesheet: 'styles/tailwind.css' })
  ],
  deps: {
    neverBundle: [/^react($|\/)/, /^react-dom($|\/)/]
  }
}))
