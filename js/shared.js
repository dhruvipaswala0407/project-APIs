'use strict';
/* Shared by pages/*.html. Reads the SAME storage as the feed (js/app.js), so saved posts connect everywhere. */
const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KEY = 'threadly.v1', S = JSON.parse(localStorage.getItem(KEY) || 'null') || { me: { name: 'You', color: '#4b3fe0' }, saved: [], liked: [], posts: [] };
S.saved = S.saved || []; S.posts = S.posts || []; S.pinCache = S.pinCache || {};
const persist = () => localStorage.setItem(KEY, JSON.stringify(S));
const lget = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }, lset = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const byId = id => S.posts.find(p => p.id === id) || S.pinCache[id];
function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('show'); setTimeout(() => e.classList.remove('show'), 1800) }
function avatarInit() { const a = $('#meBtn'); if (a) { a.textContent = (S.me.name?.[0] || '?').toUpperCase(); a.style.background = S.me.color } }
async function rapid(api, params) {
    if (!api.key) throw Error('no key set in js/config.js');
    const r = await fetch(`https://${api.host}${api.path}?` + new URLSearchParams(params), { headers: { 'x-rapidapi-key': api.key, 'x-rapidapi-host': api.host } });
    if (!r.ok) throw Error('API ' + r.status); return r.json()
}
