/*
 * Minimal, safe Markdown renderer for lesson bodies.
 * All text is HTML-escaped; raw HTML in the source is never passed through.
 * Supported: #/## headings (h2), ### (h3), paragraphs, ``` fenced code ```, `inline code`,
 * **bold**, *italic*, - / 1. lists, > notes, [links](https://...).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.PSMarkdown = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function inline(text) {
    var codes = [];
    var out = String(text).replace(/`([^`]+)`/g, function (_, c) {
      codes.push('<code>' + escapeHtml(c) + '</code>');
      return '\u0000' + (codes.length - 1) + '\u0000';
    });
    out = escapeHtml(out);
    out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    out = out.replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
    out = out.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, function (_, label, url) {
      return '<a href="' + url + '" target="_blank" rel="noopener noreferrer">' + label + '</a>';
    });
    out = out.replace(/\u0000(\d+)\u0000/g, function (_, i) { return codes[Number(i)]; });
    return out;
  }

  // Lightweight JavaScript highlighter. Every piece of text is escaped; only fixed span tags are added.
  var JS_TOKEN = new RegExp([
    '(\\/\\/[^\\n]*)',                                                         // 1 comment
    '("(?:\\\\.|[^"\\\\\\n])*"|\'(?:\\\\.|[^\'\\\\\\n])*\'|`(?:\\\\.|[^`\\\\])*`)', // 2 string
    '(\\b\\d+(?:\\.\\d+)?\\b)',                                                 // 3 number
    '(\\b(?:const|let|var|function|return|if|else|for|while|do|break|continue|of|in|new|throw|try|catch|finally|class|true|false|null|undefined|typeof)\\b)' // 4 keyword
  ].join('|'), 'g');
  var TOKEN_CLASS = { 1: 'tok-comment', 2: 'tok-string', 3: 'tok-number', 4: 'tok-keyword' };

  function highlightJs(code) {
    var out = '';
    var last = 0;
    var m;
    JS_TOKEN.lastIndex = 0;
    while ((m = JS_TOKEN.exec(code)) !== null) {
      out += escapeHtml(code.slice(last, m.index));
      for (var g = 1; g <= 4; g++) {
        if (m[g] !== undefined) {
          out += '<span class="' + TOKEN_CLASS[g] + '">' + escapeHtml(m[g]) + '</span>';
          break;
        }
      }
      last = JS_TOKEN.lastIndex;
    }
    return out + escapeHtml(code.slice(last));
  }

  // Table rows: "| a | b |". Cells are rendered with inline() (escaped like any other text).
  function tableCells(line) {
    return line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(function (c) { return c.trim(); });
  }
  var TABLE_ROW = /^\s*\|.*\|\s*$/;
  var TABLE_SEP = /^\s*\|(\s*:?-{3,}:?\s*\|)+\s*$/;

  function render(src) {
    var lines = String(src).replace(/\r\n?/g, '\n').split('\n');
    var html = [];
    var i = 0;
    var para = [];

    function flushPara() {
      if (para.length) {
        html.push('<p>' + inline(para.join(' ')) + '</p>');
        para = [];
      }
    }

    while (i < lines.length) {
      var line = lines[i];
      var fence = line.match(/^```\s*([\w-]*)\s*$/);
      if (fence) {
        flushPara();
        var lang = fence[1];
        var code = [];
        i++;
        while (i < lines.length && !/^```\s*$/.test(lines[i])) {
          code.push(lines[i]);
          i++;
        }
        i++; // closing fence
        var body = code.join('\n');
        var isJs = lang === 'js' || lang === 'javascript';
        html.push('<pre><code' + (lang ? ' class="lang-' + escapeHtml(lang) + '"' : '') + '>' +
          (isJs ? highlightJs(body) : escapeHtml(body)) + '</code></pre>');
        continue;
      }
      var h = line.match(/^(#{1,3})\s+(.*)$/);
      if (h) {
        flushPara();
        var level = Math.max(2, h[1].length); // h1 is reserved for the page title
        html.push('<h' + level + '>' + inline(h[2]) + '</h' + level + '>');
        i++;
        continue;
      }
      if (/^\s*([-*]|\d+\.)\s+/.test(line)) {
        flushPara();
        var ordered = /^\s*\d+\./.test(line);
        var items = [];
        while (i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i])) {
          items.push('<li>' + inline(lines[i].replace(/^\s*([-*]|\d+\.)\s+/, '')) + '</li>');
          i++;
        }
        html.push((ordered ? '<ol>' : '<ul>') + items.join('') + (ordered ? '</ol>' : '</ul>'));
        continue;
      }
      if (TABLE_ROW.test(line) && i + 1 < lines.length && TABLE_SEP.test(lines[i + 1])) {
        flushPara();
        var head = tableCells(line);
        i += 2;
        var rows = [];
        while (i < lines.length && TABLE_ROW.test(lines[i])) {
          var cells = tableCells(lines[i]);
          var tds = [];
          for (var c = 0; c < head.length; c++) tds.push('<td>' + inline(cells[c] || '') + '</td>');
          rows.push('<tr>' + tds.join('') + '</tr>');
          i++;
        }
        html.push('<div class="table-wrap"><table><thead><tr>' +
          head.map(function (cell) { return '<th scope="col">' + inline(cell) + '</th>'; }).join('') +
          '</tr></thead><tbody>' + rows.join('') + '</tbody></table></div>');
        continue;
      }
      if (/^>\s?/.test(line)) {
        flushPara();
        var quote = [];
        while (i < lines.length && /^>\s?/.test(lines[i])) {
          quote.push(lines[i].replace(/^>\s?/, ''));
          i++;
        }
        html.push('<aside class="note">' + inline(quote.join(' ')) + '</aside>');
        continue;
      }
      if (/^\s*$/.test(line)) {
        flushPara();
        i++;
        continue;
      }
      para.push(line.trim());
      i++;
    }
    flushPara();
    return html.join('\n');
  }

  return { render: render, escapeHtml: escapeHtml, inline: inline, highlightJs: highlightJs };
});
