import { MetaHead } from '@unterberg/nivel/client'
import { usePageContext } from 'vike-react/usePageContext'
import { normalizePathname, withDocsBasePath } from '../util/withBasePath'
import docsConfig from './+docs'

export const Head = () => {
  const { errorWhileRendering, is404, urlPathname } = usePageContext()
  const canonicalUrl = `${docsConfig.siteUrl.replace(/\/+$/, '')}${normalizePathname(urlPathname)}`

  return (
    <>
      <MetaHead />
      <link rel="manifest" href={withDocsBasePath('/site.webmanifest', import.meta.env.BASE_URL)} />
      {!is404 && !errorWhileRendering && <link rel="canonical" href={canonicalUrl} />}
    </>
  )
}
