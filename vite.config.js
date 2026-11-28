import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

const local = relative => fileURLToPath(new URL(relative, import.meta.url));

export default defineConfig({
  base: './',
  resolve: { alias: {
    'recharts': local('./vendor/recharts/Recharts.cjs'),
    'prop-types': local('./vendor/prop-types/index.cjs'),
  } },
  optimizeDeps: { include: ['recharts', 'prop-types'] },
  esbuild: { jsx: 'automatic' },
  build: {
    target: 'es2019',
    modulePreload: false,
    commonjsOptions: { include: [/node_modules/, /vendor/] },
    rollupOptions: { output: { format: 'iife', inlineDynamicImports: true } }
  },
  plugins: [{
    name: 'abrir-desde-archivo',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        return html.replace(/<script type="module" crossorigin/g, '<script defer')
          .replace(/<link rel="stylesheet" crossorigin/g, '<link rel="stylesheet"');
      }
    }
  }]
});

