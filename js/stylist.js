'use strict';

const OCCASIONS = {
  'Wedding guest': { categories: ['Ethnic', 'Formal'], keyword: 'wedding guest outfit' },
  Office: { categories: ['Formal', 'Casual'], keyword: 'office work outfit' },
  'Date night': { categories: ['Casual', 'Formal'], keyword: 'date night outfit' },
  College: { categories: ['Casual', 'Streetwear'], keyword: 'college casual outfit' },
  Festival: { categories: ['Ethnic'], keyword: 'festive ethnic outfit' },
  Beach: { categories: ['Summer', 'Casual'], keyword: 'beach vacation outfit' },
  Interview: { categories: ['Formal'], keyword: 'job interview outfit' }
};

const FIT_OPTIONS = {
  Loose: 'relaxed oversized',
  Regular: '',
  Fitted: 'fitted tailored'
};

const AVOID_OPTIONS = {
  Sleeveless: { allow: 'full sleeves', block: ['sleeveless', 'tank'] },
  'Short hemlines': { allow: 'midi maxi', block: ['mini', 'shorts'] },
  'Tight waist': { allow: 'relaxed waist', block: ['corset', 'bodycon', 'crop'] },
  Heels: { allow: 'flats sneakers', block: ['heels', 'stiletto'] },
  'Heavy layers': { allow: 'light breathable', block: ['layer', 'puffer', 'wool'] }
};

const defaultPreferences = {
  occ: 'Office',
  fit: 'Regular',
  avoid: [],
  who: 'Any'
};

let prefs = lget('threadly.comfort', defaultPreferences);
let localMatches = [];
let pinMatches = [];
let shownItems = [];

const renderChips = () => {
  const occContainer = $('#occ');
  const fitContainer = $('#fit');
  const avoidContainer = $('#avoid');
  const whoSelect = $('#who');

  if (occContainer) {
    occContainer.innerHTML = Object.keys(OCCASIONS)
      .map((occName) => {
        const activeClass = occName === prefs.occ ? 'on' : '';
        return `<button data-o="${occName}" class="${activeClass}">${occName}</button>`;
      })
      .join('');
  }

  if (fitContainer) {
    fitContainer.innerHTML = Object.keys(FIT_OPTIONS)
      .map((fitName) => {
        const activeClass = fitName === prefs.fit ? 'on' : '';
        return `<button data-f="${fitName}" class="${activeClass}">${fitName} fit</button>`;
      })
      .join('');
  }

  if (avoidContainer) {
    avoidContainer.innerHTML = Object.keys(AVOID_OPTIONS)
      .map((avoidName) => {
        const isSelected = prefs.avoid.includes(avoidName);
        const activeClass = isSelected ? 'on' : '';
        return `<button data-a="${avoidName}" class="${activeClass}">${avoidName}</button>`;
      })
      .join('');
  }

  if (whoSelect) {
    whoSelect.value = prefs.who;
  }
};

const getLocalMatches = () => {
  const occConfig = OCCASIONS[prefs.occ];
  const keywords = occConfig.keyword
    .split(' ')
    .filter((word) => word.length > 3 && word !== 'outfit');

  const blockedWords = [];
  for (const avoidName of prefs.avoid) {
    const rule = AVOID_OPTIONS[avoidName];
    if (rule) {
      blockedWords.push(...rule.block);
    }
  }

  const scoredPosts = [];

  for (const post of S.posts) {
    const searchableText = `${post.title} ${post.tags || ''} ${post.desc || ''}`.toLowerCase();
    let score = 0;

    if (occConfig.categories.includes(post.category)) {
      score += 2;
    }

    for (const word of keywords) {
      if (searchableText.includes(word)) {
        score += 1;
      }
    }

    if (prefs.who !== 'Any') {
      if (post.category === prefs.who) {
        score += 3;
      } else if (post.category === 'Men' || post.category === 'Women') {
        score -= 9;
      }
    }

    const hasBlockedWord = blockedWords.some((blocked) => searchableText.includes(blocked));
    if (hasBlockedWord) {
      score -= 9;
    }

    if (score > 0) {
      scoredPosts.push({ post, score });
    }
  }

  scoredPosts.sort((a, b) => b.score - a.score);
  return scoredPosts.map((entry) => entry.post);
};

