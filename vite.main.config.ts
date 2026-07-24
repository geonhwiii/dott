import { defineConfig } from 'vite';
import packageJson from './package.json';

// electron-forge's default `rollupOptions.external` is an array, and Vite's
// mergeConfig concatenates arrays (not calls functions) when merging config
// files — so `external` here must stay an array, not a filter function, or
// it silently gets swallowed and every dependency (incl. native addons like
// better-sqlite3) ends up bundled, breaking their runtime binding resolution.
const external = Object.keys(packageJson.dependencies ?? {});

// https://vitejs.dev/config
export default defineConfig({
  build: {
    rollupOptions: {
      external,
      output: {
        entryFileNames: 'main.js',
      },
    },
  },
});
