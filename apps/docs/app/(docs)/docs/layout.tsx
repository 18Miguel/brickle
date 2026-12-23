import { Sidebar } from '@/components/sidebar'
import { SiteHeader } from '@/components/site-header'

function DocsLayout({ children }: LayoutProps<'/docs'>) {
  return (
    <>
      <SiteHeader />
      <div className="mx-auto flex w-full max-w-7xl gap-10 px-4 py-10">
        <aside className="sticky top-24 hidden h-[calc(100vh-8rem)] w-56 shrink-0 overflow-y-auto lg:block">
          <Sidebar />
        </aside>
        <article className="relative min-w-0 flex-1 xl:has-[>[data-toc]]:pe-62">
          {children}
        </article>
      </div>
    </>
  )
}

export default DocsLayout
