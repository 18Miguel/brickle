import { cn } from 'cn'

import { NAVIGATION } from './navigation'
import { NavigationLink } from './navigation-link'

function Sidebar({ className }: { className?: string }) {
  return (
    <nav
      aria-label="Documentation"
      className={cn('space-y-6 text-sm', className)}
    >
      {NAVIGATION.map((section) => (
        <div key={section.title}>
          <h2 className="mb-2 px-3 text-xs font-semibold tracking-wide uppercase opacity-60">
            {section.title}
          </h2>
          <ul className="space-y-0.5">
            {section.links.map((link) => (
              <li key={link.href}>
                <NavigationLink
                  href={link.href}
                  className="block rounded-lg px-3 py-1.5 hover:bg-base-200"
                >
                  {link.title}
                </NavigationLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  )
}

export { Sidebar }
