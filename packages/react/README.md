# @azlan-icons/react

20px React icons, outline and filled. Tree-shakable, one file per icon, typed.

Needs React 18 or 19.

```sh
pnpm add @azlan-icons/react
```

## Usage

```tsx
import { BellIcon, BellIconFilled } from '@azlan-icons/react';

export function Notifications({ unread }: { unread: boolean }) {
  return unread ? <BellIconFilled className="size-5 text-blue-600" /> : <BellIcon />;
}
```

Icons are 20 × 20, draw in the current text color, and take any SVG attribute, including `className`, `onClick` and `ref`.

## Icon names

Names are kebab-case in the library and PascalCase in code, with `Icon` on the end:

| Library name         | Outline                | Filled                  |
| -------------------- | ---------------------- | ----------------------- |
| `bell`               | `BellIcon`             | `BellIconFilled`        |
| `circle-check`       | `CircleCheckIcon`      | `CircleCheckIconFilled` |
| `chevron-down-small` | `ChevronDownSmallIcon` | none                    |

Every icon has an outline. A filled version exists where there is something to fill. Line-only icons like arrows and chevrons, batteries and the search glass are outline only.

## Props

| Prop                  | Default        |                                                                |
| --------------------- | -------------- | -------------------------------------------------------------- |
| `size`                | `20`           | Width and height. CSS sizes (e.g. `size-6`) win over it.       |
| `strokeWidth`         | `1.5`          | Outline icons only; filled icons keep their drawn weight.      |
| `absoluteStrokeWidth` | `false`        | Keep the outline stroke in screen pixels at any size.          |
| `color`               | `currentColor` |                                                                |
| `accentColor`         | `currentColor` | Color of modifiers and battery levels.                         |
| `dimOpacity`          | `0.35`         | Opacity of level parts that are off, like weak Wi-Fi.          |
| `title`               |                | Accessible name, added as a `<title>`. `aria-label` works too. |

Any other SVG attribute, and `ref`, is passed to the `<svg>`.

Icons are hidden from assistive technology by default. Give one an accessible name with `aria-label`, `aria-labelledby` or `title`, and it is exposed as an image. For an icon-only button, name the button and leave the icon hidden:

```tsx
export function NotificationsButton() {
  return (
    <button type="button" aria-label="Notifications">
      <BellIcon />
    </button>
  );
}
```

## Colors

Modifier discs, like the one on `folder-plus`, take their own color with `accentColor`, and so do a few parts that read better in color: a battery's level and the solid side of a border icon. Statuses like check and x keep the icon color. Level icons like Wi-Fi and signal dim their off parts, and `dimOpacity` sets how much.

```tsx
<FolderPlusIcon accentColor="#2457f5" />
<WifiLowIcon dimOpacity={0.2} />
```

To set them for every icon, use the CSS variables:

```css
:root {
  --azlan-icons-accent: #2457f5;
  --azlan-icons-dim-opacity: 0.25;
}
```

Both follow the icon color and a 0.35 dim until you set them.

## Defaults

Set props once for a tree with `AzlanIconProvider`. It accepts `size`, `strokeWidth`, `absoluteStrokeWidth`, `color`, `accentColor` and `dimOpacity`, and renders no element of its own.

```tsx
import { AzlanIconProvider, BellIcon } from '@azlan-icons/react';

export function Toolbar() {
  return (
    <AzlanIconProvider size={24} strokeWidth={1.75} accentColor="#2457f5">
      <BellIcon /> {/* 24px, stroke 1.75 */}
      <BellIcon size={16} /> {/* an icon's own prop wins */}
    </AzlanIconProvider>
  );
}
```

An icon's own prop wins, then the nearest provider, then the library default. Providers nest, and an inner one overrides only what it sets.

## TypeScript

Every icon is an `AzlanIcon`, so you can accept one as a prop:

```tsx
import type { AzlanIcon } from '@azlan-icons/react';
import { BellIcon, SearchIcon } from '@azlan-icons/react';

function MenuItem({ icon: Icon, label }: { icon: AzlanIcon; label: string }) {
  return (
    <button type="button">
      <Icon size={16} />
      {label}
    </button>
  );
}

<MenuItem icon={SearchIcon} label="Search" />
<MenuItem icon={BellIcon} label="Alerts" />
```

## Next.js

The package is marked `'use client'`, so icons and `AzlanIconProvider` work in Server Components and Client Components.

## Bundle size

The package is `sideEffects: false` with one file per icon, so a bundler keeps only what you import. Every icon is also its own module, such as `@azlan-icons/react/icons/bell` and `@azlan-icons/react/icons/bell-filled`. Don't `import * as Icons` to look icons up by name, since that pulls in all of them. Map the names you need to the icons you import instead.
