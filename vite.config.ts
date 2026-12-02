import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';

export default defineConfig(() => {
  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        manifestFilename: 'manifest.json',
        includeAssets: [
          'manifest.json',
          'service-worker.js',
          'app-logo.png',
          'icon.svg',
          'apple-touch-icon.png',
          'pwa-192x192.png',
          'pwa-512x512.png',
          'pwa-maskable-512x512.png',
        ],
        manifest: {
          id: './',
          name: 'بازی دورهمی — مجموعه بازی‌های گروهی (جاسوس، پانتومیم، دُور، اسم رمز)',
          short_name: 'بازی دورهمی',
          description:
            'مجموعه کامل بازی‌های دورهمی ایرانی شامل جاسوس حرفه‌ای (۲۴ نقش و ۸ سناریو)، پانتومیم (ادابازی)، بازی دُور و بازی اسم رمز بدون نیاز به اینترنت.',
          theme_color: '#115738',
          background_color: '#F6F4EC',
          display: 'standalone',
          display_override: ['standalone', 'window-controls-overlay'],
          orientation: 'portrait',
          start_url: './',
          scope: './',
          dir: 'rtl',
          lang: 'fa',
          categories: ['games', 'entertainment'],
          prefer_related_applications: false,
          icons: [
            {
              src: './pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: './pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: './pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
          screenshots: [
            {
              src: './pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              form_factor: 'narrow',
              label: 'صفحه اصلی بازی دورهمی',
            },
            {
              src: './pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              form_factor: 'wide',
              label: 'مجموعه بازی‌های دورهمی ایرانی',
            },
          ],
          shortcuts: [
            {
              name: 'بازی جاسوس',
              short_name: 'جاسوس',
              description: 'شروع سریع بازی جاسوس حرفه‌ای',
              url: './?game=spy',
              icons: [{src: './pwa-192x192.png', sizes: '192x192', type: 'image/png'}],
            },
            {
              name: 'پانتومیم (ادابازی)',
              short_name: 'پانتومیم',
              description: 'شروع سریع مسابقه پانتومیم',
              url: './?game=pantomime',
              icons: [{src: './pwa-192x192.png', sizes: '192x192', type: 'image/png'}],
            },
            {
              name: 'بازی دُور',
              short_name: 'دُور',
              description: 'شروع سریع بازی بمب زمان‌دار دُور',
              url: './?game=dowr',
              icons: [{src: './pwa-192x192.png', sizes: '192x192', type: 'image/png'}],
            },
            {
              name: 'بازی اسم رمز',
              short_name: 'اسم رمز',
              description: 'شروع سریع بازی اسم رمز',
              url: './?game=codenames',
              icons: [{src: './pwa-192x192.png', sizes: '192x192', type: 'image/png'}],
            },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,svg,jpg,json,woff,woff2,mp3}'],
          globIgnores: ['**/assets/aistudio/**'],
          navigateFallback: 'index.html',
          cleanupOutdatedCaches: true,
          clientsClaim: true,
          skipWaiting: true,
          maximumFileSizeToCacheInBytes: 15 * 1024 * 1024,
        },
        devOptions: {
          enabled: true,
          type: 'module',
        },
      }),
      {
        name: 'clean-dist-for-capacitor-apk',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          // Copy unbundled src/assets if present
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
          // Strip raw AI Studio upload archive from dist so APK stays lean (~23MB instead of 165MB)
          const rawAiStudioDir = path.resolve(distDir, 'assets/aistudio');
          if (fs.existsSync(rawAiStudioDir)) {
            fs.rmSync(rawAiStudioDir, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
