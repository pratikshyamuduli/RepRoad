// Theme choice. Dark is the default. The choice is saved on this phone only.
// The current theme is the data-theme attribute on <html>, and CSS does the rest.
export type Theme = "dark" | "light";

const THEME_KEY = "reproad.theme";
const SPLASH_KEY = "reproad.splash";
const CHANGED = "reproad:theme";

/** Browser toolbar colours. They match --bg in globals.css. */
export const TOOLBAR: Record<Theme, string> = { dark: "#111214", light: "#F3F4F6" };

/**
 * Runs in <head> before the first paint, so the wrong theme never flashes.
 * It also marks the splash as seen, so it plays once per browser session.
 */
export const BOOT_SCRIPT = `(function(){var d=document.documentElement;
try{if(localStorage.getItem("${THEME_KEY}")==="light"){d.dataset.theme="light";document.querySelector("meta[name=theme-color]").content="${TOOLBAR.light}"}}catch(e){}
try{if(sessionStorage.getItem("${SPLASH_KEY}")){d.dataset.splash="seen"}else{sessionStorage.setItem("${SPLASH_KEY}","1")}}catch(e){}
})()`;

export function readTheme(): Theme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

export function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelector("meta[name=theme-color]")?.setAttribute("content", TOOLBAR[theme]);
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Private mode can block storage. The theme still changes for this visit.
  }
  window.dispatchEvent(new Event(CHANGED));
}

export function onThemeChange(callback: () => void) {
  window.addEventListener(CHANGED, callback);
  return () => window.removeEventListener(CHANGED, callback);
}
