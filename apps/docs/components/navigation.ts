interface NavigationLink {
  title: string
  href: string
}

interface NavigationSection {
  title: string
  links: NavigationLink[]
}

const REPOSITORY_URL = 'https://github.com/18Miguel/brickle'
const NPM_URL = 'https://www.npmjs.com/package/@brickle/react'

const NAVIGATION: NavigationSection[] = [
  {
    title: 'Getting started',
    links: [
      { title: 'Installation', href: '/docs/installation' },
      { title: 'Styling', href: '/docs/styling' }
    ]
  },
  {
    title: 'Components',
    links: [
      { title: 'Button', href: '/docs/components/button' },
      { title: 'Code Block', href: '/docs/components/code-block' },
      { title: 'Command Palette', href: '/docs/components/command-palette' },
      { title: 'Dialog', href: '/docs/components/dialog' },
      { title: 'Drawer', href: '/docs/components/drawer' },
      { title: 'Alert Drawer', href: '/docs/components/alert-drawer' },
      {
        title: 'Responsive Dialog',
        href: '/docs/components/responsive-dialog'
      }
    ]
  },
  {
    title: 'Decorations',
    links: [
      { title: 'Dot Pattern', href: '/docs/decorations/dot-pattern' },
      { title: 'Reeded Glass', href: '/docs/decorations/reeded-glass' }
    ]
  },
  {
    title: 'Utilities',
    links: [{ title: 'Slot', href: '/docs/utilities/slot' }]
  },
  {
    title: 'Hooks',
    links: [
      { title: 'useMediaQuery', href: '/docs/hooks/use-media-query' },
      { title: 'useReducedMotion', href: '/docs/hooks/use-reduced-motion' }
    ]
  },
  {
    title: 'Resources',
    links: [{ title: 'Changelog', href: '/docs/changelog' }]
  }
]

export {
  NAVIGATION,
  NPM_URL,
  REPOSITORY_URL,
  type NavigationLink,
  type NavigationSection
}
