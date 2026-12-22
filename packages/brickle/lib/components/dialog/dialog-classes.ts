const DIALOG_CLASSES = [
  'brickle:fixed brickle:border-0 brickle:p-0',
  'brickle:overscroll-contain brickle:[:root:has(&:modal)]:overflow-hidden',
  'brickle:backdrop:bg-transparent brickle:open:backdrop:bg-[light-dark(rgb(0_0_0/0.5),rgb(255_255_255/0.5))] brickle:starting:open:backdrop:bg-transparent',
  'brickle:backdrop:transition-[background-color,display,overlay] brickle:backdrop:transition-discrete brickle:backdrop:duration-300',
  'brickle:motion-reduce:backdrop:transition-none'
] as const

export { DIALOG_CLASSES }
