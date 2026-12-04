'use strict';
/* ========= CONFIG: add your RapidAPI key =========
   WARNING: a key here is visible to every visitor. Use a backend proxy in production. */
const CONFIG = {
  // Empty key = that feature runs in demo mode. Paste each key inside its own quotes.
  PIN:  { key: '6ba711c1c5msha93c1889e000a5dp12a21cjsn6fb2c0743d72', host: 'pinterest-scraper-v2.p.rapidapi.com', path: '/pins/', param: 'query' }, // VERIFY path on RapidAPI Endpoints tab
  AMZ:  { key: '6ba711c1c5msha93c1889e000a5dp12a21cjsn6fb2c0743d72', host: 'real-time-amazon-data.p.rapidapi.com', path: '/search' }
};
const CATS = ['All','Streetwear','Formal','Casual','Ethnic','Summer','Winter','Accessories'];
const KEY = 'threadly.v1';
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = () => Math.random().toString(36).slice(2, 9);

/* ---------- state ---------- */
const seed = () => ({
  me: { name: 'You', bio: 'Tell people about your style.', color: '#4b3fe0', color2: '#e8456b' },
  saved: [], liked: [],
  posts: [
    ['Oversized denim + white sneakers','Streetwear',311,'streetwear denim'],
    ['Linen set for a humid day','Summer',312,'linen summer'],
    ['Navy blazer, no tie','Formal',313,'navy blazer'],
    ['Layered wool for 5°C','Winter',314,'wool coat'],
    ['Kurta with jutti, simple','Ethnic',315,'kurta'],
    ['Minimal gold jewellery stack','Accessories',316,'gold jewellery']
  ].map(([title, category, n, tags], i) => ({
    id: uid(), title, category, tags, author: ['Aarav','Meera','Kabir','Isha','Dev','Nia'][i],
    desc: 'Sample post. Edit or delete it.', img: `https://picsum.photos/seed/${n}/500/${i % 2 ? 700 : 600}`,
    likes: 5 + i * 7, comments: [], created: Date.now() - i * 3600e3 * 5, own: false
  }))
});
let S = JSON.parse(localStorage.getItem(KEY) || 'null') || seed();
const persist = () => localStorage.setItem(KEY, JSON.stringify(S));
let view = { sort: 'latest', cat: 'All', q: '', savedOnly: false, remote: [] };

/* ---------- APIs ---------- */
async function rapid(api, params) {
  const url = `https://${api.host}${api.path}?` + new URLSearchParams(params);
  const r = await fetch(url, { headers: { 'x-rapidapi-key': api.key, 'x-rapidapi-host': api.host } });
  if (!r.ok) throw new Error(`API ${r.status}`);
  return r.json();
}
// Pinterest response shape is unverified: this tries common field names. Adjust after checking real output.
function normPin(x, i) {
  const img = x.image_url || x.image || x.images?.orig?.url || x.images?.['736x']?.url || x.thumbnail || x.media?.url;
  return img && { id: 'pin' + (x.id || i), title: x.title || x.grid_title || x.description || 'Pinterest pin', desc: x.description || '',
    img, author: x.pinner?.username || x.user?.username || 'Pinterest', category: view.cat, tags: '', likes: 0, comments: [],
    created: Date.now() - i * 1000, remote: true, link: x.link || x.url };
}
async function loadPins() {
  view.remote = [];
  const term = [view.q, view.cat !== 'All' ? view.cat : '', 'outfit'].filter(Boolean).join(' ');
  if (!CONFIG.PIN.key) return setStatus('Demo mode: add the Pinterest key in app.js for live Pinterest pins.');
  setStatus('Loading Pinterest pins…');
  try {
    const d = await rapid(CONFIG.PIN, { [CONFIG.PIN.param]: term });
    const list = d.data?.pins || d.pins || d.results || d.data || (Array.isArray(d) ? d : []);
    view.remote = list.map(normPin).filter(Boolean);
    setStatus(view.remote.length ? '' : 'Pinterest returned no usable pins. Check the field mapping in normPin().');
  } catch (e) { setStatus('Pinterest request failed (' + e.message + '). Showing local posts only.'); }
  render();
}
async function shopLook(post, box) {
  if (!CONFIG.AMZ.key) { box.innerHTML = '<p class="tag">Add the Amazon key in app.js to load Amazon products.</p>'; return; }
  box.textContent = 'Searching Amazon…';
  try {
    const q = (post.tags || post.title) + ' ' + (post.category !== 'All' ? post.category : '') + ' clothing';
    const d = await rapid(CONFIG.AMZ, { query: q, page: 1, country: 'US' });
    const items = (d.data?.products || []).slice(0, 8);
    box.innerHTML = items.length ? `<div class="products">${items.map(p => `<a class="prod" target="_blank" rel="noopener sponsored" href="${esc(p.product_url)}">
      <img loading="lazy" src="${esc(p.product_photo)}" alt=""><span>${esc((p.product_title || '').slice(0, 60))}</span><b>${esc(p.product_price || '')}</b></a>`).join('')}</div>` : 'No products found.';
  } catch (e) { box.textContent = 'Amazon request failed: ' + e.message; }
}

