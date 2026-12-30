import type { Metadata } from 'next';

export const SITE_URL = 'https://icons.azlanibrahim.com';
export const SITE_NAME = 'azlan/icons';
export const X_HANDLE = '@azlandotgg';
export const REPO_URL = 'https://github.com/azlandotgg/icons';

// The image of every page that has none of its own. A page that sets openGraph does not inherit the image file in
// src/app, so it is named here.
const DEFAULT_IMAGE = {
  url: '/opengraph-image.png',
  width: 1200,
  height: 630,
  alt: 'azlan-icons: 20px icons for React and Vue, shown as a grid of icon tiles.',
};

/**
 * A page that sets openGraph or twitter replaces the layout's whole object, so the shared fields are repeated here.
 * A page with an opengraph-image file next to it passes `ownImage` and gets that one instead.
 */
export function pageMetadata({
  title,
  description,
  path,
  ownImage = false,
}: {
  title: string;
  description: string;
  path: string;
  ownImage?: boolean;
}): Metadata {
  // Left out entirely, not set to undefined, so the image file next to the page is still picked up.
  const image = ownImage ? {} : { images: [DEFAULT_IMAGE] };
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      locale: 'en_US',
      title: `${title} - ${SITE_NAME}`,
      description,
      url: path,
      ...image,
    },
    twitter: { card: 'summary_large_image', creator: X_HANDLE, site: X_HANDLE, ...image },
  };
}
