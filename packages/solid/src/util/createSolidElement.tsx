import { dynamic, type JSX } from '@solidjs/web'
import { type Component, createComponent, createMemo, merge, omit } from 'solid-js'
import { twMerge } from 'tailwind-merge'

import type { LogicHandler, MaBaseComponent, StyleDefinition } from '../types'
import applyLogicHandlers from './applyLogicHandlers'

const toKebabCase = (key: string) => {
  if (key.startsWith('--')) {
    return key
  }
  return key
    .replace(/([A-Z])/g, (_, char: string) => `-${char.toLowerCase()}`)
    .replace(/^-/, '')
    .toLowerCase()
}

const unitlessProperties = new Set([
  'animation-iteration-count',
  'aspect-ratio',
  'border-image-outset',
  'border-image-slice',
  'border-image-width',
  'column-count',
  'columns',
  'fill-opacity',
  'flex',
  'flex-grow',
  'flex-shrink',
  'font-weight',
  'grid-area',
  'grid-column',
  'grid-column-end',
  'grid-column-span',
  'grid-column-start',
  'grid-row',
  'grid-row-end',
  'grid-row-span',
  'grid-row-start',
  'line-clamp',
  'line-height',
  'opacity',
  'order',
  'orphans',
  'scale',
  'stroke-dasharray',
  'stroke-dashoffset',
  'stroke-miterlimit',
  'stroke-opacity',
  'stroke-width',
  'tab-size',
  'widows',
  'z-index',
  'zoom',
])

const normalizeStyleValue = (key: string, value: string | number) => {
  if (typeof value !== 'number' || value === 0 || key.startsWith('--') || unitlessProperties.has(key)) {
    return value
  }

  return `${value}px`
}

const resolveStyleDefinition = <P extends object>(
  styles: StyleDefinition<P> | undefined,
  props: P,
): Record<string, string | number> => {
  if (!styles) {
    return {}
  }

  const normalized: Record<string, string | number> = {}
  const record = styles as Record<string, any>
  for (const rawKey in record) {
    const rawValue = record[rawKey]
    if (rawValue === undefined || rawValue === null) {
      continue
    }
    const resolvedValue = typeof rawValue === 'function' ? rawValue(props) : rawValue
    if (resolvedValue === undefined || resolvedValue === null) {
      continue
    }
    const key = toKebabCase(rawKey)
    normalized[key] = normalizeStyleValue(key, resolvedValue)
  }

  return normalized
}

const normalizeInlineStyle = (style: Record<string, any> | undefined | null) => {
  if (!style) {
    return {}
  }

  const normalized: Record<string, string | number> = {}
  for (const key in style) {
    const value = style[key]
    if (value === undefined || value === null) {
      continue
    }
    const normalizedKey = toKebabCase(key)
    normalized[normalizedKey] = normalizeStyleValue(normalizedKey, value)
  }
  return normalized
}

const normalizeClass = (value: JSX.ClassValue) => {
  const classes = new Map<string, boolean>()
  const add = (name: string, enabled: boolean) => {
    classes.delete(name)
    classes.set(name, enabled)
  }

  const collect = (entry: JSX.ClassValue) => {
    if (typeof entry === 'string' || typeof entry === 'number') {
      add(String(entry), true)
    } else if (Array.isArray(entry)) {
      entry.forEach(collect)
    } else if (entry && typeof entry === 'object') {
      for (const [name, enabled] of Object.entries(entry)) {
        add(name, !!enabled)
      }
    }
  }

  collect(value)
  return Array.from(classes, ([name, enabled]) => (enabled ? name : ''))
    .join(' ')
    .trim()
}

interface CreateSolidElementParams<T extends object, E extends keyof JSX.IntrinsicElements | Component<any>> {
  tag: E
  computeClassName: (props: T, collectedStyles?: StyleDefinition<T>) => string
  displayName: string
  styles?: StyleDefinition<T> | ((props: T) => StyleDefinition<T>)
  propsToFilter?: (keyof T)[]
  logicHandlers?: LogicHandler<T>[]
}

const createSolidElement = <T extends object, E extends keyof JSX.IntrinsicElements | Component<any>>({
  tag,
  computeClassName,
  displayName,
  styles = {},
  propsToFilter = [],
  logicHandlers = [],
}: CreateSolidElementParams<T, E>): MaBaseComponent<T> => {
  const reserved = new Set<PropertyKey>([...propsToFilter, '$_as', 'class', 'className', 'style', '__maOmit'])

  const element = ((incomingProps: T) => {
    const logic = createMemo(() => applyLogicHandlers(incomingProps, logicHandlers))
    const props = () =>
      logic().props as T & {
        $_as?: keyof JSX.IntrinsicElements
        class?: JSX.ClassValue
        className?: string
        style?: JSX.CSSProperties | string
      }

    const Target = dynamic(() => {
      const target = props().$_as
      return typeof target === 'string' ? target : tag
    })
    const styling = createMemo(() => {
      const collectedStyles: StyleDefinition<T> = {}
      const className = computeClassName(props(), collectedStyles)
      return { className, collectedStyles }
    })
    const forwarded = () => {
      const { omitted } = logic()
      return omit(
        props(),
        (key) => reserved.has(key) || omitted.has(key) || (typeof key === 'string' && key.startsWith('$')),
      )
    }

    return createComponent(
      Target,
      merge(forwarded, {
        get class() {
          const { class: classValue, className } = props()
          return twMerge(
            styling().className,
            normalizeClass(classValue),
            typeof className === 'string' ? className : '',
          )
        },
        get style() {
          const current = props()
          const supplied = typeof styles === 'function' ? styles(current) : styles
          const inline = typeof current.style === 'object' ? current.style : undefined
          return {
            ...resolveStyleDefinition(supplied, current),
            ...resolveStyleDefinition(styling().collectedStyles, current),
            ...normalizeInlineStyle(inline),
          }
        },
      }),
    )
  }) as MaBaseComponent<T>

  element.displayName = displayName || 'Ma Component'
  element.__ma = true
  element.__maComputeClassName = computeClassName
  element.__maStyles = styles
  element.__maTag = tag
  element.__maLogic = logicHandlers
  element.__maPropsToFilter = propsToFilter

  return element
}

export default createSolidElement
