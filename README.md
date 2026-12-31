# azlan-icons

Over 250 icons on a 20 × 20 grid, for React and Vue. Outline and filled, tree-shakable, typed.

[Browse the icons](https://icons.azlanibrahim.com/icons) · [React](packages/react/README.md) · [Vue](packages/vue/README.md)

[![azlan-icons Figma file cover](.github/assets/cover.png)](#)

**[Get the Figma file →](#)**

---

```tsx
import { BellIcon, FolderPlusIconFilled } from '@azlan-icons/react';

<BellIcon />
<FolderPlusIconFilled accentColor="#2457f5" />
```

## Install

| Package              | Requires         | Guide                                   |
| -------------------- | ---------------- | --------------------------------------- |
| `@azlan-icons/react` | React 18 or 19   | [React guide](packages/react/README.md) |
| `@azlan-icons/vue`   | Vue 3.5 or later | [Vue guide](packages/vue/README.md)     |

```sh
pnpm add @azlan-icons/react   # React
pnpm add @azlan-icons/vue     # Vue
```

## Quick start

```tsx
// React
import { BellIcon, BellIconFilled } from '@azlan-icons/react';

<BellIcon />
<BellIconFilled className="size-6 text-blue-600" />
<BellIcon size={24} strokeWidth={2} title="Notifications" />
```

```vue
<!-- Vue -->
<script setup>
import { BellIcon, BellIconFilled } from '@azlan-icons/vue';
</script>

<template>
  <BellIcon />
  <BellIconFilled class="size-6 text-blue-600" />
  <BellIcon :size="24" :stroke-width="2" title="Notifications" />
</template>
```

Names are kebab-case in the library and PascalCase in code: `circle-check` is `CircleCheckIcon`, and its filled version is `CircleCheckIconFilled`.

## Colors

Modifier discs, like the one on `folder-plus`, can take their own color, and so can a few parts that read better in color: a battery's level and the solid side of a border icon. Statuses like check and x keep the icon color.

```tsx
<FolderPlusIcon accentColor="#2457f5" />
<FolderPlusIconFilled accentColor="#2457f5" />
```

```css
:root {
  --azlan-icons-accent: #2457f5;
  --azlan-icons-dim-opacity: 0.25; /* off parts of Wi-Fi and signal */
}
```

Props, defaults and the rest are in the [React](packages/react/README.md) and [Vue](packages/vue/README.md) guides.

## How the icons are drawn

|          |                                          |
| -------- | ---------------------------------------- |
| Canvas   | 20 × 20, 1 pixel of padding              |
| Stroke   | 1.5, round caps and joins                |
| Corners  | 2.75, 1.75 and 0.75, and no sharp points |
| Variants | Outline for all, filled where it applies |
| Mark gap | 1.25 around any modifier                 |

## Raw SVGs

The source SVGs are in [`icons/`](icons/), as `<name>.svg` and, where there is one, `<name>-filled.svg`. Keywords and categories are in [`icons/icons.json`](icons/icons.json).

## Icon requests

Missing an icon? [Request an icon](https://github.com/azlandotgg/icons/issues/new?template=icon-request.md) and tell me where you'd use it.

I'm designing and maintaining the collection myself for now, so I'm not accepting pull requests. I review requests based on how useful the icon would be across different projects.

I plan to publish an agent skill so you can create matching icons for your own projects.

## Development

```
icons/
  <category>/<name>.svg           source SVGs, the only source of truth
  <category>/<name>-filled.svg
  icons.json                      keywords and category per icon
scripts/
  generate.ts                     icons/ → each target's src/icons (gitignored)
  lint-icons.ts                   format checks for icons/
  lib/                            reading, checks and framework-agnostic parsing
  targets/react.ts                React output (add a file here per framework)
  targets/vue.ts                  Vue output
packages/
  react/                          React components
  vue/                            Vue components
apps/
  site/                           docs website
```

Requires Node 22.18 or later and pnpm.

```sh
pnpm install
pnpm generate   # regenerate packages from icons/
pnpm lint       # Biome, icon lint, typecheck
pnpm format     # Biome format + safe fixes
pnpm build
pnpm test
```
