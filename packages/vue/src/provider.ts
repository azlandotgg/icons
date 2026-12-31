import {
  type ComponentObjectPropsOptions,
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

/** Shared appearance defaults. Explicit icon props take precedence. */
export interface AzlanIconDefaults {
  /** Width and height unless overridden by CSS. @default 20 */
  size?: number | string;
  /** Outline stroke width. Filled icons keep their drawn weight. @default 1.5 */
  strokeWidth?: number | string;
  /** Keep outline strokes at a fixed pixel width as the icon scales. @default false */
  absoluteStrokeWidth?: boolean;
  /** Icon color. @default currentColor */
  color?: string;
  /** Modifier color. Inherits the icon color by default. */
  accentColor?: string;
  /** Opacity of inactive segments, such as weak Wi-Fi arcs. @default 0.35 */
  dimOpacity?: number | string;
}

// An absent Boolean normally becomes false in Vue, which would override inherited defaults.
export const defaultProps: ComponentObjectPropsOptions<AzlanIconDefaults> = {
  size: { type: [Number, String] as PropType<number | string>, default: undefined },
  strokeWidth: { type: [Number, String] as PropType<number | string>, default: undefined },
  absoluteStrokeWidth: { type: Boolean, default: undefined },
  color: { type: String, default: undefined },
  accentColor: { type: String, default: undefined },
  dimOpacity: { type: [Number, String] as PropType<number | string>, default: undefined },
};

/** @internal Read by every icon. A computed ref, so icons update when the defaults change. */
export const ICON_DEFAULTS: InjectionKey<ComputedRef<AzlanIconDefaults>> = Symbol('azlan-icons-defaults');

const definedOnly = (defaults: AzlanIconDefaults): AzlanIconDefaults =>
  Object.fromEntries(Object.entries(defaults).filter(([, value]) => value !== undefined));

export type AzlanIconProviderProps = AzlanIconDefaults;

/** Nested providers override only the values they specify. */
export const AzlanIconProvider: DefineSetupFnComponent<AzlanIconProviderProps> = defineComponent(
  (props: AzlanIconProviderProps, { slots }) => {
    const parent = inject(ICON_DEFAULTS, null);
    provide(
      ICON_DEFAULTS,
      computed(() => ({ ...parent?.value, ...definedOnly(props) })),
    );
    return () => slots.default?.();
  },
  {
    name: 'AzlanIconProvider',
    props: defaultProps,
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
        computed(() => definedOnly(defaults)),
      );
    },
  };
}
