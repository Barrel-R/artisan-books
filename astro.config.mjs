import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import vercel from '@astrojs/vercel';
import { loadEnv } from 'vite';

const mode = process.argv.includes('dev') ? 'development' : 'production';
const supabaseUrl = loadEnv(mode, process.cwd(), 'PUBLIC_SUPABASE_').PUBLIC_SUPABASE_URL;
const storage = supabaseUrl?.trim() ? new URL(supabaseUrl.trim()) : undefined;
const remotePatterns = storage ? [{
  protocol: storage.protocol.slice(0, -1),
  hostname: storage.hostname,
  port: storage.port,
  pathname: '/storage/v1/object/public/books-media/**',
}] : [];

export default defineConfig({
  output: 'server',
  adapter: vercel({
    imageService: true,
    imagesConfig: {
      sizes: [128, 256, 320, 480, 640, 960, 1280],
      formats: ['image/webp'],
      remotePatterns: remotePatterns.map((pattern) => ({
        ...pattern,
        hostname: `^${pattern.hostname.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`,
        pathname: '^/storage/v1/object/public/books-media/.*$',
      })),
      localPatterns: [{ pathname: '^/images/.*$' }],
    },
  }),
  image: { remotePatterns },
  vite: {
    plugins: [tailwindcss()],
  },
});