/* ---------- rendering ---------- */
function setStatus(t) { $('#status').textContent = t; }
function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('show'); setTimeout(() => e.classList.remove('show'), 1800); }
const score = p => p.likes * 2 + p.comments.length * 3;
function visible() {
  const q = view.q.toLowerCase();
  let list = [...S.posts, ...view.remote].filter(p =>
    (view.cat === 'All' || p.category === view.cat) &&
    (!view.savedOnly || S.saved.includes(p.id)) &&
    (!q || [p.title, p.desc, p.tags, p.author].join(' ').toLowerCase().includes(q)));
  return list.sort((a, b) => view.sort === 'latest' ? b.created - a.created : score(b) - score(a));
}
function render() {
  const m = S.me;
  $('#banner').style.background = `linear-gradient(120deg,${m.color},${m.color2})`;
  $('#bName').textContent = m.name; $('#bBio').textContent = m.bio;
  for (const a of [$('#bAvatar'), $('#meBtn')]) { a.textContent = m.name[0]?.toUpperCase() || '?'; a.style.background = m.color; }
  $('#cats').innerHTML = CATS.map(c => `<button data-cat="${c}" class="${c === view.cat && !view.savedOnly ? 'on' : ''}">${c}</button>`).join('');
  $('#savedBtn').classList.toggle('on', view.savedOnly);
  $('#savedCount').textContent = S.saved.length;
  document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.sort === view.sort));
  const list = visible();
  $('#grid').innerHTML = list.length ? list.map(card).join('') :
    `<p class="empty">${view.savedOnly ? 'Nothing saved yet. Tap Save on any post.' : 'No posts match. Try another category or create one.'}</p>`;
}
const card = p => `<article class="card" data-id="${p.id}">
  <img loading="lazy" src="${esc(p.img)}" alt="${esc(p.title)}" data-open>
  <div class="meta"><h3 data-open>${esc(p.title)}</h3>
  <div class="row"><span>${esc(p.author)} <span class="tag">${esc(p.category)}</span></span>
  <span><button class="icon ${S.liked.includes(p.id) ? 'on' : ''}" data-like aria-label="Like">♥ ${p.likes}</button>
  <button class="icon ${S.saved.includes(p.id) ? 'on' : ''}" data-save>${S.saved.includes(p.id) ? 'Saved' : 'Save'}</button></span></div></div></article>`;

