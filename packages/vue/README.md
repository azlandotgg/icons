# @azlan-icons/vue

Typed, tree-shakable SVG components for Vue 3 (3.5 or later). [Browse the collection](https://icons.azlanibrahim.com/icons).

## Install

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
  <BellIconFilled v-if="unread" color="#2457f5" />
  <BellIcon v-else />
</template>
```

Icons are 20 × 20, draw in the current text color, and take any SVG attribute and event, including `class`, `id` and `@click`.

## Icon names

Names are kebab-case in the library and PascalCase in code, with `Icon` on the end:

| Library name         | Outline                | Filled                  |
| -------------------- | ---------------------- | ----------------------- |
| `bell`               | `BellIcon`             | `BellIconFilled`        |
| `check-circle`       | `CheckCircleIcon`      | `CheckCircleIconFilled` |
| `chevron-down-small` | `ChevronDownSmallIcon` | none                    |

Use the base component for the regular style. Only selected icons have a filled export. For example, `FolderPlusIcon` includes a solid badge and comes in one style.

## Props

In templates, write props in kebab-case.

| Prop                    | Default        | Behavior                                                       |
| ----------------------- | -------------- | -------------------------------------------------------------- |
| `size`                  | `20`           | Width and height. CSS can override either dimension.           |
| `stroke-width`          | `1.5`          | Adjusts outline strokes. Filled icons keep their drawn weight. |
| `absolute-stroke-width` | `false`        | Keep stroke width in pixels when scaling via a numeric `size`. |
| `color`                 | `currentColor` | Inherits the surrounding text color.                           |
| `accent-color`          | `currentColor` | Color of supported details such as modifier badges.            |
| `dim-opacity`           | `0.35`         | Opacity of inactive Wi-Fi, signal and battery areas.           |
| `title`                 |                | Accessible name, added as a `<title>`. `aria-label` works too. |

Any other SVG attribute or event falls through to the `<svg>`.

## Accessibility

Icons are hidden from assistive technology by default. Give one an accessible name with `aria-label`, `aria-labelledby` or `title`, and it is exposed as an image. For an icon-only button, name the button and leave the icon hidden:

```vue
<button type="button" aria-label="Notifications">
  <BellIcon />
</button>
```

## Colors

The plus badge on `FolderPlusIcon` can use an accent color. On `WifiLowIcon` and `BatteryHalfIcon`, the inactive parts use a lower opacity while the active parts keep the icon color.

```vue
<script setup>
import { FolderPlusIcon, WifiLowIcon } from '@azlan-icons/vue';
</script>

<template>
  <FolderPlusIcon accent-color="#2457f5" />
  <WifiLowIcon :dim-opacity="0.2" />
</template>
```

Set CSS variables on a parent to customize all icons inside it. Explicit props override inherited CSS variables.

```css
:root {
  --azlan-icons-accent: #2457f5;
  --azlan-icons-dim-opacity: 0.25;
}
```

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
  <AzlanIconProvider :size="16">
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

Use named imports so your bundler can tree-shake unused icons. You can also import individual modules directly.

```ts
import { BellIcon } from '@azlan-icons/vue/icons/bell';
import { BellIconFilled } from '@azlan-icons/vue/icons/bell-filled';
```

For dynamic selection, build a lookup table from the icons you use. Indexing a namespace import by an arbitrary string can bring the entire collection into your bundle.
