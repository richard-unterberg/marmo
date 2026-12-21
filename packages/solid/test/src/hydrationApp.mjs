import ma from '@marmo/solid'
import { createComponent, createSignal } from 'solid-js'

const Button = ma.button
  .logic(({ $active }) => ({ __maOmit: ['title'], 'data-state': $active ? 'on' : 'off' }))
  .variants({
    base: ({ $active, style }) => style({ padding: $active ? 12 : 4 }),
    variants: { tone: { quiet: 'text-sm', loud: 'text-lg' } },
  })

export const createApp = (ref) => {
  const [active, setActive] = createSignal(false)
  return createComponent(Button, {
    $_as: 'a',
    href: '#status',
    title: 'private',
    get $active() {
      return active()
    },
    get tone() {
      return active() ? 'loud' : 'quiet'
    },
    get class() {
      return ['font-medium', [{ underline: active() }]]
    },
    get children() {
      return active() ? 'Active' : 'Inactive'
    },
    onClick: (event) => {
      event.preventDefault()
      setActive(true)
    },
    ref,
  })
}
