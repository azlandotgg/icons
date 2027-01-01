# azlan/icons

Free, open-source icons for interfaces. Each icon starts on a 20 × 20 grid with rounded strokes. Selected icons also have a filled version.

[Browse icons](https://icons.azlanibrahim.com/icons) · [SVG files](icons/) · [React guide](packages/react/README.md) · [Vue guide](packages/vue/README.md) · [Get Figma file](https://azlandotgg.gumroad.com/l/icons)

[![azlan/icons — a lime bot key surrounded by dark icon keys](.github/assets/cover.png)](https://icons.azlanibrahim.com/icons)

## Use an SVG

Copy a file from [icons/](icons/) or paste its SVG markup directly into your page. Inline SVGs inherit the surrounding text color through `currentColor`.

For example, [bell.svg](icons/communication/bell.svg) and [bell-filled.svg](icons/communication/bell-filled.svg) share the same canvas, so you can switch styles without resizing the icon.

## React and Vue

The install commands require a published npm release. Before the first release, you can use the SVG files directly.

| Framework            | Install                       | Documentation                           |
| -------------------- | ----------------------------- | --------------------------------------- |
| React 18 or 19       | `pnpm add @azlan-icons/react` | [React guide](packages/react/README.md) |
| Vue 3 (3.5 or later) | `pnpm add @azlan-icons/vue`   | [Vue guide](packages/vue/README.md)     |

Use the catalog name in PascalCase and append `Icon`. For example, `check-circle` becomes `CheckCircleIcon`. When a filled version exists, append `Filled`.

### React

```tsx
import { BellIcon, BellIconFilled } from '@azlan-icons/react';

export function Notifications({ unread }: { unread: boolean }) {
  return (
    <button type="button" aria-label={unread ? 'Unread notifications' : 'Notifications'}>
      {unread ? <BellIconFilled /> : <BellIcon />}
    </button>
  );
}
```

### Vue

```vue
<script setup lang="ts">
import { BellIcon, BellIconFilled } from '@azlan-icons/vue';

defineProps<{ unread: boolean }>();
</script>

<template>
  <button type="button" :aria-label="unread ? 'Unread notifications' : 'Notifications'">
    <BellIconFilled v-if="unread" />
    <BellIcon v-else />
  </button>
</template>
```

## Customize

Icons default to 20px and inherit the text color. Use `size` to resize them and `strokeWidth` (`stroke-width` in Vue) to adjust outline strokes. Filled icons keep their drawn weight.

Two CSS variables work across inline SVGs and both packages. Set them on any parent to style a group of icons.

```css
.toolbar {
  --azlan-icons-accent: #2457f5;
  --azlan-icons-dim-opacity: 0.25;
}
```

The accent colors details such as the plus badge on [folder-plus](icons/files/folder-plus.svg). Dim opacity controls inactive areas such as the empty portion of [battery-half](icons/devices/battery-half.svg) and the outer arcs of [wifi-low](icons/devices/wifi-low.svg).

## Figma

You can drag individual SVGs into Figma for free. The [paid Figma library](https://azlandotgg.gumroad.com/l/icons) includes reusable components, color variables, and lifetime updates.

## Icon requests

Missing an icon? [Request one on GitHub](https://github.com/azlandotgg/icons/issues/new?template=icon-request.yml) and include a brief example of where you'd use it. Requests that fit a range of projects take priority.

The project isn’t accepting pull requests at the moment.

## Support

If you use azlan/icons in your work, [sponsor the project on GitHub](https://github.com/sponsors/azlandotgg) to help fund new icons and ongoing maintenance.

## License

[MIT](LICENSE) © Azlan Ibrahim
