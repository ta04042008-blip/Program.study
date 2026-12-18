/*
 * Pure text-editing helpers for the code editor (no DOM), unit-tested in Node.
 * Each function takes (value, selectionStart, selectionEnd) and returns
 * { text, start, end, caret } = "replace value[start:end] with text, then put the caret at caret",
 * or null when the default browser behaviour should be used.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.PSEditing = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var INDENT = '  ';
  var OPEN = { '{': '}', '[': ']', '(': ')' };

  function lineStart(value, pos) {
    return value.lastIndexOf('\n', pos - 1) + 1;
  }

  function leadingSpaces(value, pos) {
    var start = lineStart(value, pos);
    var m = /^[ \t]*/.exec(value.slice(start, pos));
    return m ? m[0] : '';
  }

  /** Enter: keep the current indentation; one level deeper after an opening bracket. */
  function newline(value, selStart, selEnd) {
    var indent = leadingSpaces(value, selStart);
    var before = value.slice(lineStart(value, selStart), selStart).replace(/\s+$/, '');
    var prev = before.charAt(before.length - 1);
    var after = value.slice(selEnd);
    var next = /^[ \t]*(.?)/.exec(after)[1];
    if (OPEN[prev]) {
      var inner = indent + INDENT;
      if (next === OPEN[prev]) {
        // "{|}" → "{\n  |\n}"
        var text = '\n' + inner + '\n' + indent;
        return { text: text, start: selStart, end: selEnd, caret: selStart + 1 + inner.length };
      }
      return { text: '\n' + inner, start: selStart, end: selEnd, caret: selStart + 1 + inner.length };
    }
    return { text: '\n' + indent, start: selStart, end: selEnd, caret: selStart + 1 + indent.length };
  }

  /** Typing a closing bracket on a line that only has indentation removes one level. */
  function closeBracket(value, selStart, selEnd, ch) {
    if (ch !== '}' && ch !== ']' && ch !== ')') return null;
    if (selStart !== selEnd) return null;
    var start = lineStart(value, selStart);
    var before = value.slice(start, selStart);
    if (!/^[ \t]+$/.test(before) || before.length < INDENT.length) return null;
    var dedented = before.slice(0, before.length - INDENT.length);
    return { text: dedented + ch, start: start, end: selStart, caret: start + dedented.length + 1 };
  }

  /** Tab: insert two spaces at the caret (or replace the selection). */
  function indent(value, selStart, selEnd) {
    return { text: INDENT, start: selStart, end: selEnd, caret: selStart + INDENT.length };
  }

  /** Apply an edit result to a string (used by tests and as documentation of the contract). */
  function apply(value, edit) {
    return value.slice(0, edit.start) + edit.text + value.slice(edit.end);
  }

  /**
   * The editor text with `code` added at the end: one blank line between the existing code and the new code,
   * and a final newline. Returns { text, caret } (caret at the end).
   */
  function appendCode(value, code) {
    var before = String(value || '').replace(/\s+$/, '');
    var add = String(code || '').replace(/\s+$/, '');
    var text = (before ? before + '\n\n' : '') + add + '\n';
    return { text: text, caret: text.length };
  }

  return { appendCode: appendCode, newline: newline, closeBracket: closeBracket, indent: indent, apply: apply };
});
