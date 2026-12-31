import { version } from '@azlan-icons/react/package.json';
import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import localFont from 'next/font/local';
import { SiteHeader } from '@/components/header/site-header';
import { DrawerPage } from '@/components/ui/drawer-page';
import { SITE_NAME, SITE_URL } from '@/lib/site';
import './globals.css';
import './theme.css';

// Paper Mono, SIL Open Font License 1.1 (see src/fonts/OFL.txt).
const paperMono = localFont({ src: '../fonts/paper-mono.woff2', weight: '100 800', variable: '--font-paper-mono' });

const sans = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} - Free SVG icons for React and Vue`, template: `%s - ${SITE_NAME}` },
  robots: { index: true, follow: true, 'max-image-preview': 'large' },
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
    <html lang="en" data-theme="dark" className={`${paperMono.variable} ${sans.variable}`}>
      <body className="bg-bg font-(family-name:--font-inter) text-ink antialiased">
        <DrawerPage>
          <SiteHeader version={version} />
          {children}
        </DrawerPage>
      </body>
    </html>
  );
}
