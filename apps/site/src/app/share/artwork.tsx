import { wordmarkPaths } from '@/components/brand/studio-lettering';
import { sources } from '@/lib/icons/catalog';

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

function keyboard() {
  const rows = [
    ['leaf', 'coffee', 'layers', 'watch', 'globe'],
    ['gift', 'command', 'camera', 'moon', 'folder'],
    ['plane', 'heart', 'bot', 'sun', 'headphones'],
    ['cloud', 'globe', 'music', 'planet', 'bell'],
    ['bolt', 'star', 'message-circle', 'key', 'eye'],
  ];
  // Draw back to front so raised keys overlap the rows behind them.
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
      const glyph = vector(bot ? 'bot-filled' : `${name}-outline`, bot ? ink : '#aaaaaa')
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
      <ellipse cy="${bot ? 41 : 28}" rx="${bot ? 157 : 138}" ry="${bot ? 129 : 113}" fill="url(#shadow)"/>
      ${sides}
      <g transform="translate(0 ${-lift}) ${plane}">
      <rect ${outline} fill="url(#${bot ? 'acid' : 'face'})" stroke="url(#${bot ? 'highlight' : 'rim'})" stroke-width="2"/>
      <g transform="scale(${bot ? 6.5 : 4.6}) translate(-10 -10)">${glyph}</g></g></g>`;
    })
    .join('');
  return image(
    `<svg xmlns="http://www.w3.org/2000/svg" width="700" height="630" viewBox="0 0 700 630">
    <defs>
      <radialGradient id="shadow">
        <stop offset=".48" stop-opacity=".85"/><stop offset=".76" stop-opacity=".45"/><stop offset="1" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="rim" x2=".35" y2="1">
        <stop stop-color="white" stop-opacity=".19"/><stop offset=".55" stop-color="white" stop-opacity=".08"/>
        <stop offset="1" stop-color="white" stop-opacity=".035"/>
      </linearGradient>
      <linearGradient id="highlight"><stop stop-color="white" stop-opacity=".33"/></linearGradient>
      <radialGradient id="fade" cx=".52" cy=".5" r=".5">
        <stop offset=".21" stop-color="white"/><stop offset=".35" stop-color="#eee"/>
        <stop offset=".54" stop-color="#999"/><stop offset=".69" stop-color="#444"/>
        <stop offset=".84" stop-color="#111"/><stop offset="1" stop-color="black"/>
      </radialGradient>
      <mask id="vignette"><rect width="700" height="630" fill="url(#fade)"/></mask>
      <linearGradient id="face"  x2=".35" y2="1"><stop stop-color="#303030"/><stop offset="1" stop-color="#171717"/></linearGradient>
      <linearGradient id="acid" x2=".35" y2="1"><stop stop-color="#ddffab"/><stop offset="1" stop-color="${lime}"/></linearGradient>
      <linearGradient id="edge"><stop stop-color="#212121"/><stop offset=".36" stop-color="#141414"/><stop offset="1" stop-color="#222222"/></linearGradient>
      <linearGradient id="green"><stop stop-color="#93b95c"/><stop offset=".36" stop-color="#759445"/><stop offset="1" stop-color="#a8da60"/></linearGradient>
    </defs><g mask="url(#vignette)"><g transform="translate(365 314) scale(.91)">${keys}</g></g></svg>`,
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

export function shareCard(file: string) {
  return (
    <div style={{ display: 'flex', width: '100%', height: '100%', backgroundColor: ink, color: paper }}>
      {file === 'home.png' ? cover() : specimen(file.slice(5, -4))}
    </div>
  );
}
