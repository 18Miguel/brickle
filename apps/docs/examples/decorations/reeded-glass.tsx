import { ReededGlass } from '@brickle/react/reeded-glass'
import Image from 'next/image'

import pot from '@/assets/pot.webp'

function Pot() {
  return (
    <Image
      src={pot}
      alt="A succulent in a dark concrete pot"
      fill
      sizes="20rem"
      placeholder="blur"
      className="object-cover"
    />
  )
}

function Demo() {
  return (
    <div className="relative h-56 w-80 overflow-hidden rounded-2xl">
      <Pot />
      <ReededGlass
        ribWidth={12}
        refraction={10}
        shift={0}
        className="absolute inset-0 [clip-path:inset(0_0_0_30%)]"
      >
        <Pot />
        <div className="absolute inset-0 bg-linear-to-t from-slate-950/40 via-slate-700/15 via-35% to-slate-500/15" />
      </ReededGlass>
    </div>
  )
}

export default Demo
