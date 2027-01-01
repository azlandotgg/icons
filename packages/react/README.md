# @azlan-icons/react

Typed, tree-shakable SVG components for React 18 or 19. [Browse the collection](https://icons.azlanibrahim.com/icons).

## Install

```sh
pnpm add @azlan-icons/react
```

## Usage

```tsx
import { BellIcon, BellIconFilled } from '@azlan-icons/react';

export function Notifications({ unread }: { unread: boolean }) {
  return unread ? <BellIconFilled color="#2457f5" /> : <BellIcon />;
}
```

Icons are 20 × 20, draw in the current text color, and take any SVG attribute, including `className`, `onClick` and `ref`.

## Icon names

Names are kebab-case in the library and PascalCase in code, with `Icon` on the end:

| Library name         | Outline                | Filled                  |
| -------------------- | ---------------------- | ----------------------- |
| `bell`               | `BellIcon`             | `BellIconFilled`        |
| `check-circle`       | `CheckCircleIcon`      | `CheckCircleIconFilled` |
| `chevron-down-small` | `ChevronDownSmallIcon` | none                    |

Use the base component for the regular style. Only selected icons have a filled export. For example, `FolderPlusIcon` includes a solid badge and comes in one style.

## Props

| Prop                  | Default        | Behavior                                                       |
| --------------------- | -------------- | -------------------------------------------------------------- |
| `size`                | `20`           | Width and height. CSS can override either dimension.           |
| `strokeWidth`         | `1.5`          | Adjusts outline strokes. Filled icons keep their drawn weight. |
| `absoluteStrokeWidth` | `false`        | Keep stroke width in pixels when scaling via a numeric `size`. |
| `color`               | `currentColor` | Inherits the surrounding text color.                           |
| `accentColor`         | `currentColor` | Color of supported details such as modifier badges.            |
| `dimOpacity`          | `0.35`         | Opacity of inactive Wi-Fi, signal and battery areas.           |
| `title`               |                | Accessible name, added as a `<title>`. `aria-label` works too. |

Any other SVG attribute, and `ref`, is passed to the `<svg>`.

## Accessibility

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

The plus badge on `FolderPlusIcon` can use an accent color. On `WifiLowIcon` and `BatteryHalfIcon`, the inactive parts use a lower opacity while the active parts keep the icon color.

```tsx
import { FolderPlusIcon, WifiLowIcon } from '@azlan-icons/react';

export function Examples() {
  return (
    <>
      <FolderPlusIcon accentColor="#2457f5" />
      <WifiLowIcon dimOpacity={0.2} />
    </>
  );
}
```

Set CSS variables on a parent to customize all icons inside it. Explicit props override inherited CSS variables.

```css
:root {
  --azlan-icons-accent: #2457f5;
  --azlan-icons-dim-opacity: 0.25;
}
```

## Defaults

Set props once for a tree with `AzlanIconProvider`. It accepts `size`, `strokeWidth`, `absoluteStrokeWidth`, `color`, `accentColor` and `dimOpacity`, and renders no element of its own.

```tsx
import { AzlanIconProvider, BellIcon } from '@azlan-icons/react';

export function Toolbar() {
  return (
    <AzlanIconProvider size={24} strokeWidth={1.75}>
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
import { SearchIcon } from '@azlan-icons/react';

function MenuItem({ icon: Icon, label }: { icon: AzlanIcon; label: string }) {
  return (
    <button type="button">
      <Icon size={16} />
      {label}
    </button>
  );
}

<MenuItem icon={SearchIcon} label="Search" />;
```

## Next.js

The package is marked `'use client'`, so icons and `AzlanIconProvider` work in Server Components and Client Components.

## Bundle size

Use named imports so your bundler can tree-shake unused icons. You can also import individual modules directly.

```ts
import { BellIcon } from '@azlan-icons/react/icons/bell';
import { BellIconFilled } from '@azlan-icons/react/icons/bell-filled';
```

For dynamic selection, build a lookup table from the icons you use. Indexing a namespace import by an arbitrary string can bring the entire collection into your bundle.
