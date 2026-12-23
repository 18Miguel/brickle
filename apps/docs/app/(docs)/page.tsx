import Link from 'next/link'

import { BrickWall } from '@/components/brick-wall'
import { REPOSITORY_URL } from '@/components/navigation'
import { SiteHeader } from '@/components/site-header'

const FEATURES = [
  {
    title: 'No paint included',
    description:
      'Components ship only the CSS they need to work. Colours, spacing and type are yours.'
  },
  {
    title: 'Built on the platform',
    description:
      'Native <dialog>, Invoker Commands and closedby do the heavy lifting, so there is less JavaScript to ship.'
  },
  {
    title: 'Snaps onto anything',
    description:
      'asChild hands a component’s behaviour to your own element. Links, router links, whatever you build with.'
  }
]

function HomePage() {
  return (
    <>
      <SiteHeader variant="chip" />
      <main className="flex flex-1 flex-col">
        <div className="relative isolate grid min-h-[min(100svh,47.5rem)] w-full lg:min-h-[min(100dvh,59.5rem)]">
          <section className="z-10 mx-auto flex max-w-xl flex-col items-center justify-center gap-6 px-4 pt-28 pb-16 text-center lg:max-w-3xl">
            <h1 className="text-5xl font-bold tracking-tighter text-balance sm:text-7xl">
              Brick by brick. You bring the paint.
            </h1>
            <p className="text-xl text-pretty text-shadow-base-100 text-shadow-lg">
              Accessible behaviour on top of the web platform. Every pixel stays
              yours.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                href="/docs/installation"
                className="rounded-full bg-base-content px-6 py-3 font-semibold text-base-100"
              >
                Start building
              </Link>
              <a
                href={REPOSITORY_URL}
                className="rounded-full px-6 py-3 font-semibold hover:bg-base-200"
              >
                GitHub →
              </a>
            </div>
          </section>

          <BrickWall className="absolute inset-0 -z-10" />
          <div className="absolute inset-0 -z-10 bg-linear-to-b from-base-100/10 via-base-100/45 via-60% to-base-100" />
        </div>

        <section className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-16 sm:grid-cols-3 lg:py-24">
          {FEATURES.map((feature, index) => (
            <div key={feature.title} className="flex flex-col gap-2">
              <span className="font-mono text-xs text-primary">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h2 className="font-semibold">{feature.title}</h2>
              <p className="text-sm opacity-75">{feature.description}</p>
            </div>
          ))}
        </section>
      </main>
    </>
  )
}

export default HomePage
