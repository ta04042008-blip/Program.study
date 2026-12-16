/*
 * Display settings (text size and colour theme), saved in localStorage and applied on every page:
 * <html data-font-size="normal|large"> and <html data-theme="light|dark"> (no data-theme = follow the OS).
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
  var THEMES = ['auto', 'light', 'dark'];

  function clean(data) {
    return {
      fontSize: data && FONT_SIZES.indexOf(data.fontSize) !== -1 ? data.fontSize : 'normal',
      theme: data && THEMES.indexOf(data.theme) !== -1 ? data.theme : 'auto'
    };
  }

  function load(storage) {
    var data = null;
    try {
      data = JSON.parse(storage.getItem(KEY) || '{}');
    } catch (e) { /* storage blocked or broken: use the defaults */ }
    return clean(data);
  }

  /** Saves the given fields over the saved settings; unknown values fall back to the defaults. */
  function save(storage, changes) {
    var current = load(storage);
    var merged = {
      fontSize: changes && changes.fontSize !== undefined ? changes.fontSize : current.fontSize,
      theme: changes && changes.theme !== undefined ? changes.theme : current.theme
    };
    var settings = clean(merged);
    try {
      storage.setItem(KEY, JSON.stringify(settings));
    } catch (e) { /* cannot save (private mode etc.): the choice still applies to this page */ }
    return settings;
  }

  /** Sets the attributes the CSS reads. settings defaults to the saved ones. */
  function applySettings(doc, settings) {
    var el = doc.documentElement;
    el.setAttribute('data-font-size', settings.fontSize);
    if (settings.theme === 'auto') el.removeAttribute('data-theme');
    else el.setAttribute('data-theme', settings.theme);
    return settings;
  }

  function apply(doc, storage) {
    if (!doc || !doc.documentElement) return null;
    return applySettings(doc, load(storage || {}));
  }

  return { KEY: KEY, FONT_SIZES: FONT_SIZES, THEMES: THEMES, load: load, save: save, apply: apply, applySettings: applySettings };
});
