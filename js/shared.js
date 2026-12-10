'use strict';
// Shared by pages/*.html. Reads the SAME storage as the feed (js/app.js), so saved posts connect everywhere.
const $ = (selector) => {return document.querySelector(selector);};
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
const STORAGE_KEY = 'threadly.v1';
const defaultState = {
  me: { name: 'You', color: '#4b3fe0' },
  saved: [],
  liked: [],
  posts: [],
  pinCache: {}
};

const savedRaw = localStorage.getItem(STORAGE_KEY);
const S = savedRaw ? JSON.parse(savedRaw) : defaultState;

S.me = S.me || { name: 'You', color: '#4b3fe0' };
S.saved = S.saved || [];
S.liked = S.liked || [];
S.posts = S.posts || [];
S.pinCache = S.pinCache || {};

const persist = () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(S));
};

const lget = (key, fallbackValue) => {
  try {
    const raw = localStorage.getItem(key);
    const parsed = JSON.parse(raw);
    return parsed !== null && parsed !== undefined ? parsed : fallbackValue;
  } catch (error) {
    return fallbackValue;
  }
};

const lset = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
};

const byId = (id) => {
  return S.posts.find((post) => post.id === id) || S.pinCache[id];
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

const avatarInit = () => {
  const avatarBtn = $('#meBtn');
  if (!avatarBtn) {
    return;
  }
  const firstLetter = S.me.name && S.me.name[0] ? S.me.name[0].toUpperCase() : '?';
  avatarBtn.textContent = firstLetter;
  avatarBtn.style.background = S.me.color;
};

const rapid = async (api, params) => {
  if (!api.key) {
    throw new Error('no key set in js/config.js');
  }

  const queryString = new URLSearchParams(params).toString();
  const url = `https://${api.host}${api.path}?${queryString}`;

  const response = await fetch(url, {
    headers: {
      'x-rapidapi-key': api.key,
      'x-rapidapi-host': api.host
    }
  });

  if (!response.ok) {
    throw new Error('API ' + response.status);
  }

  return response.json();
};