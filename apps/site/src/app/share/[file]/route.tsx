import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import meta from '@icons/icons.json';
import { ImageResponse } from 'next/og';
import { version } from 'next/package.json';
import sharp from 'sharp';
import { wordmarkPaths } from '@/components/studio-lettering';
import { sources } from '@/lib/catalog';

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return ['home', ...meta.map(({ name }) => `icon-${name}`)].map((key) => ({ file: `${key}.png` }));
}

const lime = '#c3f579';
const ink = '#0c0c0c';
const paper = '#f6f6f6';

function mark(width: number) {
  return (
    <svg
      width={width}
      height={(width * 103) / 685}
      viewBox="0 0 685 103"
      fill={paper}
      fillRule="evenodd"
      aria-hidden="true"
    >
      {wordmarkPaths}
      <circle cx="382.5" cy="13.5" r="10" />
    </svg>
  );
}

function vector(name: string, color: string) {
  return sources[name]
    .replaceAll('currentColor', color)
    .replace(/ style="fill: var\([^)]+\)"/g, '')
    .replace(/style="opacity: var\([^)]+\)"/g, 'opacity="0.35"');
}
function image(svg: string, width: number, height: number) {
  return (
    // biome-ignore lint/performance/noImgElement: ImageResponse embeds the SVG into a static PNG.
    <img
      alt=""
      width={width}
      height={height}
      src={`data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`}
    />
  );
}

// Project each key onto the same plane. Draw the back rows first so the
// front edges overlap correctly. The glyphs use the catalog's 20-unit viewBox.
function keyboard() {
  const rows = [
    ['leaf', 'coffee', 'layers', 'watch', 'globe'],
    ['gift', 'command', 'camera', 'moon', 'folder'],
    ['plane', 'heart', 'bot', 'sun', 'headphones'],
    ['cloud', 'globe', 'music', 'planet', 'bell'],
    ['bolt', 'star', 'message-circle', 'key', 'eye'],
  ];
  // Both the centers and the faces use the same projection. Only the
  // extrusion and the lifted brand key move along the vertical axis.
  const plane = 'matrix(.866 -.44 .50 .762 0 0)';
  const keys = rows
    .flatMap((row, y) =>
      row.map((name, x) => ({
        name,
        left: 202 * (0.866 * (x - 2) + 0.5 * (y - 2)),
        top: 202 * (-0.44 * (x - 2) + 0.762 * (y - 2)),
      })),
    )
    .sort((a, b) => a.top - b.top)
    .map(({ name, left, top }) => {
      const bot = name === 'bot';
      const glyph = vector(bot ? 'bot-filled' : `${name}-outline`, bot ? ink : paper)
        .replace(/<svg [^>]*>/, (tag) => tag.replace('<svg ', '<g ').replace(/ (width|height|viewBox)="[^"]+"/g, ''))
        .replace('</svg>', '</g>');
      const outline = 'width="184" height="184" x="-92" y="-92" rx="46"';
      const lift = bot ? 22 : 0;
      const sides = Array.from(
        { length: (24 + lift) / 2 },
        (_, i) =>
          `<g transform="translate(0 ${24 - 2 * i}) ${plane}"><rect ${outline} fill="url(#${bot ? 'green' : 'edge'})"/></g>`,
      ).join('');
      return `<g transform="translate(${left} ${top})">
      ${sides}
      <g transform="translate(0 ${-lift}) ${plane}">
      <rect ${outline} fill="url(#${bot ? 'acid' : 'face'})" stroke="url(#${bot ? 'highlight' : 'rim'})" stroke-width="2"/>
      <g transform="scale(${bot ? 6.5 : 4.6}) translate(-10 -10)">${glyph}</g></g></g>`;
    })
    .join('');
  return image(
    `<svg xmlns="http://www.w3.org/2000/svg" width="700" height="630" viewBox="0 0 700 630">
    <defs>
      <linearGradient id="rim" x2="0" y2="1"><stop stop-color="#636363"/><stop offset="1" stop-color="#343434"/></linearGradient>
      <linearGradient id="highlight" x2="0" y2="1"><stop stop-color="#ecffcb"/><stop offset="1" stop-color="#beed73"/></linearGradient>
      <radialGradient id="fade" cx=".52" cy=".5" r=".51">
        <stop offset=".33" stop-color="white"/><stop offset=".56" stop-color="#ccc"/>
        <stop offset=".82" stop-color="#383838"/><stop offset="1" stop-color="black"/>
      </radialGradient>
      <mask id="vignette"><rect width="700" height="630" fill="url(#fade)"/></mask>
      <linearGradient id="face"  x2=".35" y2="1"><stop stop-color="#383838"/><stop offset="1" stop-color="#1a1a1a"/></linearGradient>
      <linearGradient id="acid" x2=".35" y2="1"><stop stop-color="#ddffab"/><stop offset="1" stop-color="${lime}"/></linearGradient>
      <linearGradient id="edge"><stop stop-color="#272727"/><stop offset=".36" stop-color="#141414"/><stop offset="1" stop-color="#343434"/></linearGradient>
      <linearGradient id="green"><stop stop-color="#93b95c"/><stop offset=".36" stop-color="#759445"/><stop offset="1" stop-color="#a8da60"/></linearGradient>
    </defs><g mask="url(#vignette)"><g transform="translate(365 314) scale(1.04)">${keys}</g></g></svg>`,
    700,
    630,
  );
}

function cover() {
  return (
    <div style={{ display: 'flex', alignItems: 'center' }}>
      <div style={{ display: 'flex', width: 500, paddingLeft: 64, flexDirection: 'column' }}>
        {mark(404)}
        <div style={{ fontSize: 32, letterSpacing: -1, marginTop: 26, color: '#bcbcbc' }}>
          Open-source interface icons
        </div>
      </div>
      {keyboard()}
    </div>
  );
}

function specimen(name: string) {
  const key = sources[`${name}-outline`] ? `${name}-outline` : `${name}-filled`;
  const words = name.split('-');
  const label = words.join(' ');
  // Keep whole words together in the 472px text column. Budget for wide
  // glyphs in long single words as well as wrapping multi-word labels.
  const longest = Math.max(...words.map((word) => word.length));
  const fontSize = Math.min(
    label.length > 18 ? 56 : label.length > 9 ? 66 : 82,
    Math.floor(775 / longest),
    Math.floor(325 / Math.sqrt(label.length)),
  );
  return (
    <div style={{ display: 'flex', height: 630 }}>
      <div
        style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', width: 600, padding: '0 64px' }}
      >
        {mark(236)}
        <div
          style={{
            display: 'flex',
            marginTop: 36,
            fontSize,
            lineHeight: 1.08,
            letterSpacing: -0.035 * fontSize,
            fontWeight: 700,
          }}
        >
          {label}
        </div>
      </div>
      <div style={{ display: 'flex', width: 600, alignItems: 'center', justifyContent: 'center', background: lime }}>
        {image(vector(key, ink), 330, 330)}
      </div>
    </div>
  );
}

const dimensions = { width: 1200, height: 630 };
const cacheDir = join(process.cwd(), '.next/cache/share');

async function render(file: string) {
  const card = (
    <div style={{ display: 'flex', width: '100%', height: '100%', backgroundColor: ink, color: paper }}>
      {file === 'home.png' ? cover() : specimen(file.slice(5, -4))}
    </div>
  );
  const options =
    file === 'home.png' ? { compressionLevel: 6 } : { compressionLevel: 4, palette: true, effort: 1, dither: 0 };
  // The tree contains only intrinsic elements, including the actual SVG data.
  // Keep one file per card and replace it when its artwork or renderer changes.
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
