import { element } from './dom.js';
const toggle = element('.theme-toggle');
const preference = matchMedia('(prefers-color-scheme: dark)');
const key = 'portfolio-theme';
let override = null;
function applyTheme() {
    const dark = override === null ? preference.matches : override === 'dark';
    document.documentElement.toggleAttribute('data-dark', dark);
    toggle.setAttribute('aria-checked', String(!dark));
    toggle.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
    window.dispatchEvent(new Event('themechange'));
}
function restoreTheme() {
    try {
        override = localStorage.getItem(key);
    }
    catch {
        // Keep the in-memory choice if storage is blocked.
    }
    applyTheme();
}
restoreTheme();
preference.addEventListener('change', applyTheme);
window.addEventListener('pageshow', restoreTheme);
window.addEventListener('storage', restoreTheme);
toggle.hidden = false;
toggle.onclick = () => {
    override = document.documentElement.hasAttribute('data-dark') ? 'light' : 'dark';
    applyTheme();
    try {
        localStorage.setItem(key, override);
    }
    catch {
        // The choice still applies on this page.
    }
};
