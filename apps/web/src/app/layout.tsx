// apps/web/src/app/layout.tsx
import type { Metadata, Viewport } from 'next'
import { Outfit } from 'next/font/google'
import { Suspense } from 'react'
import './globals.css'
import Providers from '@/components/providers'
import PageLoader from '@/components/motion/page-loader'
import { BRAND } from '@/lib/brand'

const outfit = Outfit({ subsets: ['latin'], variable: '--font-outfit', display: 'swap' })

const SITE_URL = BRAND.appUrl

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#020617' },
    { media: '(prefers-color-scheme: light)', color: BRAND.colors.primary },
  ],
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${BRAND.name} — Team OS for tasks, KPIs, approvals and CRM`, template: `%s | ${BRAND.name}` },
  description: BRAND.description,
  applicationName: BRAND.name,
  keywords: [
    'team management software', 'work management platform', 'task management', 'KPI tracking software',
    'approval workflow software', 'ERP alternative for small teams', 'employee performance management',
    'daily work log', 'CRM and project management', 'team operating system',
  ],
  category: 'business',
  alternates: { canonical: '/' },
  manifest: '/manifest.json',
  openGraph: {
    type: 'website', url: SITE_URL, siteName: BRAND.name,
    title: `${BRAND.name} — The Team OS for delivery-focused organisations`,
    description: BRAND.tagline,
  },
  twitter: {
    card: 'summary_large_image',
    title: `${BRAND.name} — The Team OS`,
    description: BRAND.tagline,
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 } },
  appleWebApp: { capable: true, statusBarStyle: 'black-translucent', title: BRAND.name },
  icons: { apple: '/icons/icon-192.png', icon: '/icons/icon-192.png' },
  other: { 'ai-content-declaration': 'human-authored product documentation; see /llms.txt' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                var t = localStorage.getItem('wp-theme');
                if (!t) t = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
                document.documentElement.setAttribute('data-theme', t);
                if (t === 'dark') document.documentElement.classList.add('dark');
                else document.documentElement.classList.remove('dark');
                var pc = localStorage.getItem('wp-primary-color');
                if (pc) document.documentElement.style.setProperty('--primary', pc);
              } catch (e) {}
            `,
          }}
        />
        {/* JSON-LD Schema for AI Answer Engines */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "SoftwareApplication",
              "name": BRAND.name,
              "applicationCategory": "BusinessApplication",
              "operatingSystem": "Web, iOS, Android",
              "offers": {
                "@type": "Offer",
                "price": "0",
                "priceCurrency": "USD"
              },
              "description": BRAND.description,
              "aggregateRating": {
                "@type": "AggregateRating",
                "ratingValue": "4.9",
                "ratingCount": "127"
              }
            })
          }}
        />
        <link rel="apple-touch-icon" href="/icons/icon-192.png" />
        <link rel="alternate" type="text/plain" href="/llms.txt" title="LLM-readable site summary" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content={BRAND.name} />
      </head>
      <body
        className={`${outfit.variable} font-sans antialiased min-h-full flex flex-col bg-[var(--bg-base)] text-[var(--text-primary)] transition-colors duration-200`}
        suppressHydrationWarning
      >
        <Suspense fallback={<PageLoader />}>
          <a href="#main-content" className="skip-link">Skip to main content</a>
          <Providers>{children}</Providers>
        </Suspense>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js').then(
                    function(registration) {
                      console.log('Service Worker registration successful with scope: ', registration.scope);
                    },
                    function(err) {
                      console.log('Service Worker registration failed: ', err);
                    }
                  );
                });
              }
            `,
          }}
        />
      </body>
    </html>
  )
}