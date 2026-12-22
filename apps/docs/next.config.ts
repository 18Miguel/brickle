import { fileURLToPath } from 'node:url'

import createMDX from '@next/mdx'
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  allowedDevOrigins: ['192.168.*.*'],
  experimental: {
    agentUpgrade: 'security'
  },
  redirects: async () => [
    {
      source: '/docs',
      destination: '/docs/installation',
      permanent: false
    }
  ],
  pageExtensions: ['ts', 'tsx', 'md', 'mdx'],
  reactCompiler: true,
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css'
      }
    }
  }
}

const withMDX = createMDX({
  extension: /\.(md|mdx)$/,
  options: {
    rehypePlugins: [
      fileURLToPath(
        new URL('./mdx/rehype-table-of-contents.ts', import.meta.url)
      )
    ]
  }
})

export default withMDX(nextConfig)
