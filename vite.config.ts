import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  // Load env file based on `mode` in the current working directory.
  // Set the third parameter to '' to load all env regardless of the `VITE_` prefix.
  const env = loadEnv(mode, '.', '');

  return {
    plugins: [react()],
    base: './', // Ensure relative paths for assets to match index.html
    define: {
      // This allows the code to access process.env.API_KEY in the browser.
      // 1. env.API_KEY: Comes from .env file (local dev)
      // 2. process.env.API_KEY: Comes from system variables (Netlify CI/CD)
      // 3. Fallback to empty string to prevent "process is not defined" reference errors if missing.
      'process.env.API_KEY': JSON.stringify(env.API_KEY || process.env.API_KEY || ''),
    },
    build: {
      outDir: 'dist',
      assetsDir: 'assets',
      sourcemap: false
    }
  };
});