'use client'

import {
  applyColorScheme,
  COLOR_SCHEME_ICONS,
  COLOR_SCHEME_LABELS,
  COLOR_SCHEMES
} from './color-scheme'
import { SearchAction } from './search-item'

function ColorSchemeSearchItems() {
  return COLOR_SCHEMES.map((colorScheme) => (
    <SearchAction
      key={colorScheme}
      title={`${COLOR_SCHEME_LABELS[colorScheme]} color scheme`}
      icon={COLOR_SCHEME_ICONS[colorScheme]}
      keywords={['theme', 'mode', 'colour']}
      onClick={(event) =>
        void applyColorScheme(colorScheme, event.currentTarget)
      }
    />
  ))
}

export { ColorSchemeSearchItems }
