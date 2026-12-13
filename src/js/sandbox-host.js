/*
 * Host of the DOM sandbox (sandbox.html, same-origin, served by the Service Worker even offline).
 * Builds <iframe sandbox="allow-scripts allow-forms" srcdoc="..."> from the site's own files, so the
 * learner's code runs with an opaque origin and nothing has to be fetched by that frame.
 * Messages are relayed: lesson page <-> this page <-> inner frame (js/sandbox.js).
 */
(function () {
  'use strict';
  var STYLE = 'css/sandbox.css';
  var SCRIPTS = ['js/harness.js', 'js/loopguard.js', 'js/sandbox.js'];
  var inner = null;

  function toParent(message) {
    parent.postMessage(message, location.origin);
  }

  function load(file) {
    return fetch(file).then(function (res) {
      if (!res.ok) throw new Error(file + ': ' + res.status);
      return res.text();
    });
  }

  // Keep file contents from closing the element they are embedded in.
  function embed(tag, text) {
    return '<' + tag + '>' + text.replace(new RegExp('</(' + tag + ')', 'gi'), '<\\/$1') + '</' + tag + '>';
  }

  Promise.all([load(STYLE)].concat(SCRIPTS.map(load))).then(function (texts) {
    var html = '<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8">' + embed('style', texts[0]) +
      '</head><body><div id="root"></div>' + texts.slice(1).map(function (t) { return embed('script', t); }).join('') +
      '</body></html>';
    inner = document.createElement('iframe');
    inner.setAttribute('sandbox', 'allow-scripts allow-forms');
    inner.setAttribute('title', window.frameElement ? window.frameElement.title : document.title);
    inner.srcdoc = html;
    document.body.appendChild(inner);
  }).catch(function () {
    toParent({ type: 'load-error' });
  });

  window.addEventListener('message', function (event) {
    if (inner && event.source === inner.contentWindow) {
      toParent(event.data);
    } else if (inner && event.source === parent && event.origin === location.origin) {
      inner.contentWindow.postMessage(event.data, '*');
    }
  });
})();
