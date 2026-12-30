import {
  type ComputedRef,
  computed,
  type DefineSetupFnComponent,
  defineComponent,
  type InjectionKey,
  inject,
  type Plugin,
  type PropType,
  provide,
} from 'vue';

/** Defaults every icon below the provider falls back to. An icon's own prop always wins. */
export interface AzlanIconDefaults {
  /** @default 20 */
  size?: number | string;
  /** Outline icons only; filled icons keep their drawn 1.5. @default 1.5 */
  strokeWidth?: number | string;
  /** Outline icons only. @default false */
  absoluteStrokeWidth?: boolean;
  /** Icon color. Defaults to the inherited text color (`currentColor`). */
  color?: string;
  /** Color of modifiers. Sets `--azlan-icons-accent`; defaults to the icon color. */
  accentColor?: string;
  /** Opacity of the parts of a level icon that are off, like weak Wi-Fi arcs. Sets `--azlan-icons-dim-opacity`. @default 0.35 */
  dimOpacity?: number | string;
}

/** @internal Read by every icon. A computed ref, so icons update when the defaults change. */
export const ICON_DEFAULTS: InjectionKey<ComputedRef<AzlanIconDefaults>> = Symbol('azlan-icons-defaults');

const definedOnly = (defaults: AzlanIconDefaults): AzlanIconDefaults =>
  Object.fromEntries(Object.entries(defaults).filter(([, value]) => value !== undefined));

export type AzlanIconProviderProps = AzlanIconDefaults;

/**
 * Sets default props for every icon in its slot, so they don't have to be repeated.
 * Providers nest: an inner one overrides only the values it sets.
 */
export const AzlanIconProvider: DefineSetupFnComponent<AzlanIconProviderProps> = defineComponent(
  (props: AzlanIconProviderProps, { slots }) => {
    const parent = inject(ICON_DEFAULTS, null);
    provide(
      ICON_DEFAULTS,
      computed(() => ({ ...parent?.value, ...definedOnly({ ...props }) })),
    );
    return () => slots.default?.();
  },
  {
    name: 'AzlanIconProvider',
    props: {
      // Every default is `undefined`, so an unset prop never overrides an outer provider.
      size: { type: [Number, String] as PropType<number | string>, default: undefined },
      strokeWidth: { type: [Number, String] as PropType<number | string>, default: undefined },
      absoluteStrokeWidth: { type: Boolean, default: undefined },
      color: { type: String, default: undefined },
      accentColor: { type: String, default: undefined },
      dimOpacity: { type: [Number, String] as PropType<number | string>, default: undefined },
    },
  },
);

/**
 * App-wide defaults without a wrapper component: `app.use(createAzlanIcons({ size: 24 }))`.
 * A reactive object can be passed to change them at runtime.
 */
export function createAzlanIcons(defaults: AzlanIconDefaults): Plugin {
  return {
    install(app) {
      app.provide(
        ICON_DEFAULTS,
        computed(() => definedOnly({ ...defaults })),
      );
    },
  };
}
