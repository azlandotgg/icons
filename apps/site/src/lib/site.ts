import type { Metadata } from 'next';

export const SITE_URL = 'https://icons.azlanibrahim.com';
export const SITE_NAME = 'azlan/icons';
export const X_HANDLE = '@azlandotgg';
export const REPO_URL = 'https://github.com/azlandotgg/icons';

function shareImage(file: string, alt: string) {
  return { url: `/share/${file}.png`, width: 1200, height: 630, alt };
}

export const cover = shareImage('home', 'azlan/icons beside a set of angled icon keys with a lime bot key');

export function pageMetadata({
  title,
  description,
  path,
  iconName,
}: {
  title: string;
  description: string;
  path: string;
  iconName?: string;
}): Metadata {
  const image = {
    images: [iconName ? shareImage(`icon-${iconName}`, `${iconName} by ${SITE_NAME}`) : cover],
  };
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      locale: 'en_US',
      title,
      description,
      url: path,
      ...image,
    },
    twitter: {
      title,
      description,
      card: 'summary_large_image',
      creator: X_HANDLE,
      site: X_HANDLE,
      ...image,
    },
  };
}

export function requestIconUrl(query = '') {
  const url = new URL(`${REPO_URL}/issues/new`);
  url.searchParams.set('template', 'icon-request.yml');
  if (query.trim()) url.searchParams.set('title', `Icon request: ${query.trim().slice(0, 100)}`);
  return url.href;
}
