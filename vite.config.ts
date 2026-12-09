import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';
import fs from 'node:fs';

const CROSS_ORIGIN_HEADERS = {
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Embedder-Policy': 'credentialless',
};

function adsenseSyncPlugin(publisherId: string): Plugin {
  const normalized = publisherId.startsWith('ca-')
    ? publisherId
    : publisherId.startsWith('pub-')
    ? `ca-${publisherId}`
    : `ca-pub-${publisherId}`;
  const adsTxtId = normalized.slice(3);

  return {
    name: 'reeltext-adsense-sync',
    transformIndexHtml(html) {
      return html.replace(/ca-pub-\d{10,20}/g, normalized);
    },
    closeBundle() {
      const distAdsTxt = path.resolve(__dirname, 'dist', 'ads.txt');
      if (fs.existsSync(path.dirname(distAdsTxt))) {
        fs.writeFileSync(
          distAdsTxt,
          `google.com, ${adsTxtId}, DIRECT, f08c47fec0942fa0\n`,
          'utf8',
        );
      }
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const publisherId = (env.VITE_ADSENSE_PUBLISHER_ID || 'ca-pub-2791898546368668').trim();

  return {
    plugins: [react(), tailwindcss(), adsenseSyncPlugin(publisherId)],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    server: {
      headers: CROSS_ORIGIN_HEADERS,
    },
    preview: {
      headers: CROSS_ORIGIN_HEADERS,
    },
    optimizeDeps: {
      exclude: ['@ffmpeg/ffmpeg', '@ffmpeg/util'],
    },
    build: {
      target: 'esnext',
      sourcemap: false,
    },
  };
});
