// Browser notifications while the app is open. Not every phone supports them,
// so everything here is allowed to fail quietly.

/** Asks once. Returns true when notifications can be shown. */
export async function askToNotify() {
  if (!("Notification" in window) || !("serviceWorker" in navigator)) return false;
  try {
    if ((await Notification.requestPermission()) !== "granted") return false;
    await navigator.serviceWorker.register("/sw.js");
    return true;
  } catch {
    return false;
  }
}

export async function notify(title: string, body: string) {
  if (!("Notification" in window) || Notification.permission !== "granted") return;
  try {
    const worker = await navigator.serviceWorker.getRegistration();
    await worker?.showNotification(title, { body, icon: "/icon-192.png", tag: "water" });
  } catch {
    // The in-app message has already been shown.
  }
}
