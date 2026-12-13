import type { DocsConfig } from '@unterberg/nivel'
import { docsGraph } from '../content/docs.graph'

const docsConfig = {
  graph: docsGraph,
  siteTitle: 'Marmo',
  siteDescription:
    'Build typed UI components from class names in React, SolidJS, and Astro. Compose variants, apply dynamic styles, and merge Tailwind CSS classes.',
  siteUrl: 'https://richard-unterberg.github.io/marmo',
  robots: true,
  // Set customFonts to false if you want to fully own font loading in consumer CSS.
  customFonts: false,
  basePath: '/',
  contentDir: 'content',
  theme: {
    dark: 'marmo-dark',
    light: 'marmo-light',
  },
  social: {
    github: 'https://github.com/richard-unterberg/marmo',
    editLinkBranch: 'master',
    editLinkPathPrefix: 'docs',
  },
  topBarNav: {
    components: ['../components/TopNav'],
  },
  brand: {
    text: 'Marmo',
    logoLight: 'marmo-dark.svg',
    logoDark: 'marmo-light.svg',
    href: '/',
  },

  footer: {
    pagination: true,
  },
  head: {
    faviconSvg: 'favicon.svg',
    faviconIco: 'favicon.ico',
    appleTouchIcon: 'apple-touch-icon.png',
  },
} satisfies DocsConfig

export default docsConfig
