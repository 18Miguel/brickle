import { notFound } from 'next/navigation'

import { EXAMPLES, isExampleName } from '@/examples/registry'

export const instant = false

function generateStaticParams() {
  return Object.keys(EXAMPLES).map((name) => ({ name: name.split('/') }))
}

async function ExamplePage({ params }: PageProps<'/examples/[...name]'>) {
  const name = (await params).name.join('/')
  if (!isExampleName(name)) notFound()

  const ExampleComponent = EXAMPLES[name]
  return <ExampleComponent />
}

export { generateStaticParams }
export default ExamplePage
