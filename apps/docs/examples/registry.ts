import type { ComponentType } from 'react'

import AlertDrawerBasic from './components/alert-drawer'
import ButtonBasic from './components/button'
import CodeBlockBasic from './components/code-block'
import CommandPaletteBasic from './components/command-palette'
import DialogBasic from './components/dialog'
import DrawerBasic from './components/drawer'
import ResponsiveDialogBasic from './components/responsive-dialog'
import DotPatternBasic from './decorations/dot-pattern'
import ReededGlassBasic from './decorations/reeded-glass'
import UseMediaQueryBasic from './hooks/use-media-query'
import UseReducedMotionBasic from './hooks/use-reduced-motion'
import SlotBasic from './utilities/slot'

const EXAMPLES = {
  'components/alert-drawer': AlertDrawerBasic,
  'components/button': ButtonBasic,
  'components/code-block': CodeBlockBasic,
  'components/command-palette': CommandPaletteBasic,
  'components/dialog': DialogBasic,
  'components/drawer': DrawerBasic,
  'components/responsive-dialog': ResponsiveDialogBasic,
  'decorations/dot-pattern': DotPatternBasic,
  'decorations/reeded-glass': ReededGlassBasic,
  'hooks/use-media-query': UseMediaQueryBasic,
  'hooks/use-reduced-motion': UseReducedMotionBasic,
  'utilities/slot': SlotBasic
} satisfies Record<string, ComponentType>

type ExampleName = keyof typeof EXAMPLES

function isExampleName(name: string): name is ExampleName {
  return Object.hasOwn(EXAMPLES, name)
}

export { EXAMPLES, type ExampleName, isExampleName }
