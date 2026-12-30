'use client';

import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, CopyIcon } from '@azlan-icons/react';
import { type CSSProperties, useState } from 'react';
import { copyText } from '@/lib/clipboard';
import { customizeSvg, withUniqueMaskId } from '@/lib/svg';
import { useActionStatus } from '@/lib/use-action-status';

const dial = [
  'bot-filled',
  'folder',
  'bell',
  'send',
  'message-circle-more',
  'headphones',
  'heart',
  'camera',
  'globe',
  'moon-stars',
  'compass',
  'bolt',
  'layers',
  'home',
  'bookmark',
  'calendar',
];
const arcs = [
  [
    'lock',
    'database',
    'shopping-bag',
    'file',
    'clock',
    'mic',
    'shield',
    'image',
    'bookmark',
    'gift',
    'phone',
    'watch',
    'user',
    'inbox',
    'flag',
    'volume',
    'cube',
  ],
  [
    'play',
    'tag',
    'sun',
    'plane',
    'credit-card',
    'moon-stars',
    'heart',
    'globe',
    'eye',
    'laptop',
    'map-pin',
    'cloud',
    'settings',
    'star',
    'trash',
  ],
  [
    'key',
    'music',
    'camera',
    'folder',
    'bell',
    'bot-filled',
    'message-circle-more',
    'send',
    'headphones',
    'bolt-filled',
    'coffee',
  ],
];
const frames = [
  'bot',
  'folder',
  'heart',
  'bell',
  'globe',
  'message-circle-more',
  'send',
  'camera',
  'bolt',
  'headphones',
  'calendar',
  'bookmark',
  'map-pin',
  'image',
  'home',
  'shopping-bag',
  'gift',
  'compass',
  'star',
  'cloud',
  'lock',
  'credit-card',
  'mic',
  'layers',
  'book-open',
  'trophy',
  'sun',
  'moon-stars',
  'clock',
  'flag',
  'eye',
  'lightbulb',
];
type Props = { design: 'halo' | 'dial' | 'reel'; sources: Record<string, string> };
const native = { size: 20, strokeWidth: 1.5, dim: 0.35, color: null, accent: null };

export function Artwork({ design, sources }: Props) {
  const [active, setActive] = useState(0);
  const [filled, setFilled] = useState(false);
  const [last, setLast] = useState('');
  const [status, run] = useActionStatus('Could not copy SVG');
  const copy = (name: string) => {
    setLast(name);
    run(() => copyText(withUniqueMaskId(customizeSvg(sources[name], native))));
  };
  const glyph = (name: string, prefix: string = design) => {
    const markup = sources[name].replaceAll('id="', `id="${prefix}-`).replaceAll('url(#', `url(#${prefix}-`);
    return (
      <span
        className="concept-glyph"
        aria-hidden="true"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: only bundled SVG files from the project
        dangerouslySetInnerHTML={{ __html: markup }}
      />
    );
  };
  const button = (name: string, style?: CSSProperties) => (
    <button
      type="button"
      key={name}
      style={style}
      className="glyph-button"
      aria-label={`Copy ${name} SVG`}
      data-name={last === name && status === '' ? 'Copied' : name}
      onClick={() => copy(name)}
    >
      {glyph(name)}
    </button>
  );
  const arrows = (step: number, count: number) => (
    <div className="concept-arrows">
      {[-1, 1].map((dir) => (
        <button
          type="button"
          key={dir}
          aria-label={dir < 0 ? 'Previous' : 'Next'}
          onClick={() => setActive((a) => (a + dir * step + count) % count)}
        >
          {dir < 0 ? <ArrowLeftIcon size={17} /> : <ArrowRightIcon size={17} />}
        </button>
      ))}
    </div>
  );
  const selected = dial[active % dial.length];
  return (
    <>
      {design === 'halo' && (
        <div className="halo-art">
          {arcs.map((row, r) => (
            <div key={row[0]} className="halo-row">
              {row.map((name, i) => {
                const t = (i / (row.length - 1)) * 2 - 1;
                return button(name, {
                  '--drop': `${t * t * (10.5 - r * 0.85)}cqw`,
                  '--angle': `${t * 32}deg`,
                  '--delay': `${180 + (2 - r) * 90 + Math.round(Math.abs(t) * 280)}ms`,
                  '--weight': 1 - Math.abs(t) * 0.5,
                } as CSSProperties);
              })}
            </div>
          ))}
        </div>
      )}
      {design === 'dial' && (
        <div className="dial-art">
          <div className="dial-wheel">
            <div className="dial-ticks" />
            {dial.map((name, i) => (
              <button
                type="button"
                key={name}
                className="dial-option"
                aria-label={`Preview ${name}`}
                aria-pressed={i === active}
                style={{ '--bearing': `${(i * 360) / dial.length}deg` } as CSSProperties}
                onClick={() => setActive(i)}
              >
                {glyph(name)}
              </button>
            ))}
            <div className="dial-lens">
              <button
                type="button"
                className="dial-copy"
                key={selected}
                aria-label={`Copy ${selected} SVG`}
                onClick={() => copy(selected)}
              >
                {glyph(selected, 'lens')}
                <span>
                  {last === selected && status === '' ? <CheckIcon size={15} /> : <CopyIcon size={15} />}
                  {selected}
                </span>
              </button>
            </div>
          </div>
          {arrows(1, dial.length)}
        </div>
      )}
      {design === 'reel' && (
        <div className="reel-art">
          <div className="reel-controls">
            <div>
              {['Regular', 'Filled'].map((value, i) => (
                <button
                  type="button"
                  key={value}
                  className="style-control"
                  aria-pressed={filled === !!i}
                  onClick={() => setFilled(!!i)}
                >
                  {value}
                </button>
              ))}
            </div>
            {arrows(4, frames.length)}
          </div>
          <div className="reel-track">
            {Array.from({ length: 10 }, (_, i) => {
              const n = (active + i) % frames.length;
              const name = frames[n] + (filled ? '-filled' : '');
              return (
                <div key={name} className="reel-cell">
                  <span className="frame-number">{String(n + 1).padStart(2, '0')}</span>
                  {button(name)}
                </div>
              );
            })}
          </div>
        </div>
      )}
      <div className="concept-toast" role="status">
        {status === null ? null : status || `Copied ${last} SVG`}
      </div>
    </>
  );
}
