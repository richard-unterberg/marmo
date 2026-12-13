import type { DocsGraph } from '@unterberg/nivel'

export const docsGraph = {
  items: [
    {
      kind: 'section',
      id: 'marmo-docs',
      items: [
        {
          kind: 'group',
          id: 'get-started',
          title: 'Get Started',
          icon: 'Rocket',
          items: [
            {
              kind: 'page',
              id: 'quick-start',
              title: 'Installation & Quick Start',
              navTitle: 'Install & Quick Start',
              slug: 'get-started',
              source: 'gettingStarted.mdx',
              description:
                'Install Marmo and build your first component with typed styling props and utility classes. Includes setup and examples for React, SolidJS, and Astro.',
            },
          ],
        },
        {
          kind: 'group',
          id: 'api',
          title: 'API',
          icon: 'Calculator',
          items: [
            {
              kind: 'page',
              id: 'baseComposition',
              title: 'Class Composition with Template Literals',
              navTitle: 'Base Composition',
              slug: 'base-composition',
              source: 'base.mdx',
              description:
                'Build typed components with tagged template literals and $ styling props. See how Marmo merges Tailwind CSS classes and resolves conflicting utilities.',
            },
            {
              kind: 'page',
              id: 'variants',
              navTitle: 'Variants',
              title: 'Typed Component Variants',
              slug: 'variants',
              source: 'variants.mdx',
              description:
                'Use .variants() to define typed styling choices with static or prop-driven classes, boolean options, shared base classes, and default selections.',
            },
            {
              kind: 'page',
              id: 'extend',
              navTitle: 'Extend',
              title: 'Extend React and SolidJS Components',
              slug: 'extend',
              source: 'extend.mdx',
              description:
                'Use ma.extend() to add classes, typed styling props, or variants to React and SolidJS components while preserving their rendering and existing props.',
            },
            {
              kind: 'page',
              id: 'transform',
              navTitle: 'Transform',
              title: 'Render Components as Different HTML Tags',
              slug: 'transform',
              source: 'transform.mdx',
              description:
                'Use $_as to render a Marmo component as a different HTML tag with type-checked props, or create a reusable transform in React and SolidJS.',
            },
          ],
        },
        {
          kind: 'group',
          id: 'utils',
          title: 'Utils',
          icon: 'Wrench',
          items: [
            {
              kind: 'page',
              id: 'style',
              navTitle: 'Compose Inline Styles',
              title: 'Dynamic Inline Styles with style()',
              slug: 'style',
              source: 'style.mdx',
              description:
                'Use style() in templates and variants to compute inline CSS from props. See how style precedence works and when Astro requires explicit CSS units.',
            },
            {
              kind: 'page',
              id: 'logic',
              navTitle: 'Compose Logic',
              title: 'Derive Component Props with .logic()',
              slug: 'logic',
              source: 'logic.mdx',
              description:
                'Derive styling props and HTML attributes at render time with .logic(). Learn how to chain handlers and reuse derived values in templates and variants.',
            },
            {
              kind: 'page',
              id: 'useMarmoCreateMarmo',
              navTitle: 'Usage in Components',
              title: 'Local Components with useMarmo and createMarmo',
              slug: 'use-marmo-create-marmo',
              source: 'useMarmoCreateMarmo.mdx',
              description:
                'Define Marmo components locally with useMarmo in React, createMarmo in SolidJS, or Astro frontmatter. Learn when a module-scope definition is enough.',
            },
            {
              kind: 'page',
              id: 'apiReference',
              navTitle: 'API Reference',
              title: 'API Reference for React, SolidJS, and Astro',
              slug: 'api-reference',
              source: 'apiReference.mdx',
              description:
                'Look up the Marmo factory, maMerge, and public TypeScript types. See which helpers each adapter exports and how to register the Astro integration.',
            },
          ],
        },
      ],
    },
  ],
} satisfies DocsGraph
