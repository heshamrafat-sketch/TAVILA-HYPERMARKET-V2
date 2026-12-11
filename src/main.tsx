import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { installConnectionNotice } from './lib/connectionNotice';
import AppErrorBoundary from './AppErrorBoundary';
import { purgeLegacyPersonalStorage } from './lib/sessionOnlyStorage';
import './fonts.css';
import './index.css';
import './manager-v2.css';

// أول حاجة بتحصل: مسح أي بيانات شخصية أو أسرار كانت نسخة قديمة من الموقع
// خزنتها على الجهاز (باسوردات، رقم قومي، صور مستندات، طلبات، عناوين،
// إحداثيات، رقم كارت). التطبيق الجديد مش بيكتبها خالص.
purgeLegacyPersonalStorage();

const installWindow = window as Window & {
  __tavilaInstallPrompt?: Event;
};

window.addEventListener('beforeinstallprompt', (event: Event) => {
  event.preventDefault();
  installWindow.__tavilaInstallPrompt = event;
  window.dispatchEvent(new Event('tavila-beforeinstallprompt'));
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((error) => {
      console.error('TAVILA shortcut registration failed:', error);
    });
  });
}
const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error(
    'TAVILA could not start because the root element (#root) was not found.'
  );
}

installConnectionNotice();

createRoot(rootElement).render(
  <React.StrictMode>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  </React.StrictMode>
);

// أول ما التطبيق يترسم، شاشة البداية بتتشال.
requestAnimationFrame(() => {
  document.getElementById('tavila-boot')?.remove();
});