const fetchPins = async () => {
  const parts = [];

  if (prefs.who === 'Men') {
    parts.push("men's");
  } else if (prefs.who === 'Women') {
    parts.push("women's");
  }

  parts.push(OCCASIONS[prefs.occ].keyword);

  if (FIT_OPTIONS[prefs.fit]) {
    parts.push(FIT_OPTIONS[prefs.fit]);
  }

  for (const avoidName of prefs.avoid) {
    const rule = AVOID_OPTIONS[avoidName];
    if (rule && rule.allow) {
      parts.push(rule.allow);
    }
  }

  const query = parts.join(' ').trim();
  const statusEl = $('#pst');

  if (!CONFIG.PIN.key) {
    if (statusEl) {
      statusEl.textContent = 'Add your Pinterest key in js/config.js for live ideas. The search would be: ' + query;
    }
    return [];
  }

  if (statusEl) {
    statusEl.textContent = 'Loading Pinterest…';
  }

  try {
    const responseData = await rapid(CONFIG.PIN, {
      [CONFIG.PIN.param]: query,
      limit: 20
    });

    let rawList =
      responseData.data?.pins ||
      responseData.pins ||
      responseData.results ||
      responseData.data ||
      [];

    if (!Array.isArray(rawList)) {
      rawList = [];
    }

    const normalizedPins = [];
    rawList.forEach((item, index) => {
      const imgUrl =
        item.image_url ||
        item.image ||
        item.images?.orig?.url ||
        item.images?.['736x']?.url ||
        item.thumbnail;

      if (!imgUrl) {
        return;
      }

      normalizedPins.push({
        id: 'pin' + (item.id || index),
        title: item.title || item.grid_title || item.description || 'Pinterest pin',
        img: imgUrl,
        author: 'Pinterest',
        category: prefs.occ,
        remote: true,
        likes: 0,
        comments: [],
        tags: '',
        desc: '',
        created: Date.now()
      });
    });

    if (statusEl) {
      statusEl.textContent = normalizedPins.length
        ? 'Searched: ' + query
        : 'No usable pins returned (field names may differ).';
    }

    return normalizedPins;
  } catch (error) {
    if (statusEl) {
      statusEl.textContent = 'Pinterest failed: ' + error.message;
    }
    return [];
  }
};

const renderCard = (post) => {
  const isSaved = S.saved.includes(post.id);
  const savedClass = isSaved ? 'on' : '';
  const saveLabel = isSaved ? 'Saved' : 'Save';

  return `
    <article class="card" data-id="${esc(post.id)}">
      <img loading="lazy" src="${esc(post.img)}" alt="${esc(post.title)}">
      <div class="meta">
        <h3>${esc(post.title)}</h3>
        <div class="row">
          <span>${esc(post.author)}</span>
          <button class="icon ${savedClass}" data-save>${saveLabel}</button>
        </div>
      </div>
    </article>
  `;
};

const paint = () => {
  shownItems = [...localMatches, ...pinMatches];

  const localEl = $('#local');
  const pinsEl = $('#pins');

  if (localEl) {
    localEl.innerHTML = localMatches.length
      ? localMatches.map(renderCard).join('')
      : '<p class="empty">No community posts match yet. Add posts in the Feed.</p>';
  }

  if (pinsEl) {
    pinsEl.innerHTML = pinMatches.map(renderCard).join('');
  }
};

const buildOutfit = async () => {
  lset('threadly.comfort', prefs);

  const whyEl = $('#why');
  if (whyEl) {
    let summary = `${prefs.occ} · ${prefs.fit.toLowerCase()} fit`;
    if (prefs.avoid.length > 0) {
      summary += ' · avoiding ' + prefs.avoid.join(', ').toLowerCase();
    }
    whyEl.textContent = summary;
  }

  localMatches = getLocalMatches();
  pinMatches = [];
  paint();

  pinMatches = await fetchPins();
  paint();
};

document.addEventListener('click', (event) => {
  const target = event.target;
  const optionBtn = target.closest('[data-o],[data-f],[data-a]');

  if (optionBtn) {
    const data = optionBtn.dataset;
    if (data.o) {
      prefs.occ = data.o;
    }
    if (data.f) {
      prefs.fit = data.f;
    }
    if (data.a) {
      const exists = prefs.avoid.includes(data.a);
      if (exists) {
        prefs.avoid = prefs.avoid.filter((item) => item !== data.a);
      } else {
        prefs.avoid = [...prefs.avoid, data.a];
      }
    }
    lset('threadly.comfort', prefs);
    renderChips();
    return;
  }

  if (target.closest('#build')) {
    buildOutfit();
    return;
  }

  const saveBtn = target.closest('[data-save]');
  if (saveBtn) {
    const cardEl = saveBtn.closest('[data-id]');
    if (!cardEl) {
      return;
    }

    const postId = cardEl.dataset.id;
    const postObj = shownItems.find((item) => item.id === postId);
    const savedIndex = S.saved.indexOf(postId);

    if (savedIndex < 0) {
      S.saved.push(postId);
      if (postObj && postObj.remote) {
        S.pinCache[postId] = postObj;
      }
      persist();
      toast('Saved');
    } else {
      S.saved.splice(savedIndex, 1);
      persist();
      toast('Removed from saved');
    }

    paint();
  }
});

const whoSelectEl = $('#who');
if (whoSelectEl) {
  whoSelectEl.onchange = (event) => {
    prefs.who = event.target.value;
    lset('threadly.comfort', prefs);
  };
}

avatarInit();
renderChips();
localMatches = getLocalMatches();
paint();