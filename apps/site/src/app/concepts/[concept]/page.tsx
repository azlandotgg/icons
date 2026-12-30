import Link from 'next/link';
import { HomeActions, HomeFooter } from '@/components/home-links';
import { Specimen } from '@/components/specimen';
import { sources } from '@/lib/home-icons';
import { ICON_TOTAL } from '@/lib/icon-total';
import { Artwork } from '../artwork';
import '../concepts.css';

const directions = ['halo', 'dial', 'reel'] as const;
export const dynamicParams = false;
export const metadata = { title: 'Homepage concepts', robots: { index: false, follow: false } };
export function generateStaticParams() {
  return directions.map((concept) => ({ concept }));
}

export default async function Concepts({ params }: { params: Promise<{ concept: (typeof directions)[number] }> }) {
  const { concept } = await params;
  const titles = {
    halo: (
      <>
        Soft edges. <span>Sharp at 20px.</span>
      </>
    ),
    dial: (
      <>
        Drawn for <br />
        the details.
      </>
    ),
    reel: (
      <>
        Interface icons <br />
        <em>at 20 pixels.</em>
      </>
    ),
  };
  return (
    <main className="concept" data-design={concept}>
      <nav className="concept-nav" aria-label="Homepage previews">
        {directions.map((name, i) => (
          <Link key={name} href={`/concepts/${name}`} aria-current={name === concept ? 'page' : undefined}>
            <span>0{i + 1}</span>
            {name}
          </Link>
        ))}
      </nav>
      <section className="concept-stage">
        <div className="concept-copy">
          <h1>{titles[concept]}</h1>
          <p>
            {concept === 'dial'
              ? `${ICON_TOTAL} open-source icons on a 20px grid. Rounded strokes and matching fills for Figma, React, and Vue.`
              : `${ICON_TOTAL} open-source interface icons for Figma, React, and Vue.`}
          </p>
          <Specimen sources={sources} />
          <HomeActions />
        </div>
        <Artwork design={concept} sources={sources} />
      </section>
      <HomeFooter />
    </main>
  );
}
