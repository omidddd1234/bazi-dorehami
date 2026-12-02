import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';

export default defineConfig(() => {
  return {
    base: '/',
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        injectRegister: 'auto',
        includeAssets: [
          'app-logo.png',
          'icon.svg',
          'apple-touch-icon.png',
          'pwa-192x192.png',
          'pwa-maskable-192x192.png',
          'pwa-512x512.png',
          'pwa-maskable-512x512.png',
        ],
        manifest: {
          id: '/',
          name: 'بازی دورهمی',
          short_name: 'بازی دورهمی',
          description:
            'مجموعه بازی‌های دورهمی ایرانی شامل جاسوس، پانتومیم (ادابازی)، دُور و اسم رمز — کاملاً آفلاین و بدون نیاز به اینترنت.',
          theme_color: '#115738',
          background_color: '#F6F4EC',
          display: 'standalone',
          display_override: ['standalone', 'minimal-ui'],
          orientation: 'portrait',
          start_url: '/',
          scope: '/',
          dir: 'rtl',
          lang: 'fa',
          categories: ['games', 'entertainment'],
          prefer_related_applications: false,
          icons: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'maskable',
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
          screenshots: [
            {
              src: '/screenshot-narrow.png',
              sizes: '540x960',
              type: 'image/png',
              form_factor: 'narrow',
              label: 'صفحه اصلی بازی دورهمی',
            },
            {
              src: '/screenshot-wide.png',
              sizes: '1280x720',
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
              url: '/?game=spy',
              icons: [{src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png'}],
            },
            {
              name: 'پانتومیم (ادابازی)',
              short_name: 'پانتومیم',
              description: 'شروع سریع مسابقه پانتومیم',
              url: '/?game=pantomime',
              icons: [{src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png'}],
            },
            {
              name: 'بازی دُور',
              short_name: 'دُور',
              description: 'شروع سریع بازی بمب زمان‌دار دُور',
              url: '/?game=dowr',
              icons: [{src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png'}],
            },
            {
              name: 'بازی اسم رمز',
              short_name: 'اسم رمز',
              description: 'شروع سریع بازی اسم رمز',
              url: '/?game=codenames',
              icons: [{src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png'}],
            },
          ],
          launch_handler: {
            client_mode: ['navigate-existing', 'auto'],
          },
        },
        workbox: {
          // Precache ONLY lightweight core shell, local fonts, JSON, SVGs and PWA icons
          // so Android Chrome never freezes downloading 25+ MB of audio/images on first visit.
          globPatterns: ['**/*.{js,css,html,woff2,json,svg,ico}'],
          globIgnores: [
            '**/assets/aistudio/**',
            '**/assets/audio/**',
            '**/assets/codenames/**',
            '**/assets/roles/**',
            '**/assets/scenarios/**',
            '**/assets/app/**',
            '**/screenshot-*.png',
          ],
          maximumFileSizeToCacheInBytes: 10 * 1024 * 1024,
          cleanupOutdatedCaches: true,
          clientsClaim: true,
          skipWaiting: true,
          navigateFallback: '/index.html',
          navigateFallbackDenylist: [
            /^\/sw\.js$/,
            /^\/manifest\.webmanifest$/,
            /^\/\.well-known\//,
          ],
          runtimeCaching: [
            {
              // Audio assets with Range Requests support for smooth Chrome Android streaming & offline playback
              urlPattern: /\.(?:mp3|wav|ogg)$/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'audio-assets-cache',
                expiration: {
                  maxEntries: 30,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
                rangeRequests: true,
              },
            },
            {
              // All game artwork, character portraits, and UI images cached on demand with CacheFirst
              urlPattern: /\.(?:png|jpg|jpeg|svg|webp|ico)$/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'image-assets-cache',
                expiration: {
                  maxEntries: 300,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /\.(?:woff2|woff|ttf|otf)$/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'font-assets-cache',
                expiration: {
                  maxEntries: 50,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },
        devOptions: {
          enabled: true,
          type: 'module',
        },
      }),
      {
        name: 'prepare-dist-for-cloudflare-pwa',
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
          // Ensure public/.well-known (for PWABuilder TWA assetlinks.json) is copied into dist/.well-known
          const wellKnownSrc = path.resolve(__dirname, 'public/.well-known');
          const wellKnownDist = path.resolve(distDir, '.well-known');
          if (fs.existsSync(distDir) && fs.existsSync(wellKnownSrc)) {
            fs.cpSync(wellKnownSrc, wellKnownDist, {recursive: true, force: true});
          }
          // Strip raw AI Studio upload archive from dist so Cloudflare deploy stays lean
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
