import {createRoot} from 'react-dom/client';
import '@fontsource/vazirmatn/400.css';
import '@fontsource/vazirmatn/500.css';
import '@fontsource/vazirmatn/600.css';
import '@fontsource/vazirmatn/700.css';
import '@fontsource/vazirmatn/800.css';
import '@fontsource/vazirmatn/900.css';
import '@fontsource/lalezar/400.css';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

// Detect native Capacitor APK / non-HTTP WebView where all assets are already bundled offline
const isCapacitorNative =
  typeof window !== 'undefined' &&
  (Boolean(
    (window as unknown as {Capacitor?: {isNativePlatform?: () => boolean}}).Capacitor?.isNativePlatform?.(),
  ) ||
    window.location.protocol === 'capacitor:' ||
    window.location.protocol === 'file:');

// Register Service Worker only on standard web http/https (not needed inside offline Capacitor APK)
if (
  !isCapacitorNative &&
  typeof window !== 'undefined' &&
  'serviceWorker' in navigator &&
  (window.location.protocol === 'https:' || window.location.protocol === 'http:')
) {
  try {
    registerSW({
      immediate: true,
      onRegisterError() {
        navigator.serviceWorker.register('./service-worker.js').catch(() => {});
      },
    });
  } catch {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./service-worker.js').catch(() => {});
    });
  }
}

createRoot(document.getElementById('root')!).render(<App />);

