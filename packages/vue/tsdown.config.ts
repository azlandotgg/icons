import { defineConfig, type UserConfig } from 'tsdown';

const config: UserConfig = defineConfig({
  entry: ['src/index.ts'],
  format: 'esm',
  platform: 'neutral',
  // Keeps one output file per icon so bundlers can drop unused icons.
  unbundle: true,
  dts: true,
  clean: true,
  publint: true,
  attw: { profile: 'esm-only', level: 'error' },
});

export default config;
