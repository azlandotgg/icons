import meta from '@icons/icons.json';
import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

export const dynamic = 'force-static';

// No dates: a made-up one is worse than none.
export default function sitemap(): MetadataRoute.Sitemap {
  return ['/', '/icons', ...meta.map(({ name }) => `/icons/${name}`)].map((path) => ({
    url: `${SITE_URL}${path === '/' ? '' : path}`,
  }));
}
