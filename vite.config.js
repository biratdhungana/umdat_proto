import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { sharedDemoPlugin } from './src/server/middleware.js';

export default defineConfig({
  base: './',
  plugins: [react(), viteSingleFile(), sharedDemoPlugin()],
  build: {
    // Keep the CSS exactly as written (no automatic rewriting of rules).
    cssMinify: false,
  },
});
