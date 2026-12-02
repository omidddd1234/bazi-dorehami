import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

// Register VitePWA Workbox Service Worker with fallback to /service-worker.js for PWABuilder APK compliance
if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  try {
    registerSW({
      immediate: true,
      onRegisterError() {
        navigator.serviceWorker.register('/service-worker.js').catch(() => {});
      },
    });
  } catch {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/service-worker.js').catch(() => {});
    });
  }
}

createRoot(document.getElementById('root')!).render(<App />);

