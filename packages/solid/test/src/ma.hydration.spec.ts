import { execFileSync } from 'node:child_process'
import { hydrate } from '@solidjs/web'
import { fireEvent } from '@testing-library/dom'
import { flush } from 'solid-js'

import { createApp } from './hydrationApp.mjs'

describe('Marmo SSR and hydration', () => {
  it('hydrates the server node with the same props and handles updates after a click', () => {
    const markup = execFileSync(
      process.execPath,
      [
        '--input-type=module',
        '-e',
        `import { generateHydrationScript, renderToString } from '@solidjs/web';
         import { createApp } from './test/src/hydrationApp.mjs';
         process.stdout.write(JSON.stringify({
           bootstrap: generateHydrationScript(),
           markup: renderToString(() => createApp()),
         }));`,
      ],
      { encoding: 'utf-8' },
    )
    const page = JSON.parse(markup)
    const template = document.createElement('template')
    template.innerHTML = page.bootstrap
    const bootstrap = template.content.querySelector('script')?.textContent
    if (!bootstrap || !document.defaultView) throw new Error('Expected the Solid hydration bootstrap')
    document.defaultView.eval(bootstrap)
    vi.stubGlobal('_$HY', Reflect.get(document.defaultView, '_$HY'))

    const container = document.body.appendChild(document.createElement('div'))
    container.innerHTML = page.markup
    const link = container.querySelector('a')
    expect(link).toHaveAttribute('href', '#status')
    expect(link).toHaveAttribute('data-state', 'off')
    expect(link).toHaveClass('text-sm font-medium')
    expect(link).toHaveStyle('padding: 4px')
    expect(link).toHaveTextContent('Inactive')
    for (const prop of ['title', 'tone', '$active', '$_as', '__maOmit']) {
      expect(link).not.toHaveAttribute(prop)
    }

    const ref = vi.fn()
    const dispose = hydrate(() => createApp(ref), container)
    try {
      expect(ref).toHaveBeenCalledExactlyOnceWith(link)
      expect(container.querySelector('a')).toBe(link)
      if (!link) throw new Error('Expected the server to render a link')

      flush(() => fireEvent.click(link))

      expect(container.querySelector('a')).toBe(link)
      expect(link).toHaveAttribute('data-state', 'on')
      expect(link).toHaveClass('text-lg font-medium underline', { exact: true })
      expect(link).toHaveStyle('padding: 12px')
      expect(link).toHaveTextContent('Active')
    } finally {
      dispose()
      container.remove()
      vi.unstubAllGlobals()
    }
  })
})
