import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import AppErrorBoundary from './AppErrorBoundary';
import './index.css';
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

createRoot(rootElement).render(
  <React.StrictMode>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  </React.StrictMode>
);
