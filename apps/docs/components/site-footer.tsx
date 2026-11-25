import Link from 'next/link'

import { NPM_URL, REPOSITORY_URL } from './navigation'

function SiteFooter() {
  return (
    <footer className="mt-auto">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-sm sm:flex-row sm:items-center sm:justify-between">
        <p className="opacity-70">
          Laid brick by brick. Released under the{' '}
          <a href={`${REPOSITORY_URL}/blob/main/LICENSE`} className="underline">
            MIT License
          </a>
          .
        </p>
        <ul className="flex gap-4">
          <li>
            <Link href="/docs/installation" className="hover:underline">
              Docs
            </Link>
          </li>
          <li>
            <Link href="/docs/changelog" className="hover:underline">
              Changelog
            </Link>
          </li>
          <li>
            <a href={REPOSITORY_URL} className="hover:underline">
              GitHub
            </a>
          </li>
          <li>
            <a href={NPM_URL} className="hover:underline">
              npm
            </a>
          </li>
        </ul>
      </div>
    </footer>
  )
}

export { SiteFooter }
