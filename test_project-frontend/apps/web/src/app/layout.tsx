import './globals.css'

import type { Metadata } from 'next'
import { headers } from 'next/headers'

import type React from 'react'

import { ImpersonationBanner } from '@/components/app-auth/ImpersonationBanner'
import { SecondFactorBanner } from '@/components/app-auth/SecondFactorBanner'
import { SiteFooter } from '@/components/app-legal/SiteFooter'
import { SurfaceSync } from '@/components/app/SurfaceSync'
import { Toaster } from '@/components/base/sonner'
import { TooltipProvider } from '@/components/base/tooltip'

import { geist, newsreader } from '@/app/fonts'
import MonkeyPatches from '@/app/monkeypatches'
import { PublicConfigScript } from '@/config/public'
import { LanguageProvider } from '@/lib/LanguageContext'
import { SessionProvider } from '@/lib/SessionContext'
import { mfaIsOn } from '@/lib/access'
import { getLanguage, getSession } from '@/lib/getSession'
import { isAdminHost, siblingOrigin } from '@/lib/hosts'
import { impersonation } from '@/lib/impersonation'
import { legalDocuments } from '@/lib/legalDocuments'
import { requestOrigin } from '@/lib/requestOrigin'
import { inTheShell } from '@/lib/shellSurface'
import { PATH_HEADER } from '@/lib/tooManyRequests'

import brand from '@test-project/brand/brand.json'

import { ThemeProvider } from 'next-themes'

export const metadata: Metadata = {
  title: brand.name,
  description: 'A test project generated for template validation.',
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession()
  const language = await getLanguage()
  // The admin wears its own look (globals.css), and its shell fills the screen, so no footer under it.
  const requestHeaders = await headers()
  const admin = isAdminHost(requestHeaders.get('host'))
  // The profile's shell wears the admin's look too; the path is the proxy's, which every page request carries.
  const shell = inTheShell((requestHeaders.get(PATH_HEADER) ?? '').split('?')[0])
  const impersonating = await impersonation()

  return (
    <html
      lang={language}
      data-surface={admin || shell ? 'admin' : undefined}
      className={`${geist.variable} ${newsreader.variable}`}
      suppressHydrationWarning
    >
      <head>
        <MonkeyPatches />
      </head>
      {/* A column, so a page's flex-1 fills the screen above the footer. */}
      <body className="flex min-h-svh flex-col">
        <SurfaceSync admin={admin} />
        <PublicConfigScript />
        <ThemeProvider attribute="data-theme" defaultTheme="system" enableSystem>
          <SessionProvider session={session}>
            <LanguageProvider language={language}>
              <TooltipProvider>
                <div className="flex flex-1 flex-col">{children}</div>
                {!admin && <SiteFooter documents={legalDocuments()} />}
                {/* Support signed in as somebody is no one to remind; their own banner holds the spot. */}
                {session && mfaIsOn() && !impersonating && <SecondFactorBanner />}
                {impersonating && (
                  <ImpersonationBanner
                    impersonation={impersonating}
                    adminHref={siblingOrigin(requestOrigin(requestHeaders), 'admin')}
                  />
                )}
                <Toaster />
              </TooltipProvider>
            </LanguageProvider>
          </SessionProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
