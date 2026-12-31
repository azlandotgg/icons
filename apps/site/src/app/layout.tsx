import type { Metadata, Viewport } from 'next';
import { Inter, Reenie_Beanie } from 'next/font/google';
import localFont from 'next/font/local';
import { SiteHeader } from '@/components/site-header';
import { DrawerPage } from '@/components/ui/drawer-page';
import { ICON_TOTAL } from '@/lib/icon-total';
import { LIBRARY_VERSION } from '@/lib/library-version';
import { cover, SITE_NAME, SITE_URL, X_HANDLE } from '@/lib/site';
import './globals.css';
import './theme.css';

// Paper Mono, SIL Open Font License 1.1 (see src/fonts/OFL.txt).
const paperMono = localFont({ src: '../fonts/paper-mono.woff2', weight: '100 800', variable: '--font-paper-mono' });

const sans = Inter({ subsets: ['latin'], variable: '--font-inter' });

// Only the handwritten notes on wide screens use it, so it is not preloaded for everyone.
const hand = Reenie_Beanie({ subsets: ['latin'], weight: '400', variable: '--font-reenie-beanie', preload: false });

// No pinch or focus zoom: the text fields are smaller than the 16px iOS needs to leave the page alone.
export const viewport: Viewport = { width: 'device-width', initialScale: 1, maximumScale: 1, userScalable: false };

const images = [cover];

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} - 20px icons for React and Vue`, template: `%s - ${SITE_NAME}` },
  // The count is read from the icon files at build time, so it never goes stale.
  description: `${ICON_TOTAL} open-source icons drawn on a 20px grid, regular and filled, for React, Vue and SVG. MIT licensed, with a Figma file for designers.`,
  alternates: { canonical: '/' },
  openGraph: { images, type: 'website', siteName: SITE_NAME, locale: 'en_US', url: '/' },
  twitter: { images, card: 'summary_large_image', creator: X_HANDLE, site: X_HANDLE },
  // Written out here, not left to file naming in app/, so the tags are always in the head. The .ico is for browsers
  // that ignore SVG icons, and it is marked 32x32 so Chrome still picks the SVG.
  icons: {
    icon: [
      { url: '/favicon.ico?v=lime', sizes: '16x16 32x32 48x48' },
      { url: '/icon.svg?v=lime2', type: 'image/svg+xml', sizes: 'any' },
    ],
    apple: '/apple-touch-icon.png?v=lime',
  },
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" data-theme="dark" className={`${paperMono.variable} ${sans.variable} ${hand.variable}`}>
      <body className="bg-bg font-(family-name:--font-inter) text-ink antialiased">
        <DrawerPage>
          <SiteHeader version={LIBRARY_VERSION} />
          {children}
        </DrawerPage>
      </body>
    </html>
  );
}
