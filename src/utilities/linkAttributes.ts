import { site } from '@/utilities/site'

export type LinkKind = 'internal' | 'affiliate' | 'external' | 'unsafe'

// Hosts that exist to redirect or attribute affiliate traffic. Merchant sites such as
// Amazon stay ordinary links unless the URL itself carries an affiliate parameter.
const AFFILIATE_HOSTS = [
  'hop.clickbank.net',
  'clickbank.net',
  'clickbank.com',
  'shareasale.com',
  'anrdoezrs.net',
  'dpbolvw.net',
  'tkqlhce.com',
  'jdoqocy.com',
  'kqzyfj.com',
  'emjcd.com',
  'qksrv.net',
  'awin1.com',
  'zenaps.com',
  'flexlinks.com',
  'impact.com',
  'sjv.io',
  'pxf.io',
  'pntra.com',
  'pntrs.com',
  'pntrac.com',
  'pjtra.com',
  'pjatr.com',
  'gopjn.com',
  'partnerize.com',
  'prf.hn',
  'digistore24.com',
  'checkout-ds24.com',
  'warriorplus.com',
  'jvzoo.com',
  'buygoods.com',
  'linksynergy.com',
  'avantlink.com',
  'skimresources.com',
  'redirectingat.com',
  'viglink.com',
  'webgains.com',
  'tradedoubler.com',
  'admitad.com',
]

const AFFILIATE_HOST = new RegExp(
  `(?:^|\\.)(?:${AFFILIATE_HOSTS.map((host) => host.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})$`,
  'i',
)

export function classifyHref(href: string): LinkKind {
  const value = href.trim()
  if (!value) return 'unsafe'
  if (value.startsWith('#') || value.startsWith('mailto:') || value.startsWith('tel:'))
    return 'internal'
  if (value.startsWith('/') && !value.startsWith('//')) return 'internal'
  if (value.startsWith('./') || value.startsWith('../')) return 'internal'

  let url: URL
  try {
    url = new URL(value)
  } catch {
    return 'unsafe'
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return 'unsafe'

  const host = url.hostname.replace(/\.$/, '').toLowerCase()
  let siteHost = ''
  try {
    siteHost = new URL(site.url).hostname.toLowerCase()
  } catch {
    siteHost = ''
  }
  if (host === siteHost || host === `www.${siteHost}`) return 'internal'

  if (AFFILIATE_HOST.test(host) || url.searchParams.has('affiliate')) return 'affiliate'
  return 'external'
}

export function anchorAttributes(
  href: string,
  newTab = false,
): { href: string; rel?: string; target?: '_blank' } | null {
  const kind = classifyHref(href)
  if (kind === 'unsafe') return null
  if (kind === 'affiliate') {
    return { href, rel: 'sponsored nofollow noopener', target: '_blank' }
  }
  if (kind === 'internal') {
    return newTab ? { href, rel: 'noopener', target: '_blank' } : { href }
  }
  return newTab ? { href, rel: 'noopener noreferrer', target: '_blank' } : { href }
}
