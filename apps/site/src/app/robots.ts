import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

// Static export needs route files like this one to be built ahead of time.
export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/' }, sitemap: `${SITE_URL}/sitemap.xml` };
}
