
self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  event.respondWith(fetch(event.request));
});

// إشعارات فورية: بتوصل من دالة push-send لما رسالة واتساب أو أوردر جديد يدخل.
self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch (error) {
    data = { body: event.data ? event.data.text() : '' };
  }
  const title = data.title || 'تافيلا';
  const options = {
    body: data.body || 'فيه جديد على تافيلا',
    icon: '/tavila-icon-192.png',
    badge: '/tavila-icon-192.png',
    dir: 'rtl',
    lang: 'ar',
    tag: data.tag || 'tavila',
    data: { url: data.url || '/' }
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

// الضغط على الإشعار بيفتح اللوحة على الشاشة الصح، ولو اللوحة مفتوحة بيكمّل عليها.
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || '/';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if ('focus' in client) {
          if ('navigate' in client) client.navigate(url);
          return client.focus();
        }
      }
      return self.clients.openWindow(url);
    })
  );
});
