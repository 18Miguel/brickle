import { Slot } from 'brickle/slot'

import { BaseButton } from '../components/button'

function Demo() {
  return (
    <Slot className="rounded-full">
      <BaseButton>I got the Slot&apos;s rounded-full</BaseButton>
    </Slot>
  )
}

export default Demo
