/*
 * Display settings (text size), saved in localStorage and applied to <html data-font-size> on every page.
 * Loaded in <head> so the page is drawn at the chosen size from the start.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.PSSettings = factory();
    var storage = null;
    try { storage = root.localStorage; } catch (e) { /* blocked */ }
    root.PSSettings.apply(root.document, storage);
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var KEY = 'ps.settings.v1';
  var FONT_SIZES = ['normal', 'large'];

  function load(storage) {
    var out = { fontSize: 'normal' };
    try {
      var data = JSON.parse(storage.getItem(KEY) || '{}');
      if (data && FONT_SIZES.indexOf(data.fontSize) !== -1) out.fontSize = data.fontSize;
    } catch (e) { /* storage blocked or broken: use the defaults */ }
    return out;
  }

  function save(storage, settings) {
    var fontSize = FONT_SIZES.indexOf(settings && settings.fontSize) !== -1 ? settings.fontSize : 'normal';
    try {
      storage.setItem(KEY, JSON.stringify({ fontSize: fontSize }));
    } catch (e) { /* cannot save (private mode etc.): the choice still applies to this page */ }
    return { fontSize: fontSize };
  }

  function apply(doc, storage) {
    if (!doc || !doc.documentElement) return null;
    var settings = load(storage || {});
    doc.documentElement.setAttribute('data-font-size', settings.fontSize);
    return settings;
  }

  return { KEY: KEY, FONT_SIZES: FONT_SIZES, load: load, save: save, apply: apply };
});
