#!/usr/bin/env node

import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

import { extractApiReference } from '../lib/extract-api-reference.ts'

const [packageRoot, outputFile] = process.argv.slice(2)

if (!packageRoot || !outputFile) {
  console.error('Usage: generate-api-reference <package-root> <output-file>')
  process.exit(1)
}

const output = resolve(outputFile)
const reference = extractApiReference(resolve(packageRoot))

mkdirSync(dirname(output), { recursive: true })
writeFileSync(output, `${JSON.stringify(reference, null, 2)}\n`)

console.log(`API reference written for: ${Object.keys(reference).join(', ')}`)
