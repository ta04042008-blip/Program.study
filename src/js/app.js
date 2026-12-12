/* Program.study front-end. Pages: index (course list), course (lesson list), lesson (study + exercise). */
/* global PSMarkdown, PSRunner, PSExplain */
(function () {
  'use strict';

  var STORAGE_KEY = 'ps.progress.v1';

  // ---------- progress storage ----------
  function loadProgress() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      var data = raw ? JSON.parse(raw) : {};
      return data && typeof data === 'object' ? data : {};
    } catch (e) {
      return {};
    }
  }
  function saveProgress(p) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); } catch (e) { /* storage full or disabled */ }
  }
  function lessonKey(courseId, lessonId) { return courseId + '/' + lessonId; }
  function isCompleted(p, courseId, lessonId) {
    var entry = p[lessonKey(courseId, lessonId)];
    return !!(entry && entry.completed);
  }

  // ---------- helpers ----------
  function $(sel) { return document.querySelector(sel); }
  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'text') node.textContent = attrs[k];
      else if (k === 'className') node.className = attrs[k];
      else node.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) { if (c) node.appendChild(c); });
    return node;
  }
  function getJSON(url) {
    return fetch(url, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error(url + ' の読み込みに失敗しました (' + r.status + ')');
      return r.json();
    });
  }
  function params() { return new URLSearchParams(location.search); }
  function showError(message) {
    var main = $('main');
    main.innerHTML = '';
    main.appendChild(el('div', { className: 'error-box', role: 'alert' }, [
      el('p', { text: message }),
      el('p', {}, [el('a', { href: 'index.html', text: 'トップへ戻る' })])
    ]));
  }
  function findCourse(catalog, id) {
    for (var i = 0; i < catalog.courses.length; i++) if (catalog.courses[i].id === id) return catalog.courses[i];
    return null;
  }

  // ---------- index ----------
  function renderIndex(catalog) {
    var progress = loadProgress();
    var list = $('#course-list');
    list.innerHTML = '';
    catalog.courses.forEach(function (course) {
      var done = course.lessons.filter(function (l) { return isCompleted(progress, course.id, l.id); }).length;
      var total = course.lessons.length;
      var card = el('a', { className: 'card', href: 'course.html?c=' + encodeURIComponent(course.id) }, [
        el('h3', { text: course.title }),
        el('p', { text: course.description }),
        el('div', { className: 'meta' }, [
          el('span', { className: 'badge', text: course.level }),
          el('span', { text: total + ' レッスン' })
        ]),
        progressBar(done, total)
      ]);
      list.appendChild(card);
    });
    if (!catalog.courses.length) list.appendChild(el('p', { text: '公開中のコースはまだありません。' }));
  }

  function progressBar(done, total) {
    var pct = total ? Math.round((done / total) * 100) : 0;
    var fill = el('div', { className: 'progress-fill' });
    fill.style.width = pct + '%'; // CSSOM is allowed by the CSP; inline style attributes are not
    return el('div', { className: 'progress' }, [
      el('div', { className: 'progress-track', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(pct), 'aria-label': '進捗' }, [
        fill
      ]),
      el('span', { className: 'progress-label', text: done + ' / ' + total + ' 完了' })
    ]);
  }

  // ---------- course ----------
  function renderCourse(catalog) {
    var course = findCourse(catalog, params().get('c'));
    if (!course) return showError('コースが見つかりません。');
    document.title = course.title + ' | Program.study';
    var progress = loadProgress();
    $('#course-title').textContent = course.title;
    $('#course-description').textContent = course.description;
    var done = course.lessons.filter(function (l) { return isCompleted(progress, course.id, l.id); }).length;
    var holder = $('#course-progress');
    holder.innerHTML = '';
    holder.appendChild(progressBar(done, course.lessons.length));
    var list = $('#lesson-list');
    list.innerHTML = '';
    course.lessons.forEach(function (lesson, idx) {
      var completed = isCompleted(progress, course.id, lesson.id);
      list.appendChild(el('li', { className: completed ? 'completed' : '' }, [
        el('a', { href: 'lesson.html?c=' + encodeURIComponent(course.id) + '&l=' + encodeURIComponent(lesson.id) }, [
          el('span', { className: 'num', text: String(idx + 1) }),
          el('span', { className: 'title', text: lesson.title }),
          el('span', { className: 'status', text: completed ? '✓ 完了' : '' })
        ])
      ]));
    });
  }

  // ---------- lesson ----------
  function renderLesson(catalog) {
    var q = params();
    var course = findCourse(catalog, q.get('c'));
    if (!course) return showError('コースが見つかりません。');
    var idx = -1;
    for (var i = 0; i < course.lessons.length; i++) if (course.lessons[i].id === q.get('l')) idx = i;
    if (idx < 0) return showError('レッスンが見つかりません。');
    var meta = course.lessons[idx];

    getJSON('data/' + encodeURIComponent(course.id) + '/' + encodeURIComponent(meta.id) + '.json').then(function (lesson) {
      document.title = lesson.title + ' | ' + course.title + ' | Program.study';
      var crumb = $('#crumb-course');
      crumb.textContent = course.title;
      crumb.setAttribute('href', 'course.html?c=' + encodeURIComponent(course.id));
      $('#lesson-title').textContent = lesson.title;
      $('#lesson-step').textContent = 'レッスン ' + (idx + 1) + ' / ' + course.lessons.length;
      $('#lesson-body').innerHTML = PSMarkdown.render(lesson.body);
      $('#exercise-instructions').innerHTML = PSMarkdown.render(lesson.exercise.instructions);
      setupNav(course, idx);
      setupExercise(course, lesson);
    }).catch(function (e) { showError(e.message); });
  }

  function setupNav(course, idx) {
    var prev = course.lessons[idx - 1];
    var next = course.lessons[idx + 1];
    var prevLink = $('#prev-lesson');
    var nextLink = $('#next-lesson');
    if (prev) {
      prevLink.href = 'lesson.html?c=' + encodeURIComponent(course.id) + '&l=' + encodeURIComponent(prev.id);
      prevLink.textContent = '← ' + prev.title;
      prevLink.hidden = false;
    }
    if (next) {
      nextLink.href = 'lesson.html?c=' + encodeURIComponent(course.id) + '&l=' + encodeURIComponent(next.id);
      nextLink.textContent = next.title + ' →';
    } else {
      nextLink.href = 'course.html?c=' + encodeURIComponent(course.id);
      nextLink.textContent = 'コース一覧へ戻る';
    }
    nextLink.hidden = false;
  }

  function setupExercise(course, lesson) {
    var key = lessonKey(course.id, lesson.id);
    var editor = $('#editor');
    var gutter = $('#gutter');
    var lineCount = 0;
    function updateGutter() {
      var n = editor.value.split('\n').length;
      if (n !== lineCount) {
        var nums = [];
        for (var i = 1; i <= n; i++) nums.push(i);
        gutter.textContent = nums.join('\n');
        lineCount = n;
      }
      gutter.scrollTop = editor.scrollTop;
    }
    editor.addEventListener('input', updateGutter);
    editor.addEventListener('scroll', function () { gutter.scrollTop = editor.scrollTop; });
    var progress = loadProgress();
    var saved = progress[key] && typeof progress[key].code === 'string' ? progress[key].code : null;
    editor.value = saved !== null ? saved : lesson.exercise.starter;
    updateGutter();
    updateCompletedBadge(isCompleted(progress, course.id, lesson.id));

    var saveTimer = null;
    editor.addEventListener('input', function () {
      clearTimeout(saveTimer);
      saveTimer = setTimeout(function () {
        var p = loadProgress();
        p[key] = Object.assign({}, p[key], { code: editor.value });
        saveProgress(p);
      }, 400);
    });
    editor.addEventListener('keydown', function (e) {
      if (e.key === 'Tab' && !e.shiftKey && !e.altKey && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        var s = editor.selectionStart;
        editor.setRangeText('  ', s, editor.selectionEnd, 'end');
      } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        check();
      }
    });

    var hintIndex = 0;
    var hints = lesson.exercise.hints || [];
    var hintBtn = $('#hint-btn');
    hintBtn.hidden = hints.length === 0;
    hintBtn.addEventListener('click', function () {
      if (hintIndex >= hints.length) return;
      $('#hints').appendChild(el('li', { text: hints[hintIndex] }));
      hintIndex++;
      if (hintIndex >= hints.length) hintBtn.disabled = true;
    });

    $('#reset-btn').addEventListener('click', function () {
      if (!confirm('コードを最初の状態に戻しますか？')) return;
      editor.value = lesson.exercise.starter;
      updateGutter();
      var p = loadProgress();
      if (p[key]) { delete p[key].code; saveProgress(p); }
    });
    $('#run-btn').addEventListener('click', function () { execute(false); });
    $('#check-btn').addEventListener('click', check);

    function check() { execute(true); }

    function execute(withTests) {
      var output = $('#output');
      var buttons = [$('#run-btn'), $('#check-btn')];
      buttons.forEach(function (b) { b.disabled = true; });
      output.innerHTML = '';
      output.appendChild(el('p', { className: 'muted', text: '実行中…' }));
      PSRunner.run(editor.value, withTests ? lesson.exercise.tests : []).then(function (res) {
        buttons.forEach(function (b) { b.disabled = false; });
        renderResult(res, withTests);
        if (withTests && res.passed) {
          var p = loadProgress();
          p[key] = Object.assign({}, p[key], { code: editor.value, completed: true, completedAt: new Date().toISOString() });
          saveProgress(p);
          updateCompletedBadge(true);
        }
      });
    }
  }

  function updateCompletedBadge(done) {
    $('#completed-badge').hidden = !done;
  }

  function renderResult(res, withTests) {
    var output = $('#output');
    output.innerHTML = '';
    if (res.logs && res.logs.length) {
      output.appendChild(el('h4', { text: 'コンソール出力' }));
      output.appendChild(el('pre', { className: 'console', text: res.logs.join('\n') }));
    }
    var shownExplanations = {};
    function explanation(message) {
      var text = typeof PSExplain !== 'undefined' ? PSExplain.explain(message) : null;
      if (!text || shownExplanations[text]) return null;
      shownExplanations[text] = true;
      return el('p', { className: 'explain', text: '💡 ' + text });
    }
    if (res.error) {
      output.appendChild(el('p', { className: 'result-error', role: 'alert', text: res.error }));
      var ex = explanation(res.error);
      if (ex) output.appendChild(ex);
    }
    if (withTests) {
      var list = el('ul', { className: 'test-results' });
      (res.results || []).forEach(function (r) {
        list.appendChild(el('li', { className: r.passed ? 'pass' : 'fail' }, [
          el('span', { className: 'mark', text: r.passed ? '✓' : '✗' }),
          el('span', { text: r.name }),
          r.passed ? null : el('div', { className: 'detail', text: r.message }),
          r.passed || res.error ? null : explanation(r.message)
        ]));
      });
      output.appendChild(el('h4', { text: 'テスト結果' }));
      output.appendChild(list);
      output.appendChild(el('p', {
        className: res.passed ? 'result-pass' : 'result-fail',
        role: 'status',
        text: res.passed ? '🎉 すべてのテストに合格しました！' : 'まだ合格していないテストがあります。ヒントも参考にしてみましょう。'
      }));
    } else if (!res.error && (!res.logs || !res.logs.length)) {
      output.appendChild(el('p', { className: 'muted', text: '（出力はありません）' }));
    }
  }

  // ---------- boot ----------
  document.addEventListener('DOMContentLoaded', function () {
    var page = document.body.getAttribute('data-page');
    getJSON('data/catalog.json').then(function (catalog) {
      if (page === 'index') renderIndex(catalog);
      else if (page === 'course') renderCourse(catalog);
      else if (page === 'lesson') renderLesson(catalog);
    }).catch(function (e) { showError(e.message); });
  });
})();
