import { element } from './dom.js';
// All three pages share the same switch and accessible label.
const toggle = document.createElement('button');
toggle.type = 'button';
toggle.className = 'theme-toggle';
toggle.setAttribute('role', 'switch');
toggle.setAttribute('aria-label', 'Light mode');
toggle.innerHTML = `
  <svg aria-hidden="true" viewBox="0 0 24 24">
    <path d="M21 14A9.2 9.2 0 0 1 10 3a9.2 9.2 0 1 0 11 11Z"/>
  </svg>
  <svg aria-hidden="true" viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="4"/>
    <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>
  </svg>`;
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
element('header').append(toggle);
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
