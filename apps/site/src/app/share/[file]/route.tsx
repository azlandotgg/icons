import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import meta from '@icons/icons.json';
import { ImageResponse } from 'next/og';
import { version } from 'next/package.json';
import sharp from 'sharp';
import { shareCard } from '../artwork';

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return ['home', ...meta.map(({ name }) => `icon-${name}`)].map((key) => ({ file: `${key}.png` }));
}

const dimensions = { width: 1200, height: 630 };
const cacheDir = join(process.cwd(), '.next/cache/share');

async function render(file: string) {
  const card = shareCard(file);
  const options =
    file === 'home.png' ? { compressionLevel: 6 } : { compressionLevel: 4, palette: true, effort: 1, dither: 0 };
  // Hash the rendered element tree, including embedded SVGs, to invalidate changed cards.
  const cache = join(cacheDir, file);
  const digest = createHash('sha256')
    .update(JSON.stringify([version, sharp.versions.sharp, dimensions, options, card]))
    .digest();
  if (process.env.NODE_ENV === 'production') {
    const saved = await readFile(cache).catch(() => null);
    if (saved?.subarray(0, digest.length).equals(digest)) return saved.subarray(digest.length);
  }
  const rendered = new ImageResponse(card, dimensions);
  const png = await sharp(await rendered.arrayBuffer())
    .removeAlpha()
    .png(options)
    .toBuffer();
  if (process.env.NODE_ENV === 'production') {
    await mkdir(cacheDir, { recursive: true });
    await writeFile(cache, Buffer.concat([digest, png]));
  }
  return png;
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const png = await render(file);
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
}
