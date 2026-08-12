import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // Project Pages sites are served from https://<user>.github.io/<repo>/, so
  // built asset URLs must be prefixed with the repo name. Local dev and
  // preview still serve from the root.
  base: process.env.GITHUB_PAGES === 'true' ? '/Streaky/' : '/',
  server: {
    port: 3000,
    open: true
  }
});
