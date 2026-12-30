import { defineConfig, type UserConfig } from 'tsdown';

const config: UserConfig = defineConfig({
  entry: ['src/index.ts'],
  format: 'esm',
  platform: 'neutral',
  // Keeps one output file per icon so bundlers can drop unused icons.
  unbundle: true,
  // Icons read context and use hooks, so in Next.js (App Router) every module must be a client module,
  // which still lets Server Components render them. Only the JS gets it: in a .d.ts it is a type error.
  banner: { js: "'use client';" },
  dts: true,
  clean: true,
  publint: true,
  attw: { profile: 'esm-only', level: 'error' },
});

export default config;
