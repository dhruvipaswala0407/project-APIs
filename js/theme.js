// Light/dark: saved choice, otherwise the device setting. Used by every page.
const rootEl = document.documentElement;
// fetch in LS
const savedTheme = localStorage.getItem('threadly.theme');
//Togger theme button
rootEl.dataset.theme = savedTheme;
const isDarkMode = () => {
  if (rootEl.dataset.theme) {
    return rootEl.dataset.theme === 'dark';
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
};
// check dark true // false
const updateThemeButton = (btn) => {
  const dark = isDarkMode();
  // button content 
  btn.textContent = dark ? '☀️' : '🌙';
  btn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
};

document.addEventListener('DOMContentLoaded', () => {
  const themeBtn = document.getElementById('themeBtn');
  if (!themeBtn) {
    return;
  }
  themeBtn.addEventListener('click', () => {
    const nextTheme = isDarkMode() ? 'light' : 'dark';
    rootEl.dataset.theme = nextTheme;
    localStorage.setItem('threadly.theme', nextTheme);
    updateThemeButton(themeBtn);
  });

  updateThemeButton(themeBtn);
});