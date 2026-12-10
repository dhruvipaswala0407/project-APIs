'use strict';
const OCC = {
  'Wedding guest': { c: ['Ethnic', 'Formal'], k: 'wedding guest outfit' }, Office: { c: ['Formal', 'Casual'], k: 'office work outfit' }, 'Date night': { c: ['Casual', 'Formal'], k: 'date night outfit' },
  College: { c: ['Casual', 'Streetwear'], k: 'college casual outfit' }, Festival: { c: ['Ethnic'], k: 'festive ethnic outfit' }, Beach: { c: ['Summer', 'Casual'], k: 'beach vacation outfit' }, Interview: { c: ['Formal'], k: 'job interview outfit' }
};
const FIT = { Loose: 'relaxed oversized', Regular: '', Fitted: 'fitted tailored' };
const AVOID = { Sleeveless: { a: 'full sleeves', b: ['sleeveless', 'tank'] }, 'Short hemlines': { a: 'midi maxi', b: ['mini', 'shorts'] }, 'Tight waist': { a: 'relaxed waist', b: ['corset', 'bodycon', 'crop'] }, Heels: { a: 'flats sneakers', b: ['heels', 'stiletto'] }, 'Heavy layers': { a: 'light breathable', b: ['layer', 'puffer', 'wool'] } };
let P = lget('threadly.comfort', { occ: 'Office', fit: 'Regular', avoid: [], who: 'Any' }), L = [], N = [], shown = [];
function chips() {
  $('#occ').innerHTML = Object.keys(OCC).map(o => `<button data-o="${o}" class="${o === P.occ ? 'on' : ''}">${o}</button>`).join('');
  $('#fit').innerHTML = Object.keys(FIT).map(f => `<button data-f="${f}" class="${f === P.fit ? 'on' : ''}">${f} fit</button>`).join('');
  $('#avoid').innerHTML = Object.keys(AVOID).map(a => `<button data-a="${a}" class="${P.avoid.includes(a) ? 'on' : ''}">${a}</button>`).join(''); $('#who').value = P.who
}
function local() {
  const o = OCC[P.occ], w = o.k.split(' ').filter(x => x.length > 3 && x !== 'outfit'), bl = P.avoid.flatMap(a => AVOID[a].b);
  return S.posts.map(p => {
    const t = (p.title + ' ' + (p.tags || '') + ' ' + (p.desc || '')).toLowerCase(); let s = (o.c.includes(p.category) ? 2 : 0) + w.filter(x => t.includes(x)).length;
    if (P.who !== 'Any') { if (p.category === P.who) s += 3; else if (p.category === 'Men' || p.category === 'Women') s -= 9 }
    if (bl.some(b => t.includes(b))) s -= 9; return { p, s }
  }).filter(x => x.s > 0).sort((a, b) => b.s - a.s).map(x => x.p)
}
async function pins() {
  const q = [P.who === 'Men' ? "men's" : P.who === 'Women' ? "women's" : '', OCC[P.occ].k, FIT[P.fit], ...P.avoid.map(a => AVOID[a].a)].filter(Boolean).join(' ');
  if (!CONFIG.PIN.key) { $('#pst').textContent = 'Add your Pinterest key in js/config.js for live ideas. The search would be: ' + q; return [] }
  $('#pst').textContent = 'Loading Pinterest…';
  try {
    const d = await rapid(CONFIG.PIN, { [CONFIG.PIN.param]: q, limit: 20 }); let l = d.data?.pins || d.pins || d.results || d.data || d; if (!Array.isArray(l)) l = [];
    const r = l.map((x, i) => {
      const img = x.image_url || x.image || x.images?.orig?.url || x.images?.['736x']?.url || x.thumbnail;
      return img && { id: 'pin' + (x.id || i), title: x.title || x.grid_title || x.description || 'Pinterest pin', img, author: 'Pinterest', category: P.occ, remote: true, likes: 0, comments: [], tags: '', desc: '', created: Date.now() }
    }).filter(Boolean);
    $('#pst').textContent = r.length ? 'Searched: ' + q : 'No usable pins returned (field names may differ).'; return r
  }
  catch (e) { $('#pst').textContent = 'Pinterest failed: ' + e.message; return [] }
}
const card = p => { const sv = S.saved.includes(p.id); return `<article class="card" data-id="${esc(p.id)}"><img loading="lazy" src="${esc(p.img)}" alt="${esc(p.title)}"><div class="meta"><h3>${esc(p.title)}</h3><div class="row"><span>${esc(p.author)}</span><button class="icon ${sv ? 'on' : ''}" data-save>${sv ? 'Saved' : 'Save'}</button></div></div></article>` };
function paint() { shown = [...L, ...N]; $('#local').innerHTML = L.map(card).join('') || '<p class="empty">No community posts match yet. Add posts in the Feed.</p>'; $('#pins').innerHTML = N.map(card).join('') }
async function build() {
  lset('threadly.comfort', P);
  $('#why').textContent = `${P.occ} · ${P.fit.toLowerCase()} fit` + (P.avoid.length ? ' · avoiding ' + P.avoid.join(', ').toLowerCase() : '');
  L = local(); N = []; paint(); N = await pins(); paint()
}
document.addEventListener('click', e => {
  const t = e.target, b = t.closest('[data-o],[data-f],[data-a]');
  if (b) { const d = b.dataset; if (d.o) P.occ = d.o; if (d.f) P.fit = d.f; if (d.a) P.avoid = P.avoid.includes(d.a) ? P.avoid.filter(x => x !== d.a) : [...P.avoid, d.a]; lset('threadly.comfort', P); return chips() }
  if (t.closest('#build')) return build();
  const s = t.closest('[data-save]'); if (s) {
    const id = s.closest('[data-id]').dataset.id, p = shown.find(x => x.id === id), i = S.saved.indexOf(id);
    if (i < 0) { S.saved.push(id); if (p?.remote) S.pinCache[id] = p } else S.saved.splice(i, 1); persist(); toast(i < 0 ? 'Saved' : 'Removed from saved'); paint()
  }
});
$('#who').onchange = e => { P.who = e.target.value; lset('threadly.comfort', P) };
avatarInit(); chips(); L = local(); paint();