/* ---------- modal ---------- */
const find = id => S.posts.find(p => p.id === id) || view.remote.find(p => p.id === id);
function open(html) { $('#sheet').innerHTML = html; $('#modal').hidden = false; }
function close() { $('#modal').hidden = true; }
function openPost(id) {
  const p = find(id); if (!p) return;
  open(`<div class="detail"><img src="${esc(p.img)}" alt="${esc(p.title)}"><div data-id="${p.id}">
    <h2>${esc(p.title)}</h2><p class="tag">${esc(p.author)} · ${esc(p.category)}</p><p>${esc(p.desc)}</p>
    <div class="acts"><button class="btn" data-like>♥ ${p.likes}</button><button class="btn" data-save>${S.saved.includes(p.id) ? 'Saved' : 'Save'}</button>
    <button class="btn shop" data-shop>Shop this look</button>
    ${p.own ? '<button class="btn" data-edit>Edit</button><button class="btn danger" data-del>Delete</button>' : ''}
    <button class="btn" data-close>Close</button></div>
    <div id="shopOut"></div>
    <div class="shopbox"><h3>Comments (${p.comments.length})</h3>
    ${p.comments.map(c => `<div class="cm"><b>${esc(c.by)}</b>${esc(c.text)}</div>`).join('') || '<p class="tag">No comments yet.</p>'}
    <form class="form" id="cmForm" style="margin:10px 0 0;max-width:none"><input name="t" required maxlength="300" placeholder="Add a comment" aria-label="Comment"><button class="btn primary">Post comment</button></form></div></div></div>`);
  $('#cmForm').onsubmit = e => { e.preventDefault(); p.comments.push({ by: S.me.name, text: e.target.t.value.trim() }); persist(); openPost(id); render(); };
}
function openEditor(id) {
  const p = id ? find(id) : {};
  open(`<form class="form" id="pf"><h2>${id ? 'Edit post' : 'New post'}</h2>
    <label>Title<input name="title" required maxlength="80" value="${esc(p.title)}"></label>
    <label>Image URL<input name="img" type="url" required placeholder="https://…" value="${esc(p.img)}"></label>
    <label>Category<select name="category">${CATS.slice(1).map(c => `<option ${c === p.category ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
    <label>Tags (used for Amazon search)<input name="tags" placeholder="denim jacket, sneakers" value="${esc(p.tags)}"></label>
    <label>Description<textarea name="desc" rows="3">${esc(p.desc)}</textarea></label>
    <div class="acts"><button class="btn primary">${id ? 'Save changes' : 'Publish'}</button><button type="button" class="btn" data-close>Cancel</button></div></form>`);
  $('#pf').onsubmit = e => {
    e.preventDefault(); const f = Object.fromEntries(new FormData(e.target));
    if (id) Object.assign(p, f); else S.posts.unshift({ id: uid(), author: S.me.name, likes: 0, comments: [], created: Date.now(), own: true, ...f });
    persist(); close(); render(); toast(id ? 'Changes saved' : 'Published');
  };
}
function openProfile() {
  const m = S.me;
  open(`<form class="form" id="mf"><h2>Customise profile</h2>
    <label>Display name<input name="name" required maxlength="30" value="${esc(m.name)}"></label>
    <label>Bio<textarea name="bio" rows="3" maxlength="160">${esc(m.bio)}</textarea></label>
    <label>Avatar and banner colour<input name="color" type="color" value="${m.color}"></label>
    <label>Banner second colour<input name="color2" type="color" value="${m.color2}"></label>
    <div class="acts"><button class="btn primary">Save profile</button><button type="button" class="btn" data-close>Cancel</button></div></form>`);
  $('#mf').onsubmit = e => { e.preventDefault(); Object.assign(S.me, Object.fromEntries(new FormData(e.target))); persist(); close(); render(); toast('Profile saved'); };
}

/* ---------- events ---------- */
const toggle = (arr, id) => { const i = arr.indexOf(id); i < 0 ? arr.push(id) : arr.splice(i, 1); return i < 0; };
document.addEventListener('click', e => {
  const t = e.target, host = t.closest('[data-id]'), id = host?.dataset.id;
  if (t.closest('[data-close]') || t.id === 'modal') return close();
  if (t.closest('[data-open]')) return openPost(id);
  if (t.closest('[data-like]')) { const p = find(id); p.likes += toggle(S.liked, id) ? 1 : -1; persist(); render(); if (!$('#modal').hidden) openPost(id); return; }
  if (t.closest('[data-save]')) { toast(toggle(S.saved, id) ? 'Saved' : 'Removed from saved'); persist(); render(); if (!$('#modal').hidden) openPost(id); return; }
  if (t.closest('[data-shop]')) return shopLook(find(id), $('#shopOut'));
  if (t.closest('[data-edit]')) return openEditor(id);
  if (t.closest('[data-del]')) { if (t.dataset.sure) { S.posts = S.posts.filter(p => p.id !== id); persist(); close(); render(); toast('Deleted'); } else { t.dataset.sure = 1; t.textContent = 'Confirm delete'; } return; }
  const c = t.closest('[data-cat]'); if (c) { view.cat = c.dataset.cat; view.savedOnly = false; render(); loadPins(); }
  const s = t.closest('[data-sort]'); if (s) { view.sort = s.dataset.sort; render(); }
});
$('#savedBtn').onclick = () => { view.savedOnly = !view.savedOnly; render(); };
$('#newPost').onclick = () => openEditor();
$('#meBtn').onclick = openProfile;
$('#searchForm').onsubmit = e => { e.preventDefault(); view.q = $('#q').value.trim(); render(); loadPins(); };
document.addEventListener('keydown', e => e.key === 'Escape' && close());

render(); loadPins();
