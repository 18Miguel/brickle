'use client'

import { CommandPalette } from '@brickle/react/command-palette'
import {
  type ChangeEvent,
  createContext,
  type ReactNode,
  use,
  useState
} from 'react'

const SearchingContext = createContext(false)

interface SearchPaletteProps {
  className?: string
  children: ReactNode
}

function SearchPalette({ className, children }: SearchPaletteProps) {
  const [isSearching, setIsSearching] = useState(false)

  const handleChange = ({ target }: ChangeEvent<HTMLElement>) => {
    if (target instanceof HTMLInputElement)
      setIsSearching(target.value.trim() !== '')
  }

  return (
    <SearchingContext value={isSearching}>
      <CommandPalette className={className} onChange={handleChange}>
        {children}
      </CommandPalette>
    </SearchingContext>
  )
}

function WhileSearching({ children }: { children: ReactNode }) {
  return use(SearchingContext) ? children : null
}

export { SearchPalette, WhileSearching }
