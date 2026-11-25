type ApiReference = Record<string, EntryPointReference>

interface EntryPointReference {
  importPath: string
  components: ComponentReference[]
  hooks: HookReference[]
}

interface ComponentReference {
  name: string
  description: string
  nativeElement?: string | undefined
  props: PropReference[]
  styleHooks: StyleHookReference[]
}

interface PropReference {
  name: string
  type: string
  default?: string | undefined
  required: boolean
  description: string
}

interface StyleHookReference {
  attribute: string
  values: string
  native: boolean
}

interface HookReference {
  name: string
  description: string
  parameters: ParameterReference[]
  returns: ReturnReference
}

interface ParameterReference {
  name: string
  type: string
  default?: string | undefined
  required: boolean
  description: string
}

interface ReturnReference {
  type: string
  description: string
}

export type {
  ApiReference,
  EntryPointReference,
  ComponentReference,
  PropReference,
  StyleHookReference,
  HookReference,
  ParameterReference,
  ReturnReference
}
