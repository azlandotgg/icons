import meta from '@icons/icons.json';
import { notFound } from 'next/navigation';
import { IconPageDetail } from '@/components/icon-detail';
import { RelatedIcon } from '@/components/related-icon';
import { sources } from '@/lib/icons/catalog';
import { componentName, iconsOf } from '@/lib/icons/components';
import { pageMetadata, SITE_NAME, SITE_URL } from '@/lib/site';

type Props = { params: Promise<{ name: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return meta.map(({ name }) => ({ name }));
}
function lookup(name: string) {
  return meta.find((entry) => entry.name === name) ?? notFound();
}
const labels: Record<string, string> = {
  wifi: 'Wi-Fi',
  qr: 'QR',
  cpu: 'CPU',
  tv: 'TV',
  '3d': '3D',
  '4k': '4K',
  hd: 'HD',
  sd: 'SD',
  id: 'ID',
};

function iconLabel(name: string) {
  const words = name
    .split('-')
    .map((word) => labels[word] ?? word)
    .join(' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export async function generateMetadata({ params }: Props) {
  const { name } = lookup((await params).name);
  const label = iconLabel(name);
  const action =
    sources[`${name}-filled`] && sources[`${name}-outline`]
      ? 'Choose regular or filled.'
      : 'Customize the size and color.';
  return pageMetadata({
    iconName: name,
    title: label,
    description: `Download the free ${label} icon as SVG or PNG. ${action} Use ${componentName(name)} in React or Vue.`,
    path: `/icons/${name}`,
  });
}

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
  const breadcrumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: SITE_NAME, item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: 'All icons', item: `${SITE_URL}/icons` },
      { '@type': 'ListItem', position: 3, name: `${iconLabel(name)} icon` },
    ],
  };
  const subset: Record<string, string> = {};
  for (const key of [`${name}-outline`, `${name}-filled`]) {
    const source = sources[key];
    if (source) subset[key] = source;
  }
  return (
    <main className="mx-auto w-full max-w-5xl px-4 pt-6 pb-12 sm:px-6 sm:pt-9 sm:pb-16">
      <script type="application/ld+json">{JSON.stringify(breadcrumbs).replace(/</g, '\\u003c')}</script>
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
            const { outline, filled } = iconsOf({ name });
            const Icon = outline ?? filled;
            return (
              <RelatedIcon key={name} name={name}>
                {Icon && <Icon size={24} aria-hidden />}
              </RelatedIcon>
            );
          })}
        </div>
      </section>
    </main>
  );
}
