import { type JSX, render as renderSolid } from '@solidjs/web'
import { within } from '@testing-library/dom'
import { afterEach } from 'vitest'

const disposers = new Set<() => void>()

afterEach(() => {
  for (const unmount of disposers) unmount()
})

export const render = (view: () => JSX.Element) => {
  const container = document.body.appendChild(document.createElement('div'))
  const dispose = renderSolid(view, container)
  const unmount = () => {
    if (!disposers.delete(unmount)) return
    dispose()
    container.remove()
  }
  disposers.add(unmount)

  return { container, unmount, ...within(container) }
}
