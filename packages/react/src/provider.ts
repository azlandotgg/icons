import {
  type Context,
  createContext,
  createElement,
  type ReactElement,
  type ReactNode,
  useContext,
  useMemo,
} from 'react';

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

/** @internal Read by every icon. */
export const IconDefaultsContext: Context<AzlanIconDefaults> = createContext<AzlanIconDefaults>({});

export interface AzlanIconProviderProps extends AzlanIconDefaults {
  children?: ReactNode;
}

/** Nested providers override only the values they specify. */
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
