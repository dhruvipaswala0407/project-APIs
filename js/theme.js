/* Light/dark: saved choice, otherwise the device setting. Used by every page. */
(function () {
    var d = document.documentElement, t = localStorage.getItem('threadly.theme'); if (t) d.dataset.theme = t;
    addEventListener('DOMContentLoaded', function () {
        var b = document.getElementById('themeBtn'); if (!b) return;
        function dark() { return d.dataset.theme ? d.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches }
        function sync() { var k = dark(); b.textContent = k ? '☀️' : '🌙'; b.setAttribute('aria-label', k ? 'Switch to light mode' : 'Switch to dark mode') }
        b.onclick = function () { var n = dark() ? 'light' : 'dark'; d.dataset.theme = n; localStorage.setItem('threadly.theme', n); sync() }; sync()
    })
})();
