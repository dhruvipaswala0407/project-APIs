'use strict';
let boards = lget('threadly.boards', []), sel = boards[0]?.id;
const sv = () => lset('threadly.boards', boards);
function render() {
    $('#boards').innerHTML = boards.map(b => {
        const im = b.ids.map(byId).filter(Boolean).slice(0, 4);
        return `<div class="bcard ${b.id === sel ? 'on' : ''}" data-b="${b.id}"><div class="collage">${[0, 1, 2, 3].map(i => im[i] ? `<img loading="lazy" src="${esc(im[i].img)}" alt="">` : '<i></i>').join('')}</div><b>${esc(b.name)}</b><small>${b.ids.length} pins</small><button class="icon" data-del="${b.id}">Delete</button></div>`
    }).join('') || '<p class="empty">No boards yet. Create one above.</p>';
    const b = boards.find(x => x.id === sel), items = S.saved.map(byId).filter(Boolean);
    $('#pick').innerHTML = !b ? '' : `<h2>Add to “${esc(b.name)}”</h2>` + (items.length ? `<div class="grid">${items.map(p => `<div class="card pickc ${b.ids.includes(p.id) ? 'in' : ''}" data-p="${esc(p.id)}"><img loading="lazy" src="${esc(p.img)}" alt=""><div class="meta"><h3>${esc(p.title)}</h3></div></div>`).join('')}</div>` : '<p class="sub">Nothing saved yet. Save posts in the Feed or the Stylist first.</p>')
}
$('#bf').onsubmit = e => { e.preventDefault(); const n = $('#bn').value.trim(); if (!n) return; const b = { id: Math.random().toString(36).slice(2, 8), name: n, ids: [] }; boards.push(b); sel = b.id; sv(); e.target.reset(); render() };
document.addEventListener('click', e => {
    const t = e.target, d = t.closest('[data-del]');
    if (d) { if (confirm('Delete this board? Your saved posts stay saved.')) { boards = boards.filter(b => b.id !== d.dataset.del); if (sel === d.dataset.del) sel = boards[0]?.id; sv(); render() } return }
    const c = t.closest('[data-b]'); if (c) { sel = c.dataset.b; return render() }
    const p = t.closest('[data-p]'), b = boards.find(x => x.id === sel); if (p && b) { const i = b.ids.indexOf(p.dataset.p); i < 0 ? b.ids.push(p.dataset.p) : b.ids.splice(i, 1); sv(); render() }
});
avatarInit(); render();
