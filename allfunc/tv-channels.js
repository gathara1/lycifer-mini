'use strict';
// Kenya + USA live TV list. iptv-org public playlists (no API key needed).
// Kenya: full list. USA: full list from iptv-org (large) — we filter to
// a curated shortlist of recognizable networks to keep the menu usable.
const axios = require('axios');
let _cache = null, _cacheAt = 0;

function parseM3u(txt, country) {
  const out = [], lines = String(txt).split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (!l.startsWith('#EXTINF')) continue;
    let url = '';
    for (let j = i + 1; j < lines.length; j++) { const u = lines[j].trim(); if (!u) continue; if (u.startsWith('#')) continue; url = u; i = j; break; }
    if (!/^https?:\/\//.test(url)) continue;
    const name = (l.split(',').slice(1).join(',') || '').replace(/\s*\(\d+p\)/g, '').replace(/\s*\[.*?\]/g, '').trim();
    const logo = (l.match(/tvg-logo="([^"]*)"/) || [])[1] || '';
    let cat = ((l.match(/group-title="([^"]*)"/) || [])[1] || 'Other').split(';')[0] || 'Other';
    if (cat === 'Undefined') cat = 'Other';
    if (cat === 'Religion') cat = 'Religious';
    if (name) out.push({ name, logo, category: cat, url, country });
  }
  const seen = new Set();
  return out.filter(c => { const k = c.name.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; });
}

// Curated US allow-list — only big recognizable networks (keeps menu readable).
const US_ALLOW = [
  'abc news live','cbs news','nbc news now','fox news','cnn','msnbc',
  'bloomberg','cnbc','pbs newshour','nasa','weather channel',
  'reuters','al jazeera','c-span','pbs kids','red bull tv',
  'court tv','scripps news','abc','cbs','nbc','pbs','fox'
];

function filterUs(list) {
  return list.filter(c => {
    const n = c.name.toLowerCase();
    return US_ALLOW.some(a => n.includes(a));
  });
}

async function getTvChannels() {
  if (_cache && Date.now() - _cacheAt < 6 * 3600 * 1000) return _cache;

  let ke = [], us = [];
  try {
    const [rKe, rUs] = await Promise.all([
      axios.get('https://iptv-org.github.io/iptv/countries/ke.m3u', { timeout: 15000, responseType: 'text' }),
      axios.get('https://iptv-org.github.io/iptv/countries/us.m3u', { timeout: 15000, responseType: 'text' })
    ]);
    ke = parseM3u(rKe.data, 'Kenya');
    us = filterUs(parseM3u(rUs.data, 'USA'));
  } catch (e) {
    // try one at a time as fallback
    try {
      const rKe = await axios.get('https://iptv-org.github.io/iptv/countries/ke.m3u', { timeout: 15000, responseType: 'text' });
      ke = parseM3u(rKe.data, 'Kenya');
    } catch (_) {}
    try {
      const rUs = await axios.get('https://iptv-org.github.io/iptv/countries/us.m3u', { timeout: 15000, responseType: 'text' });
      us = filterUs(parseM3u(rUs.data, 'USA'));
    } catch (_) {}
  }

  const list = [...ke, ...us];
  if (!list.length) throw new Error('No channels found');
  _cache = list; _cacheAt = Date.now();
  return list;
}

// Backward-compat alias so old call sites still work
module.exports = { getTvChannels, getPkChannels: getTvChannels, parseM3u };
