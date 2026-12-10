import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // GitHub Pages serves this repo from a project subpath. Netlify serves from
  // the domain root, so opt into the subpath only in the Pages workflow.
  base: process.env.DEPLOY_TARGET === 'github-pages' ? '/AppreciateA/' : '/',
  plugins: [react(), tailwindcss()],
});
