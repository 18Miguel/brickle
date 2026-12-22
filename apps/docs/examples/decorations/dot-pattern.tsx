import { DotPattern } from '@brickle/react/dot-pattern'

function Demo() {
  return (
    <div className="relative h-56 w-full max-w-md overflow-hidden rounded-2xl bg-zinc-950">
      <DotPattern
        glow
        dotRadius={3}
        className="mask-radial-from-20% mask-radial-to-75% text-orange-400"
      />
    </div>
  )
}

export default Demo
