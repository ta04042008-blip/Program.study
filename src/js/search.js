/*
 * Site search over a prebuilt index (data/search.json). Pure functions, unit-tested in Node.
 * Matching ignores case and full/half width, and treats katakana and hiragana as the same.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.PSSearch = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function normChar(ch) {
    var c = ch.normalize ? ch.normalize('NFKC') : ch;
    c = c.toLowerCase();
    // Katakana (ァ..ヶ) → hiragana
    return c.replace(/[ァ-ヶ]/g, function (k) { return String.fromCharCode(k.charCodeAt(0) - 0x60); });
  }

  /** Normalise text one character at a time, keeping a map back to original indices. */
  function normalizeWithMap(text) {
    var norm = '';
    var map = [];
    var chars = Array.from ? Array.from(String(text)) : String(text).split('');
    var pos = 0;
    for (var i = 0; i < chars.length; i++) {
      var n = normChar(chars[i]);
      for (var j = 0; j < n.length; j++) {
        norm += n[j];
        map.push(pos);
      }
      pos += chars[i].length;
    }
    map.push(pos);
    return { norm: norm, map: map };
  }

  function normalize(text) {
    return normalizeWithMap(text).norm;
  }

  function terms(query) {
    return normalize(query).split(/\s+/).filter(Boolean);
  }

  function snippet(text, start, length, radius) {
    radius = radius || 40;
    var from = Math.max(0, start - radius);
    var to = Math.min(text.length, start + length + radius);
    return {
      before: (from > 0 ? '…' : '') + text.slice(from, start).replace(/\s+/g, ' '),
      match: text.slice(start, start + length),
      after: text.slice(start + length, to).replace(/\s+/g, ' ') + (to < text.length ? '…' : '')
    };
  }

  /**
   * index: [{ type, title, text, url, ... }]. Every query term must appear in the title or text.
   * Results are ordered: title matches first, then by how early the first term appears.
   */
  function search(index, query, limit) {
    var qs = terms(query);
    if (!qs.length) return [];
    var results = [];
    index.forEach(function (entry) {
      var t = normalize(entry.title);
      var body = normalizeWithMap(entry.text || '');
      var keywords = normalize(entry.keywords || '');
      var titleHits = 0;
      for (var i = 0; i < qs.length; i++) {
        var inTitle = t.indexOf(qs[i]) !== -1;
        if (!inTitle && body.norm.indexOf(qs[i]) === -1 && keywords.indexOf(qs[i]) === -1) return;
        if (inTitle) titleHits++;
      }
      var exact = t === qs.join(' ') ? 1 : 0;
      var at = body.norm.indexOf(qs[0]);
      var snip = null;
      if (at !== -1) {
        var start = body.map[at];
        var end = body.map[at + qs[0].length];
        snip = snippet(entry.text, start, end - start);
      } else if (entry.text) {
        snip = { before: '', match: '', after: entry.text.slice(0, 80).replace(/\s+/g, ' ') + (entry.text.length > 80 ? '…' : '') };
      }
      results.push({ entry: entry, snippet: snip, score: exact * 100000 + titleHits * 1000 - (at === -1 ? 999 : Math.min(at, 999)) });
    });
    results.sort(function (a, b) { return b.score - a.score; });
    return results.slice(0, limit || 50);
  }

  // Rows of the Japanese syllabary (あ行, か行, …) for the glossary index.
  var KANA_ROWS = [
    { id: 'a', label: 'あ', chars: 'あいうえおぁぃぅぇぉゔ' },
    { id: 'ka', label: 'か', chars: 'かきくけこがぎぐげごゕゖ' },
    { id: 'sa', label: 'さ', chars: 'さしすせそざじずぜぞ' },
    { id: 'ta', label: 'た', chars: 'たちつてとだぢづでどっ' },
    { id: 'na', label: 'な', chars: 'なにぬねの' },
    { id: 'ha', label: 'は', chars: 'はひふへほばびぶべぼぱぴぷぺぽ' },
    { id: 'ma', label: 'ま', chars: 'まみむめも' },
    { id: 'ya', label: 'や', chars: 'やゆよゃゅょ' },
    { id: 'ra', label: 'ら', chars: 'らりるれろ' },
    { id: 'wa', label: 'わ', chars: 'わゐゑをんゎ' }
  ];
  var OTHER_ROW = { id: 'other', label: 'その他', chars: '' };

  /** The syllabary row ({ id, label }) of a reading, by its first character (katakana counts as hiragana). */
  function kanaRow(reading) {
    var first = normalize(String(reading || '').trim()).charAt(0);
    for (var i = 0; first && i < KANA_ROWS.length; i++) {
      if (KANA_ROWS[i].chars.indexOf(first) !== -1) return { id: KANA_ROWS[i].id, label: KANA_ROWS[i].label };
    }
    return { id: OTHER_ROW.id, label: OTHER_ROW.label };
  }

  /**
   * Groups of search results for filtering: [{ id, label, count }] in the order the groups first appear
   * in the index (courses, then the glossary). Entries without a group are counted under their context.
   */
  function groups(index, results) {
    var counts = {};
    results.forEach(function (r) {
      var id = r.entry.group || r.entry.context;
      counts[id] = (counts[id] || 0) + 1;
    });
    var out = [];
    var seen = {};
    index.forEach(function (e) {
      var id = e.group || e.context;
      if (seen[id] || !counts[id]) return;
      seen[id] = true;
      out.push({ id: id, label: e.context, count: counts[id] });
    });
    return out;
  }

  /** Results of one group (all results when id is empty). */
  function inGroup(results, id) {
    if (!id) return results;
    return results.filter(function (r) { return (r.entry.group || r.entry.context) === id; });
  }

  /**
   * Split text into [{ text, match }] parts, marking every place where a query term appears
   * (matched the same way as search: kana / width / case are ignored). Overlapping hits are merged.
   */
  function highlight(text, query) {
    text = String(text == null ? '' : text);
    var qs = terms(query || '');
    var m = normalizeWithMap(text);
    var ranges = [];
    qs.forEach(function (q) {
      var at = m.norm.indexOf(q);
      while (at !== -1) {
        ranges.push([m.map[at], m.map[at + q.length]]);
        at = m.norm.indexOf(q, at + 1);
      }
    });
    ranges.sort(function (a, b) { return a[0] - b[0] || b[1] - a[1]; });
    var parts = [];
    var pos = 0;
    ranges.forEach(function (r) {
      if (r[1] <= pos) return;
      var start = Math.max(r[0], pos);
      if (start > pos) parts.push({ text: text.slice(pos, start), match: false });
      parts.push({ text: text.slice(start, r[1]), match: true });
      pos = r[1];
    });
    if (pos < text.length) parts.push({ text: text.slice(pos), match: false });
    // Adjacent marked parts read as one word.
    var merged = [];
    parts.forEach(function (part) {
      var last = merged[merged.length - 1];
      if (last && last.match === part.match) last.text += part.text;
      else merged.push(part);
    });
    return merged;
  }

  // Recent searches (newest first). Kept small and plain so a broken or edited value cannot hurt.
  var RECENT_MAX = 5;
  var RECENT_LEN = 100;
  function tidy(query) {
    return typeof query === 'string' ? query.replace(/\s+/g, ' ').trim() : '';
  }
  function cleanRecent(value) {
    var out = [];
    var seen = {};
    (Array.isArray(value) ? value : []).forEach(function (q) {
      q = tidy(q);
      var key = normalize(q);
      if (!q || q.length > RECENT_LEN || seen[key] || out.length >= RECENT_MAX) return;
      seen[key] = true;
      out.push(q);
    });
    return out;
  }
  /** The list with `query` moved to the front (the same words in another kana / width / case replace the old one). */
  function addRecent(list, query) {
    var q = tidy(query);
    var rest = cleanRecent(list);
    if (!q || q.length > RECENT_LEN) return rest;
    var key = normalize(q);
    return cleanRecent([q].concat(rest.filter(function (r) { return normalize(r) !== key; })));
  }

  return { addRecent: addRecent, cleanRecent: cleanRecent, highlight: highlight, groups: groups, inGroup: inGroup, kanaRow: kanaRow, normalize: normalize, normalizeWithMap: normalizeWithMap, search: search, terms: terms };
});
