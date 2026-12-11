'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { useClientTranslation } from '@/i18n/client'
import { type LegalDocument, legalHref, legalTitles } from '@/lib/legalDocuments'
import { inTheShell } from '@/lib/shellSurface'
import { STORAGE_DISCLOSURE_ANCHOR, STORAGE_PAGE } from '@/lib/storageDisclosure'

/** A disclosure, not a consent banner: everything stored is strictly necessary or asked for. The documents come from
 *  the server, which reads whether they are on: a 404 renders this in the browser, before any config is there. */
export function SiteFooter({ documents }: { documents: readonly LegalDocument[] }) {
  const { t } = useClientTranslation(['legal'])
  const pathname = usePathname()
  const titles = legalTitles(t)
  const disclosing = documents.find((document) => document.disclosesStorage)
  // The shell fills the window: a footer under it would only scroll the shell away.
  if (inTheShell(pathname)) return null
  // The policy carries the list while it's on; otherwise the list's own page, so the line never goes.
  const disclosure = disclosing ? `${legalHref(disclosing.slug)}#${STORAGE_DISCLOSURE_ANCHOR}` : STORAGE_PAGE

  return (
    <footer className="text-muted-foreground flex flex-col items-center gap-2 border-t border-border px-6 py-4 text-center text-xs">
      {documents.length > 0 && (
        <nav aria-label={t('legal:footerNavLabel')}>
          <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1">
            {documents.map(({ slug }) => (
              <li key={slug}>
                <Link href={legalHref(slug)} className="underline-offset-4 hover:text-foreground hover:underline">
                  {titles[slug]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
      <p>
        {t('legal:footerStorageNotice')}{' '}
        <Link href={disclosure} className="underline-offset-4 hover:text-foreground hover:underline">
          {t('legal:footerStorageLink')}
        </Link>
      </p>
    </footer>
  )
}
