import {
  type Context,
  createContext,
  createElement,
  type ReactElement,
  type ReactNode,
  useContext,
  useMemo,
} from 'react';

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

/** @internal Read by every icon. */
export const IconDefaultsContext: Context<AzlanIconDefaults> = createContext<AzlanIconDefaults>({});

export interface AzlanIconProviderProps extends AzlanIconDefaults {
  children?: ReactNode;
}

/**
 * Sets default props for every icon below it, so they don't have to be repeated.
 * Providers nest: an inner one overrides only the values it sets.
 */
export function AzlanIconProvider({
  children,
  size,
  strokeWidth,
  absoluteStrokeWidth,
  color,
  accentColor,
  dimOpacity,
}: AzlanIconProviderProps): ReactElement {
  const parent = useContext(IconDefaultsContext);
  const value = useMemo<AzlanIconDefaults>(() => {
    const own: AzlanIconDefaults = { size, strokeWidth, absoluteStrokeWidth, color, accentColor, dimOpacity };
    const set = Object.entries(own).filter(([, v]) => v !== undefined);
    return { ...parent, ...Object.fromEntries(set) };
  }, [parent, size, strokeWidth, absoluteStrokeWidth, color, accentColor, dimOpacity]);

  return createElement(IconDefaultsContext.Provider, { value }, children);
}
