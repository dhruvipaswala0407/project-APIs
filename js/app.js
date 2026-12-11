'use strict';
const API_KEY = '47792cd429msh9d87f9e34d059a5p157f78jsn23ecaeb1e86f';
const PIN_API = {
  key: API_KEY,
  host: 'pinterest-scraper-v2.p.rapidapi.com',
  path: '/pins/',
  param: 'query'
};
const SHOPS = [
  {
    name: 'Amazon',
    on: true,
    key: '47792cd429msh9d87f9e34d059a5p157f78jsn23ecaeb1e86f',
    host: 'real-time-amazon-data.p.rapidapi.com',
    path: '/search',
    param: 'query',
    extra: { country: 'IN', page: '1' },
    base: 'https://www.amazon.in'
  },
];
const CATEGORIES = [
  'All',
  'Men',
  'Women',
  'Streetwear',
  'Formal',
  'Casual',
  'Ethnic',
  'Partywear',
  'Festive',
  'Old Money',
  'Gym & Athleisure',
  'Vintage',
  'Summer',
  'Winter',
  'Footwear',
  'Bags',
  'Accessories'
];
const STORAGE_KEY = 'threadly.v1';
const $ = (selector, root = document) => {return root.querySelector(selector);};
const esc = (value) => {
  const text = String(value ?? '');
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  };
  return text.replace(/[&<>"']/g, (char) => map[char]);
};
const uid = () => {
  return Math.random().toString(36).slice(2, 9);
};

/* ---------- state ---------- */
const createSeedState = () => {
 const sampleRows = [
    ['Oversized denim + white sneakers', 'Streetwear', 311, 'streetwear denim'],
    ['Linen set for a humid day', 'Summer', 312, 'linen summer'],
    ['Navy blazer, no tie', 'Formal', 313, 'navy blazer'],
    ['Layered wool for 5°C', 'Winter', 314, 'wool coat'],
    ['Kurta with jutti, simple', 'Ethnic', 315, 'kurta'],
    ['Minimal gold jewellery stack', 'Accessories', 316, 'gold jewellery'],
    ['Sequin black dress for night out', 'Partywear', 317, 'party black dress'],
    ['Beige polo + pleated trousers', 'Old Money', 318, 'old money aesthetic'],
    ['Oversized tee + track pants', 'Gym & Athleisure', 319, 'gym athleisure']
  ];
  const authors = ['Aarav', 'Meera', 'Kabir', 'Isha', 'Dev', 'Nia'];
  const posts = sampleRows.map((row, index) => {
    const [title, category, seedNum, tags] = row;
    const height = index % 2 === 1 ? 700 : 600;
    return {
      id: uid(),
      title: title,
      category: category,
      tags: tags,
      author: authors[index],
      desc: 'Sample post. Edit or delete it.',
      img: `https://picsum.photos/seed/${seedNum}/500/${height}`,
      likes: 5 + index * 7,
      comments: [],
      created: Date.now() - index * 3600000 * 5,
      own: false
    };
  });
  return {
    me: {
      name: 'You',
      bio: 'Tell people about your style.',
      color: '#4b3fe0',
      color2: '#e8456b'
    },
    saved: [],
    liked: [],
    posts: posts
  };
};

const savedRaw = localStorage.getItem(STORAGE_KEY);
let state = savedRaw ? JSON.parse(savedRaw) : createSeedState();

const persist = () => {localStorage.setItem(STORAGE_KEY, JSON.stringify(state));};
let view = {
  sort: 'latest',
  cat: 'All',
  q: '',
  savedOnly: false,
  remote: []
};

/* ---------- APIs ---------- */
const rapid = async (api, params) => {
  const queryString = new URLSearchParams(params).toString();
  const url = `https://${api.host}${api.path}?${queryString}`;
  const apiKey = (api.key || API_KEY).trim();

  const response = await fetch(url, {
    headers: {
      'x-rapidapi-key': apiKey,
      'x-rapidapi-host': api.host
    }
  });

  if (!response.ok) {
    throw new Error(`API ${response.status}`);
  }

  return response.json();
};

const normalizePin = (item, index) => {
  const imgUrl =
    item.image_url ||
    item.image ||
    item.images?.orig?.url ||
    item.images?.['736x']?.url ||
    item.thumbnail ||
    item.media?.url;

  if (!imgUrl) {
    return null;
  }

  return {
    id: 'pin' + (item.id || index),
    title: item.title || item.grid_title || item.description || 'Pinterest pin',
    desc: item.description || '',
    img: imgUrl,
    author: item.pinner?.username || item.user?.username || 'Pinterest',
    category: view.cat,
    tags: '',
    likes: 0,
    comments: [],
    created: Date.now() - index * 1000,
    remote: true,
    link: item.link || item.url
  };
};

const loadPins = async () => {
  view.remote = [];

  const termParts = [];
  if (view.q) {termParts.push(view.q);}
  if (view.cat !== 'All') {termParts.push(view.cat);}
  termParts.push('outfit');

  const searchTerm = termParts.join(' ');
  const activeKey = (PIN_API.key || API_KEY).trim();

  if (!activeKey) {setStatus('Demo mode: add the Pinterest key in app.js for live Pinterest pins.');return;}
  setStatus('Loading Pinterest pins…');

  try {
    const data = await rapid(PIN_API, {
      [PIN_API.param]: searchTerm,
      limit: 20
});

    let rawList = [];
    if (Array.isArray(data?.data?.pins)) {
      rawList = data.data.pins;
    } else if (Array.isArray(data?.pins)) {
      rawList = data.pins;
    } else if (Array.isArray(data?.results)) {
      rawList = data.results;
    } else if (Array.isArray(data?.data)) {
      rawList = data.data;
    } else if (Array.isArray(data)) {
      rawList = data;
    }
    view.remote = rawList.map(normalizePin).filter(Boolean);
    if (view.remote.length > 0) {
      setStatus('');
    } else {
      setStatus('Pinterest returned no usable pins. Check the field mapping in normalizePin().');
    }
  } catch (error) {
    setStatus('Pinterest request failed (' + error.message + '). Showing local posts only.');
  }
  render();
};

const FIELD_NAMES = {
  url: ['product_url', 'url', 'link', 'landingPageUrl'],
  price: ['product_price', 'price', 'discountedPrice', 'selling_price', 'final_price', 'sale_price'],
  title: ['product_title', 'title', 'name', 'productName', 'product_name'],
  img: ['product_photo', 'image', 'imageUrl', 'img', 'thumbnail', 'searchImage', 'images.0'],
  rating: ['product_star_rating', 'rating', 'ratings.average', 'stars']
};
//Safe Property Reader
const getNestedValue = (obj, path) => {
  const keys = path.split('.');
  let current = obj;
  for (const key of keys) {
    if (current == null) {
      return undefined;
    }
    current = current[key];
  }
  return current;
};
//Fallback Field Finder
const getFirstField = (obj, candidates) => {
  for (const path of candidates) {
    const value = getNestedValue(obj, path);
    if (value != null && value !== '') {
      return value;
    }
  }
  return undefined;
};
//Recursive Search
const findObjectArray = (json) => {
  if (Array.isArray(json)) {
    return json;
  }
  if (json && typeof json === 'object') {
    for (const value of Object.values(json)) {
      const found = findObjectArray(value);
      if (found.length > 0 && typeof found[0] === 'object') {
        return found;
      }
    }
  }
  return [];
};

const shopFetch = async (shop, query) => {
  const data = await rapid(shop, {
    [shop.param]: query,
    ...shop.extra
  });

  const rawItems = findObjectArray(data).slice(0, 6);
  const products = [];

  for (const row of rawItems) {
    let productUrl = String(getFirstField(row, FIELD_NAMES.url) || '');
    if (productUrl && !productUrl.startsWith('http')) {
      const slash = productUrl.startsWith('/') ? '' : '/';
      productUrl = shop.base + slash + productUrl;
    }

    if (!productUrl) {
      continue;
    }

    let rawPrice = getFirstField(row, FIELD_NAMES.price);
    const cleanedNum = parseFloat(String(rawPrice ?? '').replace(/[^\d.]/g, ''));
    const numericPrice = Number.isNaN(cleanedNum) ? null : cleanedNum;

    if (typeof rawPrice === 'number') {
      rawPrice = '₹' + rawPrice;
    }

    products.push({
      store: shop.name,
      title: String(getFirstField(row, FIELD_NAMES.title) || 'Product'),
      price: rawPrice ? String(rawPrice) : 'N/A',
      n: numericPrice,
      img: String(getFirstField(row, FIELD_NAMES.img) || ''),
      url: productUrl,
      rating: getFirstField(row, FIELD_NAMES.rating)
    });
  }

  return products;
};

const shopLook = async (post, box) => {
  const activeShops = SHOPS.filter((shop) => {
    const key = (shop.key || API_KEY).trim();
    return shop.on && shop.host && shop.path && key;
  });

  if (activeShops.length === 0) {
    box.innerHTML = '<p class="tag">No store is active. In app.js add your key and set on:true for a store.</p>';
    return;
  }

  const storeNames = activeShops.map((shop) => shop.name).join(', ');
  box.textContent = 'Comparing ' + storeNames + '…';

  const cleanTitle = (post.tags || post.title || '')
    .replace(/[|&+,/\\-]+/g, ' ')
    .trim()
    .split(/\s+/)
    .slice(0, 5)
    .join(' ');

  const categoryWord = post.category !== 'All' ? post.category : '';
  const query = `${cleanTitle} ${categoryWord} clothing`.trim();

  const results = await Promise.allSettled(
    activeShops.map((shop) => shopFetch(shop, query))
  );

  const allItems = [];
  const errorNotes = [];

  results.forEach((result, index) => {
    if (result.status === 'fulfilled') {
      allItems.push(...result.value);
    } else {
      errorNotes.push(activeShops[index].name + ': ' + result.reason.message);
    }
  });

  allItems.forEach((item, index) => {
    item.i = index;
  });

  const selectedIndices = new Set();
  let sortOrder = 'low';

  const renderShopResults = () => {
    const pricedItems = allItems.filter((item) => item.n !== null);
    const lowestPrice = pricedItems.length > 0
      ? Math.min(...pricedItems.map((item) => item.n))
      : null;

    const sortedItems = [...allItems].sort((a, b) => {
      if (sortOrder === 'low') {
        return (a.n ?? 1e12) - (b.n ?? 1e12);
      }
      return (b.n ?? -1) - (a.n ?? -1);
    });

    const chosenItems = [...selectedIndices].map((index) => allItems[index]);
    const chosenPrices = chosenItems.filter((item) => item.n !== null).map((item) => item.n);
    const cheapestChosen = chosenPrices.length > 0 ? Math.min(...chosenPrices) : null;

    const buildTableRow = (label, cellFormatter) => {
      const cells = chosenItems.map((item) => `<td>${cellFormatter(item)}</td>`).join('');
      return `<tr><td>${label}</td>${cells}</tr>`;
    };

    const notesHtml = errorNotes.map((note) => `<p class="tag">${esc(note)}</p>`).join('');

    const cardsHtml = sortedItems.map((item) => {
      const isLowest = item.n !== null && item.n === lowestPrice;
      const lowestBadge = isLowest ? '<span class="low">Lowest</span>' : '';
      const ratingText = item.rating ? ' · ★' + esc(item.rating) : '';
      const isChecked = selectedIndices.has(item.i) ? 'checked' : '';

      return `
        <div class="prod">
          ${lowestBadge}
          <img loading="lazy" src="${esc(item.img)}" alt="">
          <span>${esc(item.title.slice(0, 60))}</span>
          <b>${esc(item.price)}</b>
          <small>${esc(item.store)}${ratingText}</small>
          <a href="${esc(item.url)}" target="_blank" rel="noopener sponsored">View</a>
          <label><input type="checkbox" data-cmp="${item.i}" ${isChecked}> Compare</label>
        </div>
      `;
    }).join('');

    let compareTableHtml = '';
    if (chosenItems.length > 1) {
      const imageCells = chosenItems.map((item) => `<td><img src="${esc(item.img)}" alt=""></td>`).join('');

      compareTableHtml = `
        <div class="cmpwrap">
          <table class="cmpt">
            <tr><td></td>${imageCells}</tr>
            ${buildTableRow('Product', (item) => esc(item.title.slice(0, 50)))}
            ${buildTableRow('Store', (item) => esc(item.store))}
            ${buildTableRow('Price', (item) => '<b>' + esc(item.price) + '</b>')}
            ${buildTableRow('Rating', (item) => (item.rating ? '★' + esc(item.rating) : '–'))}
            ${buildTableRow('vs cheapest', (item) => {
              if (item.n === null || cheapestChosen === null) {
                return '–';
              }
              if (item.n === cheapestChosen) {
                return 'Lowest';
              }
              return '+' + Math.round(item.n - cheapestChosen);
            })}
            ${buildTableRow('', (item) => `<a href="${esc(item.url)}" target="_blank" rel="noopener sponsored">Buy</a>`)}
          </table>
        </div>
        <p class="tag">Prices are compared as plain numbers, so check every store returns the same currency.</p>
      `;
    }

    box.innerHTML = `
      <div class="acts">
        <select data-order aria-label="Sort">
          <option value="low" ${sortOrder === 'low' ? 'selected' : ''}>Price: low to high</option>
          <option value="high" ${sortOrder === 'high' ? 'selected' : ''}>Price: high to low</option>
        </select>
        <span class="tag">${allItems.length} items from ${activeShops.length} store(s). Similar items, not identical. Tick up to 3 to compare.</span>
      </div>
      ${notesHtml}
      <div class="products">${cardsHtml || 'No products found.'}</div>
      ${compareTableHtml}
    `;
  };

  box.onchange = (event) => {
    const target = event.target;

    if (target.matches('[data-order]')) {
      sortOrder = target.value;
    } else if (target.matches('[data-cmp]')) {
      const index = Number(target.dataset.cmp);
      if (target.checked && selectedIndices.size >= 3) {
        target.checked = false;
        toast('Compare up to 3 items');
        return;
      }
      if (target.checked) {
        selectedIndices.add(index);
      } else {
        selectedIndices.delete(index);
      }
    } else {
      return;
    }

    renderShopResults();
  };

  renderShopResults();
};

/* ---------- rendering ---------- */
const setStatus = (text) => {
  const statusEl = $('#status');
  if (statusEl) {
    statusEl.textContent = text;
  }
};

const toast = (message) => {
  const toastEl = $('#toast');
  if (!toastEl) {
    return;
  }
  toastEl.textContent = message;
  toastEl.classList.add('show');
  setTimeout(() => {
    toastEl.classList.remove('show');
  }, 1800);
};

const getPostScore = (post) => {
  return post.likes * 2 + post.comments.length * 3;
};

const getVisiblePosts = () => {
  const query = view.q.toLowerCase();
  const combined = [...state.posts, ...view.remote];

  const filtered = combined.filter((post) => {
    const matchesCategory = view.cat === 'All' || post.category === view.cat;
    const matchesSaved = !view.savedOnly || state.saved.includes(post.id);
    const searchable = [post.title, post.desc, post.tags, post.author].join(' ').toLowerCase();
    const matchesSearch = !query || searchable.includes(query);

    return matchesCategory && matchesSaved && matchesSearch;
  });

  return filtered.sort((a, b) => {
    if (view.sort === 'latest') {
      return b.created - a.created;
    }
    return getPostScore(b) - getPostScore(a);
  });
};
const renderCard = (post) => {
  const isLiked = state.liked.includes(post.id);
  const isSaved = state.saved.includes(post.id);
  const shortTitle = post.title.length > 45 ? post.title.slice(0, 45) + '...' : post.title;

  return `
    <article class="card" data-id="${post.id}">
      <img loading="lazy" src="${esc(post.img)}" alt="${esc(post.title)}" data-open>
      <div class="meta">
        <h3 data-open title="${esc(post.title)}">${esc(shortTitle)}</h3>
        <div class="row">
          <span>${esc(post.author)} <span class="tag">${esc(post.category)}</span></span>
          <span>
            <button class="icon ${isLiked ? 'on' : ''}" data-like aria-label="Like">♥ ${post.likes}</button>
            <button class="icon ${isSaved ? 'on' : ''}" data-save>${isSaved ? 'Saved' : 'Save'}</button>
          </span>
        </div>
      </div>
    </article>
  `;
};

const render = () => {
  const profile = state.me;
  // $('#banner').style.background = `linear-gradient(120deg,${profile.color},${profile.color2})`;
  $('#bName').textContent = profile.name;
  $('#bBio').textContent = profile.bio;

  const initial = profile.name[0] ? profile.name[0].toUpperCase() : '?';
  for (const avatarEl of [$('#bAvatar'), $('#meBtn')]) {
    avatarEl.textContent = initial;
    avatarEl.style.background = profile.color;
  }

  $('#cats').innerHTML = CATEGORIES.map((cat) => {
    const isActive = cat === view.cat && !view.savedOnly ? 'on' : '';
    return `<button data-cat="${cat}" class="${isActive}">${cat}</button>`;
  }).join('');

  $('#savedBtn').classList.toggle('on', view.savedOnly);
  $('#savedCount').textContent = state.saved.length;

  document.querySelectorAll('.tabs button').forEach((btn) => {
    btn.classList.toggle('on', btn.dataset.sort === view.sort);
  });

  const list = getVisiblePosts();
  if (list.length > 0) {
    $('#grid').innerHTML = list.map(renderCard).join('');
  } else {
    const emptyMsg = view.savedOnly
      ? 'Nothing saved yet. Tap Save on any post.'
      : 'No posts match. Try another category or create one.';
    $('#grid').innerHTML = `<p class="empty">${emptyMsg}</p>`;
  }
};

/* ---------- modal ---------- */
const findPostById = (id) => {
  return state.posts.find((post) => post.id === id) || view.remote.find((post) => post.id === id);
};

const openModal = (html) => {
  $('#sheet').innerHTML = html;
  $('#modal').hidden = false;
};

const closeModal = () => {
  $('#modal').hidden = true;
};

const openPost = (id) => {
  const post = findPostById(id);
  if (!post) {
    return;
  }

  const isSaved = state.saved.includes(post.id);
  const ownerButtons = post.own
    ? '<button class="btn" data-edit>Edit</button><button class="btn danger" data-del>Delete</button>'
    : '';

  const commentsHtml = post.comments.length > 0
    ? post.comments.map((c) => `<div class="cm"><b>${esc(c.by)}</b>${esc(c.text)}</div>`).join('')
    : '<p class="tag">No comments yet.</p>';

  openModal(`
    <div class="detail">
      <img src="${esc(post.img)}" alt="${esc(post.title)}">
      <div data-id="${post.id}">
        <h2>${esc(post.title)}</h2>
        <p class="tag">${esc(post.author)} · ${esc(post.category)}</p>
        <p>${esc(post.desc)}</p>
        <div class="acts">
          <button class="btn" data-like>♥ ${post.likes}</button>
          <button class="btn" data-save>${isSaved ? 'Saved' : 'Save'}</button>
          <button class="btn shop" data-shop>Shop this look</button>
          ${ownerButtons}
          <button class="btn" data-close>Close</button>
        </div>
        <div id="shopOut"></div>
        <div class="shopbox">
          <h3>Comments (${post.comments.length})</h3>
          ${commentsHtml}
          <form class="form" id="cmForm" style="margin:10px 0 0;max-width:none">
            <input name="t" required maxlength="300" placeholder="Add a comment" aria-label="Comment">
            <button class="btn primary">Post comment</button>
          </form>
        </div>
      </div>
    </div>
  `);

  $('#cmForm').onsubmit = (event) => {
    event.preventDefault();
    const commentText = event.target.t.value.trim();
    post.comments.push({ by: state.me.name, text: commentText });
    persist();
    openPost(id);
    render();
  };
};

const openEditor = (id) => {
  const post = id ? findPostById(id) : {};
  const categoryOptions = CATEGORIES.slice(1)
    .map((cat) => `<option ${cat === post.category ? 'selected' : ''}>${cat}</option>`)
    .join('');

  openModal(`
    <form class="form" id="pf">
      <h2>${id ? 'Edit post' : 'New post'}</h2>
      <label>Title<input name="title" required maxlength="80" value="${esc(post.title)}"></label>
      <label>Image URL<input name="img" type="url" required placeholder="https://…" value="${esc(post.img)}"></label>
      <label>Category<select name="category">${categoryOptions}</select></label>
      <label>Tags (used for Amazon search)<input name="tags" placeholder="denim jacket, sneakers" value="${esc(post.tags)}"></label>
      <label>Description<textarea name="desc" rows="3">${esc(post.desc)}</textarea></label>
      <div class="acts">
        <button class="btn primary">${id ? 'Save changes' : 'Publish'}</button>
        <button type="button" class="btn" data-close>Cancel</button>
      </div>
    </form>
  `);

  $('#pf').onsubmit = (event) => {
    event.preventDefault();
    const formData = Object.fromEntries(new FormData(event.target));

    if (id) {
      Object.assign(post, formData);
    } else {
      state.posts.unshift({ 
        id: uid(),
        author: state.me.name,
        likes: 0,
        comments: [],
        created: Date.now(),
        own: true,
        ...formData
      });
    }

    persist();
    closeModal();
    render();
    toast(id ? 'Changes saved' : 'Published');
  };
};

const openProfile = () => {
  const profile = state.me;

  openModal(`
    <form class="form" id="mf">
      <h2>Customise profile</h2>
      <label>Display name<input name="name" required maxlength="30" value="${esc(profile.name)}"></label>
      <label>Bio<textarea name="bio" rows="3" maxlength="160">${esc(profile.bio)}</textarea></label>
      <label>Avatar and banner colour<input name="color" type="color" value="${profile.color}"></label>
      <label>Banner second colour<input name="color2" type="color" value="${profile.color2}"></label>
      <div class="acts">
        <button class="btn primary">Save profile</button>
        <button type="button" class="btn" data-close>Cancel</button>
      </div>
    </form>
  `);

  $('#mf').onsubmit = (event) => {
    event.preventDefault();
    const formData = Object.fromEntries(new FormData(event.target));
    Object.assign(state.me, formData);
    persist();
    closeModal();
    render();
    toast('Profile saved');
  };
};

/* ---------- events ---------- */
const toggleIdInArray = (arr, id) => {
  const index = arr.indexOf(id);
  if (index === -1) {
    arr.push(id);
    return true;
  }
  arr.splice(index, 1);
  return false;
};

document.addEventListener('click', (event) => {
  const target = event.target;
  const host = target.closest('[data-id]');
  const id = host ? host.dataset.id : null;

  if (target.closest('[data-close]') || target.id === 'modal') {
    closeModal();
    return;
  }

  if (target.closest('[data-open]')) {
    openPost(id);
    return;
  }

  if (target.closest('[data-like]')) {
    const post = findPostById(id);
    if (!post) {
      return;
    }
    const added = toggleIdInArray(state.liked, id);
    post.likes += added ? 1 : -1;
    persist();
    render();
    if (!$('#modal').hidden) {
      openPost(id);
    }
    return;
  }

  if (target.closest('[data-save]')) {
    const post = findPostById(id);
    if (post && post.remote) {
      state.pinCache = state.pinCache || {};
      state.pinCache[id] = post;
    }
    const added = toggleIdInArray(state.saved, id);
    toast(added ? 'Saved' : 'Removed from saved');
    persist();
    render();
    if (!$('#modal').hidden) {
      openPost(id);
    }
    return;
  }

  if (target.closest('[data-shop]')) {
    shopLook(findPostById(id), $('#shopOut'));
    return;
  }

  if (target.closest('[data-edit]')) {
    openEditor(id);
    return;
  }

  if (target.closest('[data-del]')) {
    if (target.dataset.sure) {
      state.posts = state.posts.filter((post) => post.id !== id);
      persist();
      closeModal();
      render();
      toast('Deleted');
    } else {
      target.dataset.sure = '1';
      target.textContent = 'Confirm delete';
    }
    return;
  }

  const catBtn = target.closest('[data-cat]');
  if (catBtn) {
    view.cat = catBtn.dataset.cat;
    view.savedOnly = false;
    render();
    loadPins();
  }

  const sortBtn = target.closest('[data-sort]');
  if (sortBtn) {
    view.sort = sortBtn.dataset.sort;
    render();
  }
});

$('#savedBtn').onclick = () => {
  view.savedOnly = !view.savedOnly;
  render();
};

$('#newPost').onclick = () => {
  openEditor();
};

$('#meBtn').onclick = openProfile;

$('#searchForm').onsubmit = (event) => {
  event.preventDefault();
  view.q = $('#q').value.trim();
  render();
  loadPins();
};

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeModal();
  }
});

render();
loadPins();