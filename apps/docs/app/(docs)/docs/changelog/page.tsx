import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import Changelog from '@brickle/react/CHANGELOG.md'

export const metadata = { title: 'Changelog' }

const changelogSource = readFileSync(
  join(process.cwd(), 'node_modules', '@brickle', 'react', 'CHANGELOG.md'),
  'utf8'
)
const hasReleases = /^## /m.test(changelogSource)

function ChangelogPage() {
  return (
    <>
      <h1>Changelog</h1>
      <p>Every Brickle release, newest first.</p>
      {hasReleases ? (
        <Changelog components={{ h1: () => null }} />
      ) : (
        <p>No releases yet. The first one is still drying.</p>
      )}
    </>
  )
}

export default ChangelogPage
