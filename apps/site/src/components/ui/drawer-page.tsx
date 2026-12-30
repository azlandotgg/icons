'use client';

import { Drawer } from '@base-ui/react/drawer';
import type { CSSProperties, ReactNode } from 'react';
import './panel-drawer.css';

export function DrawerPage({ children }: { children: ReactNode }) {
  return (
    <Drawer.Provider>
      <Drawer.Indent
        className="drawer-page"
        // Anchor the scale to the visible portion of the window-scrolled icon grid.
        style={({ active }) => (active ? ({ '--page-offset': `${window.scrollY}px` } as CSSProperties) : {})}
      >
        {children}
      </Drawer.Indent>
    </Drawer.Provider>
  );
}
