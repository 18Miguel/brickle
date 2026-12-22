import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import type { FunctionDeclaration, LiteralTypeNode, Node } from 'typescript/ast'
import {
  isExpressionWithTypeArguments,
  isFunctionDeclaration,
  isIdentifier,
  isInterfaceDeclaration,
  isIntersectionTypeNode,
  isLiteralTypeNode,
  isObjectBindingPattern,
  isPropertySignatureDeclaration,
  isStringLiteral,
  isTypeAliasDeclaration,
  isTypeLiteralNode,
  isTypeParameterDeclaration,
  isTypeReferenceNode
} from 'typescript/ast/is'
import {
  API,
  type Checker,
  type Project,
  type Symbol as TypeScriptSymbol,
  SymbolFlags,
  type Type
} from 'typescript/sync'

import type {
  ApiReference,
  ComponentReference,
  HookReference,
  ParameterReference,
  PropReference,
  StyleHookReference
} from './api-reference.ts'

interface ExtractionContext {
  checker: Checker
  project: Project
  printer: API['printer']
  packageRoot: string
}

interface CollectedProps {
  props: Map<string, Omit<PropReference, 'default'> & { default?: string }>
  nativeElement: string | undefined
}

export function extractApiReference(packageRoot: string): ApiReference {
  const packageJson = readPackageJson(join(packageRoot, 'package.json'))

  const api = new API({ cwd: packageRoot })

  try {
    const snapshot = api.createSnapshot({
      openProjects: [join(packageRoot, 'tsconfig.json')]
    })
    const [project] = snapshot.getProjects()
    if (!project)
      throw new Error(`No TypeScript project found in ${packageRoot}`)

    const context: ExtractionContext = {
      checker: project.checker,
      project,
      printer: api.printer,
      packageRoot: `${normalizePath(packageRoot)}/`
    }

    const reference: ApiReference = {}

    for (const [exportPath, sourceFile] of Object.entries(
      packageJson.sourceExports
    )) {
      const entryName = exportPath.replace(/^\.\//, '')
      const entryFile = join(packageRoot, sourceFile)

      reference[entryName] = {
        importPath: `${packageJson.name}/${entryName}`,
        ...extractEntryPoint(context, entryFile)
      }
    }

    return reference
  } finally {
    api.close()
  }
}

function extractEntryPoint(
  context: ExtractionContext,
  entryFile: string
): { components: ComponentReference[]; hooks: HookReference[] } {
  const { checker, project } = context
  const sourceFile = project.program.getSourceFile(entryFile)
  if (!sourceFile) throw new Error(`Entry point not found: ${entryFile}`)

  const moduleSymbol = checker.getSymbolAtLocation(sourceFile)
  const components: ComponentReference[] = []
  const hooks: HookReference[] = []
  if (!moduleSymbol) return { components, hooks }

  for (const exportedSymbol of checker.getExportsOfModule(moduleSymbol)) {
    const target = resolveAlias(checker, exportedSymbol)
    if ((target.flags & SymbolFlags.Function) === 0) continue

    const declaration = target.valueDeclaration?.resolve(project)
    if (!declaration || !isFunctionDeclaration(declaration)) continue

    const name = exportedSymbol.name
    if (/^use[A-Z]/.test(name))
      hooks.push(extractHook(context, name, target, declaration))
    else if (/^[A-Z]/.test(name))
      components.push(extractComponent(context, name, target, declaration))
  }

  return { components, hooks }
}

function extractHook(
  context: ExtractionContext,
  publicName: string,
  symbol: TypeScriptSymbol,
  declaration: FunctionDeclaration
): HookReference {
  const { checker } = context
  const tags = symbol.getJsDocTags(checker)
  const parameterDescriptions = new Map(
    tags
      .filter((tag) => tag.name === 'param' && tag.text)
      .map((tag) => {
        const [name = '', ...words] = (tag.text ?? '').trim().split(/\s+/)
        return [name, readDescription(words.join(' '))]
      })
  )

  const parameters = declaration.parameters.flatMap(
    (parameter): ParameterReference[] => {
      const parameterSymbol = checker.getSymbolAtLocation(parameter.name)
      if (!parameterSymbol) return []

      const parameterType = checker.getTypeOfSymbol(parameterSymbol)
      return [
        {
          name: parameterSymbol.name,
          type: parameterType ? formatType(checker, parameterType) : 'unknown',
          default: parameter.initializer
            ? context.printer.printNode(parameter.initializer)
            : undefined,
          required: !parameter.questionToken && !parameter.initializer,
          description: parameterDescriptions.get(parameterSymbol.name) ?? ''
        }
      ]
    }
  )

  const signature = checker.getSignatureFromDeclaration(declaration)
  const returnType = signature && checker.getReturnTypeOfSignature(signature)
  const returnsTag = tags.find(
    (tag) => tag.name === 'returns' || tag.name === 'return'
  )

  return {
    name: publicName,
    description: readDescription(symbol.getDocumentationComment(checker)),
    parameters,
    returns: {
      type: returnType ? checker.typeToString(returnType) : 'unknown',
      description: readDescription(returnsTag?.text ?? '')
    }
  }
}

function extractComponent(
  context: ExtractionContext,
  publicName: string,
  symbol: TypeScriptSymbol,
  declaration: FunctionDeclaration
): ComponentReference {
  const { checker } = context
  const [propsParameter] = declaration.parameters

  const collected: CollectedProps = {
    props: new Map(),
    nativeElement: undefined
  }
  if (propsParameter?.type)
    collectProps(context, propsParameter.type, collected, new Set())

  const destructuredDefaults = propsParameter
    ? readDestructuredDefaults(context, propsParameter.name)
    : new Map<string, string>()

  const props = [...collected.props.values()].map((prop) => ({
    ...prop,
    default: prop.default ?? destructuredDefaults.get(prop.name)
  }))

  return {
    name: publicName,
    description: readDescription(symbol.getDocumentationComment(checker)),
    nativeElement: collected.nativeElement,
    props,
    styleHooks: symbol
      .getJsDocTags(checker)
      .filter((tag) => tag.name === 'styleHook')
      .map((tag) => parseStyleHook(tag.text ?? ''))
  }
}

function collectProps(
  context: ExtractionContext,
  typeNode: Node,
  collected: CollectedProps,
  visited: Set<Node>
): void {
  if (visited.has(typeNode)) return
  visited.add(typeNode)

  if (isIntersectionTypeNode(typeNode)) {
    for (const member of typeNode.types)
      collectProps(context, member, collected, visited)
    return
  }

  if (isTypeLiteralNode(typeNode)) {
    collectMembers(context, typeNode.members, collected)
    return
  }

  const isReference =
    isTypeReferenceNode(typeNode) || isExpressionWithTypeArguments(typeNode)
  if (!isReference) return

  const nameNode = isTypeReferenceNode(typeNode)
    ? typeNode.typeName
    : typeNode.expression
  const typeArguments = typeNode.typeArguments ?? []
  const referencedSymbol = context.checker.getSymbolAtLocation(nameNode)
  if (!referencedSymbol) return

  const target = resolveAlias(context.checker, referencedSymbol)
  collected.nativeElement ??= readNativeElement(context, target, typeArguments)

  const declarationHandle = target.declarations[0]
  const isOwnSource =
    declarationHandle !== undefined &&
    declarationHandle.path.startsWith(context.packageRoot) &&
    !declarationHandle.path.includes('/node_modules/')

  if (!isOwnSource) {
    const [wrappedType] = typeArguments
    if (wrappedType) collectProps(context, wrappedType, collected, visited)
    return
  }

  const declaration = declarationHandle.resolve(context.project)
  if (!declaration) return

  if (isTypeAliasDeclaration(declaration)) {
    collectProps(context, declaration.type, collected, visited)
    for (const typeArgument of typeArguments)
      collectProps(context, typeArgument, collected, visited)
    return
  }

  if (isInterfaceDeclaration(declaration)) {
    for (const clause of declaration.heritageClauses ?? [])
      for (const heritageType of clause.types)
        collectProps(context, heritageType, collected, visited)
    collectMembers(context, declaration.members, collected)
  }
}

function collectMembers(
  context: ExtractionContext,
  members: readonly Node[],
  collected: CollectedProps
): void {
  const { checker } = context

  for (const member of members) {
    if (!isPropertySignatureDeclaration(member)) continue

    const symbol = checker.getSymbolAtLocation(member.name)
    if (!symbol) continue

    const description = readDescription(symbol.getDocumentationComment(checker))
    const tags = symbol.getJsDocTags(checker)
    if (!description || tags.some((tag) => tag.name === 'internal')) continue

    const propType = checker.getTypeOfSymbol(symbol)
    const defaultTag = tags.find((tag) => tag.name === 'default')

    collected.props.set(symbol.name, {
      name: symbol.name,
      type: propType ? formatType(checker, propType) : 'unknown',
      required: member.postfixToken === undefined,
      description,
      ...(defaultTag?.text ? { default: defaultTag.text.trim() } : {})
    })
  }
}

function readDestructuredDefaults(
  context: ExtractionContext,
  bindingName: Node
): Map<string, string> {
  const defaults = new Map<string, string>()
  if (!isObjectBindingPattern(bindingName)) return defaults

  for (const element of bindingName.elements) {
    if (!element.initializer) continue
    const keyNode = element.propertyName ?? element.name
    const key = keyNode && readPropertyName(keyNode)
    if (!key) continue

    const value = isStringLiteral(element.initializer)
      ? JSON.stringify(element.initializer.text)
      : context.printer.printNode(element.initializer)
    defaults.set(key, value)
  }

  return defaults
}

function readNativeElement(
  context: ExtractionContext,
  target: TypeScriptSymbol,
  typeArguments: readonly Node[]
): string | undefined {
  const { checker, project } = context
  const declaration = target.declarations[0]?.resolve(project)
  const typeParameters =
    declaration &&
    (isTypeAliasDeclaration(declaration) || isInterfaceDeclaration(declaration))
      ? (declaration.typeParameters ?? [])
      : []

  for (const [index, typeArgument] of typeArguments.entries()) {
    const constraintNode = typeParameters[index]?.constraint
    const elementNode = resolveStringLiteral(context, typeArgument)
    if (
      !constraintNode ||
      !elementNode ||
      !isStringLiteral(elementNode.literal)
    )
      continue

    const constraint = checker.getTypeFromTypeNode(constraintNode)
    const element = checker.getTypeFromTypeNode(elementNode)
    const acceptsOnlyNames =
      constraint !== undefined &&
      element !== undefined &&
      checker.isTypeAssignableTo(element, constraint) &&
      !checker.isTypeAssignableTo(checker.getStringType(), constraint)
    if (acceptsOnlyNames) return elementNode.literal.text
  }

  return undefined
}

function resolveStringLiteral(
  context: ExtractionContext,
  typeNode: Node
): LiteralTypeNode | undefined {
  if (isLiteralTypeNode(typeNode) && isStringLiteral(typeNode.literal))
    return typeNode

  if (!isTypeReferenceNode(typeNode)) return undefined

  const symbol = context.checker.getSymbolAtLocation(typeNode.typeName)
  const declaration = symbol?.declarations[0]?.resolve(context.project)
  if (
    declaration &&
    isTypeParameterDeclaration(declaration) &&
    declaration.defaultType
  )
    return resolveStringLiteral(context, declaration.defaultType)

  return undefined
}

function parseStyleHook(text: string): StyleHookReference {
  const [attribute = '', ...values] = text.trim().split(/\s+/)

  return {
    attribute: `[${attribute}]`,
    values: values.join(' '),
    native: !attribute.startsWith('data-')
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function readPackageJson(path: string): {
  name: string
  sourceExports: Record<string, string>
} {
  const packageJson: unknown = JSON.parse(readFileSync(path, 'utf8'))
  if (
    !isRecord(packageJson) ||
    typeof packageJson['name'] !== 'string' ||
    !isRecord(packageJson['exports'])
  )
    throw new Error(`${path} needs a name and an exports map`)

  return {
    name: packageJson['name'],
    sourceExports: Object.fromEntries(
      Object.entries(packageJson['exports']).flatMap(([exportPath, target]) =>
        isRecord(target) && typeof target['source'] === 'string'
          ? [[exportPath, target['source']]]
          : []
      )
    )
  }
}

function readPropertyName(node: Node): string | undefined {
  if (isIdentifier(node) || isStringLiteral(node)) return node.text
  return undefined
}

function resolveAlias(
  checker: Checker,
  symbol: TypeScriptSymbol
): TypeScriptSymbol {
  return (symbol.flags & SymbolFlags.Alias) !== 0
    ? checker.getAliasedSymbol(symbol)
    : symbol
}

function formatType(checker: Checker, type: Type): string {
  if (type.isUnionType()) {
    const members = type
      .getTypes()
      .filter((member) => !isNullish(checker, member))
    if (
      members.every(
        (member) => member.isStringLiteralType() || member.isNumberLiteralType()
      )
    )
      return members.map((member) => checker.typeToString(member)).join(' | ')
  }

  return checker
    .typeToString(type)
    .split(' | ')
    .filter((part) => part !== 'undefined' && part !== 'null')
    .join(' | ')
}

function isNullish(checker: Checker, type: Type): boolean {
  const name = checker.typeToString(type)
  return name === 'null' || name === 'undefined'
}

function readDescription(comment: string): string {
  return comment.replace(/\s*\r?\n\s*/g, ' ').trim()
}

function normalizePath(path: string): string {
  return path.replaceAll('\\', '/').toLowerCase()
}
