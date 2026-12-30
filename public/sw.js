// Android Chrome only shows notifications through a service worker. This file does
// nothing else: no caching and no background push.
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: "window" }).then((tabs) => (tabs[0] ? tabs[0].focus() : self.clients.openWindow("/"))),
  );
});
