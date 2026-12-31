import { HomeActions, HomeFooter } from '@/components/home/home-links';
import { IconKeys } from '@/components/home/icon-keys';
import { StudioMark } from '@/components/home/studio-mark';
import '@/components/home/studio.css';
import { ICON_TOTAL } from '@/lib/icons/icon-total';
import { pageMetadata, REPO_URL, SITE_NAME, SITE_URL } from '@/lib/site';

export const metadata = pageMetadata({
  path: '/',
  title: `${SITE_NAME} – High-quality open-source icons for React and Vue`,
  description: `Explore ${ICON_TOTAL} open-source icons on a 20px grid. Customize colors and strokes, download SVGs or PNGs, or use the React and Vue components. MIT licensed.`,
});

const STRUCTURED_DATA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: SITE_NAME,
      inLanguage: 'en',
      publisher: { '@id': `${SITE_URL}/#author` },
    },
    {
      '@type': 'Person',
      '@id': `${SITE_URL}/#author`,
      name: 'Azlan Ibrahim',
      url: 'https://x.com/azlandotgg',
      sameAs: ['https://x.com/azlandotgg', 'https://github.com/azlandotgg'],
    },
    {
      '@type': 'SoftwareSourceCode',
      name: SITE_NAME,
      description: metadata.description,
      codeRepository: REPO_URL,
      programmingLanguage: ['TypeScript', 'React', 'Vue'],
      license: 'https://opensource.org/licenses/MIT',
      author: { '@id': `${SITE_URL}/#author` },
      url: `${SITE_URL}/`,
    },
  ],
};
const displayCount = new Intl.NumberFormat('en', {
  notation: 'compact',
  maximumFractionDigits: 1,
}).format(ICON_TOTAL);

export default function Home() {
  return (
    <main className="flash-home">
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: fixed data from this file, with < escaped so it cannot end the script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA).replace(/</g, '\\u003c') }}
      />
      <section className="flash-hero">
        <IconKeys />
        <div className="hero-copy">
          <StudioMark />
          <p>
            {displayCount} high-quality icons, <span>free and open source.</span>
          </p>
          <HomeActions />
        </div>
      </section>
      <HomeFooter />
    </main>
  );
}
