import {
  BellIcon,
  BoltIcon,
  CameraIcon,
  CloudIcon,
  CoffeeIcon,
  CommandIcon,
  CompassIcon,
  EyeIcon,
  FolderIcon,
  GiftIcon,
  GlobeIcon,
  HeadphonesIcon,
  HeartIcon,
  KeyIcon,
  LayersIcon,
  LeafIcon,
  LockIcon,
  MessageCircleIcon,
  MoonIcon,
  MusicIcon,
  PlaneIcon,
  PlanetIcon,
  StarIcon,
  SunIcon,
  WatchIcon,
} from '@azlan-icons/react';

const rows = [
  [LeafIcon, CoffeeIcon, LayersIcon, WatchIcon, LockIcon],
  [GiftIcon, CompassIcon, CameraIcon, MoonIcon, FolderIcon],
  [PlaneIcon, HeartIcon, CommandIcon, SunIcon, HeadphonesIcon],
  [CloudIcon, GlobeIcon, MusicIcon, PlanetIcon, BellIcon],
  [BoltIcon, StarIcon, MessageCircleIcon, KeyIcon, EyeIcon],
];

// Project keys onto a tilted plane, painting the farthest rows first.
const keys = rows
  .flatMap((row, y) =>
    row.map((Icon, x) => ({
      Icon,
      id: y * row.length + x,
      accent: x === 2 && y === 2,
      left: 410 + 115 * (0.866 * (x - 2) + 0.5 * (y - 2)),
      top: 182 + 115 * (-0.415 * (x - 2) + 0.719 * (y - 2)),
    })),
  )
  .sort((a, b) => a.top - b.top);

export function IconKeys() {
  return (
    <svg aria-hidden="true" className="icon-keys" preserveAspectRatio="xMidYMid slice" viewBox="156 -41 508 446">
      <defs>
        <radialGradient id="key-shadow">
          <stop offset=".48" stopOpacity=".85" />
          <stop offset=".76" stopOpacity=".45" />
          <stop offset="1" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="key-rim" x2=".35" y2="1">
          <stop stopColor="white" stopOpacity=".19" />
          <stop offset=".55" stopColor="white" stopOpacity=".08" />
          <stop offset="1" stopColor="white" stopOpacity=".035" />
        </linearGradient>
        <linearGradient id="key-face" x2=".3" y2="1">
          <stop stopColor="#303030" />
          <stop offset="1" stopColor="#171717" />
        </linearGradient>
        <linearGradient id="key-lime" x2=".3" y2="1">
          <stop stopColor="#deffac" />
          <stop offset="1" stopColor="#b9f369" />
        </linearGradient>
        <linearGradient id="key-side">
          <stop stopColor="#212121" />
          <stop offset=".18" stopColor="#101010" />
          <stop offset=".78" stopColor="#242424" />
          <stop offset="1" stopColor="#222222" />
        </linearGradient>
        <linearGradient id="key-green">
          <stop stopColor="#a3cc64" />
          <stop offset=".2" stopColor="#729443" />
          <stop offset=".8" stopColor="#a3cf5e" />
          <stop offset="1" stopColor="#a8da60" />
        </linearGradient>
        <rect
          id="key-cap"
          x="-52"
          y="-52"
          width="104"
          height="104"
          rx="26"
          transform="matrix(.866 -.415 .5 .719 0 0)"
        />
      </defs>
      {keys.map(({ Icon, id, accent, left, top }) => (
        <g key={id} transform={`translate(${left} ${top})`}>
          <ellipse
            pointerEvents="none"
            cy={accent ? 23 : 16}
            rx={accent ? 89 : 78}
            ry={accent ? 73 : 64}
            fill="url(#key-shadow)"
          />
          <g className="icon-key" data-accent={accent || undefined}>
            <g fill={accent ? 'url(#key-green)' : 'url(#key-side)'}>
              {(accent ? [12, 8, 4, 0, -4, -8] : [12, 8, 4]).map((y) => (
                <use key={y} href="#key-cap" y={y} />
              ))}
            </g>
            <g transform={accent ? 'translate(0 -12)' : undefined}>
              <use
                href="#key-cap"
                fill={accent ? 'url(#key-lime)' : 'url(#key-face)'}
                stroke={accent ? '#ffffff55' : 'url(#key-rim)'}
              />
              <g transform="matrix(.866 -.415 .5 .719 0 0)">
                <Icon
                  size={accent ? 52 : 46}
                  x={accent ? -26 : -23}
                  y={accent ? -26 : -23}
                  color={accent ? '#101010' : '#aaaaaa'}
                />
              </g>
            </g>
          </g>
        </g>
      ))}
    </svg>
  );
}
