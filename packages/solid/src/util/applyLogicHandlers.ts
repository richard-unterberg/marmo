import { merge } from 'solid-js'

import type { LogicHandler } from '../types'

const applyLogicHandlers = <T extends object>(props: T, logicHandlers: LogicHandler<T>[]) => {
  let accumulated = props
  const omitted = new Set<PropertyKey>()
  const addOmissions = (keys: unknown) => {
    if (Array.isArray(keys)) {
      for (const key of keys) {
        omitted.add(typeof key === 'symbol' ? key : String(key))
      }
    }
  }
  addOmissions((props as { __maOmit?: unknown }).__maOmit)

  for (const handler of logicHandlers) {
    const result = handler(accumulated)
    if (result && typeof result === 'object') {
      addOmissions(result.__maOmit)
      const overrides = Object.fromEntries(
        Object.entries(result).filter(([key, value]) => key !== '__maOmit' && value !== undefined),
      )
      // Solid 1 mergeProps treated undefined overrides as a fallback to the previous value.
      accumulated = merge(accumulated, overrides) as T
    }
  }

  return { props: accumulated, omitted }
}

export default applyLogicHandlers
