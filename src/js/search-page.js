/* Program.study: the search page (search.html). Uses the helpers app.js shares as PSApp. */
/* global PSApp, PSSearch */
(function () {
  'use strict';

  var $ = PSApp.$;
  var el = PSApp.el;
  var params = PSApp.params;

  // Text nodes with every query term wrapped in <mark> (built with text nodes only, never innerHTML).
  function marked(text, query) {
    return PSSearch.highlight(text, query).map(function (part) {
      return part.match ? el('mark', { text: part.text }) : document.createTextNode(part.text);
    });
  }

  // Recent searches: saved when a search is submitted or a result is opened. Kept apart from the progress data.
  var RECENT_KEY = 'ps.search.recent.v1';
  function loadRecent() {
    try { return PSSearch.cleanRecent(JSON.parse(localStorage.getItem(RECENT_KEY) || '[]')); } catch (e) { return []; }
  }
  function saveRecent(list) {
    try {
      if (list.length) localStorage.setItem(RECENT_KEY, JSON.stringify(list));
      else localStorage.removeItem(RECENT_KEY);
    } catch (e) { /* disabled */ }
  }

  function renderSearch(index) {
    var input = $('#search-input');
    var recentBox = $('#search-recent');
    var recentList = $('#search-recent-list');
    function remember(q) { saveRecent(PSSearch.addRecent(loadRecent(), q)); }
    function showRecent(show) {
      var recent = show ? loadRecent() : [];
      recentList.innerHTML = '';
      recentBox.hidden = recent.length === 0;
      recent.forEach(function (q) {
        recentList.appendChild(el('li', {}, [el('a', { href: '?q=' + encodeURIComponent(q), text: q })]));
      });
    }
    recentList.addEventListener('click', function (ev) {
      var a = ev.target.closest && ev.target.closest('a');
      if (!a) return;
      ev.preventDefault();
      input.value = a.textContent;
      remember(input.value);
      update(true);
    });
    $('#search-recent-clear').addEventListener('click', function () {
      saveRecent([]);
      showRecent(false);
      input.focus();
    });
    var list = $('#search-results');
    var count = $('#search-count');
    var filterBox = $('#search-filter');
    var group = params().get('c') || '';
    function filterButton(id, label, n, pressed) {
      var b = el('button', { type: 'button', className: 'filter', 'aria-pressed': pressed ? 'true' : 'false', text: label + '（' + n + '）' });
      b.addEventListener('click', function () { group = id; update(true); });
      return b;
    }
    function update(pushHistory) {
      var q = input.value.trim();
      list.innerHTML = '';
      filterBox.innerHTML = '';
      filterBox.hidden = true;
      document.title = (q ? q + ' の検索結果 | ' : '検索 | ') + 'Program.study';
      showRecent(!q);
      if (!q) {
        if (pushHistory) history.replaceState(null, '', location.pathname);
        count.textContent = 'キーワードを入力してください。';
        return;
      }
      var all = PSSearch.search(index, q, index.length);
      var found = PSSearch.groups(index, all);
      // A group with no match for this query (or an unknown one from the URL) falls back to all results.
      if (group && !found.some(function (g) { return g.id === group; })) group = '';
      if (pushHistory) history.replaceState(null, '', '?q=' + encodeURIComponent(q) + (group ? '&c=' + encodeURIComponent(group) : ''));
      if (found.length > 1) {
        filterBox.hidden = false;
        filterBox.appendChild(filterButton('', 'すべて', all.length, !group));
        found.forEach(function (g) { filterBox.appendChild(filterButton(g.id, g.label, g.count, g.id === group)); });
      }
      var shown = PSSearch.inGroup(all, group);
      var results = shown.slice(0, 50);
      var label = group ? found.filter(function (g) { return g.id === group; })[0].label + 'で ' : '';
      count.textContent = all.length
        ? label + shown.length + ' 件見つかりました' + (shown.length > results.length ? '（上位 ' + results.length + ' 件を表示）' : '')
        : '「' + q + '」に一致するページは見つかりませんでした。';
      results.forEach(function (r) {
        var e = r.entry;
        var snip = null;
        if (r.snippet) {
          snip = el('p', { className: 'snippet' }, marked(r.snippet.before + r.snippet.match + r.snippet.after, q));
        }
        list.appendChild(el('li', {}, [
          el('a', { href: e.url }, marked(e.title, q)),
          el('span', { className: 'badge', text: e.type === 'term' ? '用語' : 'レッスン' }),
          el('span', { className: 'muted context', text: e.context }),
          snip
        ]));
      });
    }
    $('#search-form').addEventListener('submit', function (ev) { ev.preventDefault(); remember(input.value); update(true); });
    list.addEventListener('click', function (ev) {
      if (ev.target.closest && ev.target.closest('a')) remember(input.value);
    });
    var timer = null;
    input.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(function () { update(true); }, 200); });
    input.value = params().get('q') || '';
    update(false);
    input.focus();
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (document.body.getAttribute('data-page') !== 'search') return;
    PSApp.getJSON('data/search.json').then(renderSearch).catch(function (e) { PSApp.showError(e.message); });
  });
})();
