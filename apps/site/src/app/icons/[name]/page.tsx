import type { AzlanIcon } from '@azlan-icons/react';
import * as Icons from '@azlan-icons/react';
import meta from '@icons/icons.json';
import { notFound } from 'next/navigation';
import { IconPageDetail } from '@/components/icon-detail';
import { sources } from '@/lib/catalog';
import { pageMetadata } from '@/lib/site';

type Props = { params: Promise<{ name: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return meta.map(({ name }) => ({ name }));
}
function lookup(name: string) {
  return meta.find((entry) => entry.name === name) ?? notFound();
}
export async function generateMetadata({ params }: Props) {
  const { name, category } = lookup((await params).name);
  const title = name.replaceAll('-', ' ');
  const styles = sources[`${name}-filled`] && sources[`${name}-outline`] ? 'regular and filled styles' : 'a 20px grid';
  return pageMetadata({
    title: `${title.charAt(0).toUpperCase() + title.slice(1)} icon – SVG, PNG, React & Vue`,
    description: `Customize the ${title} icon from the ${category} collection. Download SVG or PNG, or copy the React or Vue component. Open source, with ${styles}.`,
    path: `/icons/${name}`,
  });
}

const componentName = (name: string) =>
  `${name.replace(/(^|-)([a-z0-9])/g, (_, __, c: string) => c.toUpperCase())}Icon`;
function related(entry: (typeof meta)[number]) {
  const family = entry.name.split('-')[0];
  const terms = new Set(entry.keywords);
  return meta
    .filter((item) => item.name !== entry.name)
    .map((item) => ({
      name: item.name,
      score:
        (family === item.name.split('-')[0] ? 8 : 0) +
        (entry.category === item.category ? 3 : 0) +
        item.keywords.filter((term) => terms.has(term)).length,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 12);
}
export default async function IconPage({ params }: Props) {
  const entry = lookup((await params).name);
  const { name } = entry;
  const subset: Record<string, string> = {};
  for (const key of [`${name}-outline`, `${name}-filled`]) {
    const source = sources[key];
    if (source) subset[key] = source;
  }
  return (
    <main className="mx-auto w-full max-w-5xl px-4 pt-6 pb-12 sm:px-6 sm:pt-9 sm:pb-16">
      <div className="flex items-center gap-2.5 text-[13px] text-muted">
        <a href="/icons" className="hover:text-ink">
          All icons
        </a>
        <span aria-hidden className="text-ink/25">
          /
        </span>
        <span className="capitalize">{entry.category}</span>
      </div>
      <IconPageDetail entry={entry} sources={subset} componentName={componentName(name)} />
      <section className="mt-8 sm:mt-10">
        <h2 className="mb-3.5 text-[15px] font-medium tracking-tight">Related icons</h2>
        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6 sm:gap-3">
          {related(entry).map(({ name }) => {
            const icons = Icons as unknown as Record<string, AzlanIcon>;
            const Icon = icons[componentName(name)] ?? icons[`${componentName(name)}Filled`];
            return (
              <a
                key={name}
                title={name}
                href={`/icons/${name}`}
                className="group flex min-w-0 flex-col items-center gap-3 rounded-xl bg-ink/4 px-2 py-4 hover:bg-ink/8 sm:py-5"
              >
                {Icon && <Icon size={24} aria-hidden />}
                <span className="w-full truncate text-center text-xs text-muted group-hover:text-ink">{name}</span>
              </a>
            );
          })}
        </div>
      </section>
    </main>
  );
}
