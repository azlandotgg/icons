# @azlan-icons/vue

20px Vue icons, outline and filled. Tree-shakable, one file per icon, typed.

Needs Vue 3.5 or later. Part of [azlan-icons](../../README.md); the React version is [`@azlan-icons/react`](../react/README.md). Browse the icons at [icons.azlanibrahim.com](https://icons.azlanibrahim.com).

```sh
pnpm add @azlan-icons/vue
```

## Usage

```vue
<script setup lang="ts">
import { BellIcon, BellIconFilled } from '@azlan-icons/vue';

defineProps<{ unread: boolean }>();
</script>

<template>
  <BellIconFilled v-if="unread" class="size-5 text-blue-600" />
  <BellIcon v-else />
</template>
```

Icons are 20 × 20, draw in the current text color, and take any SVG attribute and event, including `class`, `id` and `@click`.

## Icon names

Names are kebab-case in the library and PascalCase in code, with `Icon` on the end:

| Library name         | Outline                | Filled                  |
| -------------------- | ---------------------- | ----------------------- |
| `bell`               | `BellIcon`             | `BellIconFilled`        |
| `circle-check`       | `CircleCheckIcon`      | `CircleCheckIconFilled` |
| `chevron-down-small` | `ChevronDownSmallIcon` | none                    |

Every icon has an outline. A filled version exists where there is something to fill. Line-only icons like arrows and chevrons, batteries and the search glass are outline only.

## Props

In templates, write props in kebab-case.

| Prop                    | Default        |                                                                |
| ----------------------- | -------------- | -------------------------------------------------------------- |
| `size`                  | `20`           | Width and height. CSS sizes (e.g. `size-6`) win over it.       |
| `stroke-width`          | `1.5`          | Outline icons only; filled icons keep their drawn weight.      |
| `absolute-stroke-width` | `false`        | Keep the outline stroke in screen pixels at any size.          |
| `color`                 | `currentColor` |                                                                |
| `accent-color`          | `currentColor` | Color of modifiers and battery levels.                         |
| `dim-opacity`           | `0.35`         | Opacity of level parts that are off, like weak Wi-Fi.          |
| `title`                 |                | Accessible name, added as a `<title>`. `aria-label` works too. |

Any other SVG attribute or event falls through to the `<svg>`.

Icons are hidden from assistive technology by default. Give one an accessible name with `aria-label`, `aria-labelledby` or `title`, and it is exposed as an image. For an icon-only button, name the button and leave the icon hidden:

```vue
<button type="button" aria-label="Notifications">
  <BellIcon />
</button>
```

## Colors

Modifier discs, like the one on `folder-plus`, take their own color with `accent-color`, and so do a few parts that read better in color: a battery's level and the solid side of a border icon. Statuses like check and x keep the icon color. Level icons like Wi-Fi and signal dim their off parts, and `dim-opacity` sets how much.

```vue
<FolderPlusIcon accent-color="#2457f5" />
<WifiLowIcon :dim-opacity="0.2" />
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

For the whole app, install the plugin. Pass a reactive object to change the defaults at runtime.

```ts
import { createAzlanIcons } from '@azlan-icons/vue';

app.use(createAzlanIcons({ size: 24, strokeWidth: 1.75 }));
```

In Nuxt, install it from a plugin file:

```ts
// plugins/azlan-icons.ts
import { createAzlanIcons } from '@azlan-icons/vue';

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.use(createAzlanIcons({ size: 24, strokeWidth: 1.75 }));
});
```

For part of a page, use `AzlanIconProvider`. It renders no element of its own.

```vue
<script setup>
import { AzlanIconProvider, BellIcon } from '@azlan-icons/vue';
</script>

<template>
  <AzlanIconProvider :size="16" accent-color="#2457f5">
    <BellIcon /> <!-- 16px -->
    <BellIcon :size="24" /> <!-- an icon's own prop wins -->
  </AzlanIconProvider>
</template>
```

Both take `size`, `strokeWidth`, `absoluteStrokeWidth`, `color`, `accentColor` and `dimOpacity`. An icon's own prop wins, then the nearest provider (or the plugin), then the library default. Providers nest, and an inner one overrides only what it sets.

## TypeScript

Every icon is an `AzlanIcon`, so you can accept one as a prop:

```vue
<script setup lang="ts">
import type { AzlanIcon } from '@azlan-icons/vue';

defineProps<{ icon: AzlanIcon; label: string }>();
</script>

<template>
  <button type="button">
    <component :is="icon" :size="16" />
    {{ label }}
  </button>
</template>
```

## Bundle size

The package is `sideEffects: false` with one file per icon, so a bundler keeps only what you import. Every icon is also its own module, such as `@azlan-icons/vue/icons/bell` and `@azlan-icons/vue/icons/bell-filled`. Don't `import * as Icons` to look icons up by name, since that pulls in all of them. Map the names you need to the icons you import instead.
