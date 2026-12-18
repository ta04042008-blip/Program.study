/* Program.study front-end. Pages: index (course list), course (lesson list), lesson (study + exercise). */
/* global PSMarkdown, PSRunner, PSExplain, PSProgress, PSEditing, PSSearch */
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
  // The last lesson opened, for the "続きから" link. Kept apart from the progress data (not exported).
  var LAST_KEY = 'ps.last.v1';
  function loadLast() {
    try { return JSON.parse(localStorage.getItem(LAST_KEY) || 'null'); } catch (e) { return null; }
  }
  function saveLast(courseId, lessonId) {
    try { localStorage.setItem(LAST_KEY, JSON.stringify({ course: courseId, lesson: lessonId })); } catch (e) { /* disabled */ }
  }
  function renderResume(holder, target, withCourse) {
    holder.innerHTML = '';
    holder.hidden = !target;
    if (!target) return;
    holder.appendChild(el('span', { className: 'resume-label', text: '続きから：' }));
    holder.appendChild(el('a', {
      href: 'lesson.html?c=' + encodeURIComponent(target.courseId) + '&l=' + encodeURIComponent(target.lessonId),
      text: 'レッスン ' + (target.index + 1) + '「' + target.lessonTitle + '」'
    }));
    if (withCourse) holder.appendChild(el('span', { className: 'muted', text: '（' + target.courseTitle + '）' }));
  }
  function lessonKey(courseId, lessonId) { return courseId + '/' + lessonId; }
  // The first exercise keeps the historic key so progress saved before multi-exercise lessons still counts.
  function exerciseKey(courseId, lessonId, index) {
    return lessonKey(courseId, lessonId) + (index === 0 ? '' : '#' + (index + 1));
  }
  function isExerciseCompleted(p, courseId, lessonId, index) {
    var entry = p[exerciseKey(courseId, lessonId, index)];
    return !!(entry && entry.completed);
  }
  // `lesson` is a catalog entry { id, exercises }; a lesson is complete when every exercise is.
  function isCompleted(p, courseId, lesson) {
    var n = lesson.exercises || 1;
    for (var i = 0; i < n; i++) if (!isExerciseCompleted(p, courseId, lesson.id, i)) return false;
    return true;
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
      var done = course.lessons.filter(function (l) { return isCompleted(progress, course.id, l); }).length;
      var total = course.lessons.length;
      var card = el('a', { className: 'card', href: 'course.html?c=' + encodeURIComponent(course.id) }, [
        el('h3', { text: course.title }),
        el('p', { text: course.description }),
        el('div', { className: 'meta' }, [
          el('span', { className: 'badge', text: course.level }),
          el('span', { text: total + ' レッスン' }),
          courseMinutes(course) ? el('span', { text: '目安 ' + formatMinutes(courseMinutes(course)) }) : null,
          (course.prerequisites || []).length ? el('span', { text: '前提：' + course.prerequisites.map(function (p) { return p.title; }).join('、') }) : null
        ]),
        progressBar(done, total),
        remainingNote(progress, course, done)
      ]);
      list.appendChild(card);
    });
    if (!catalog.courses.length) list.appendChild(el('p', { text: '公開中のコースはまだありません。' }));
    renderReview(catalog, progress);
    renderStreak(progress);
    renderResume($('#resume'), PSProgress.resumeTarget(loadLast(), progress, catalog), true);
  }

  var WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];
  function renderStreak(progress) {
    var a = PSProgress.activity(progress, new Date());
    $('#streak').hidden = !a.total;
    if (!a.total) return;
    $('#streak-count').textContent = a.streak
      ? '連続学習 ' + a.streak + ' 日'
      : '今日も 1 問解いて、連続学習を始めましょう。';
    var list = $('#streak-days');
    list.innerHTML = '';
    a.days.forEach(function (d, i) {
      var label = (d.date.getMonth() + 1) + '/' + d.date.getDate() + '（' + WEEKDAYS[d.date.getDay()] + '）';
      list.appendChild(el('li', {
        className: d.studied ? 'on' : 'off',
        title: label + (d.studied ? '：学習あり' : '：学習なし')
      }, [
        el('span', { className: 'mark', text: d.studied ? '●' : '○', 'aria-hidden': 'true' }),
        el('span', { className: 'day', text: i === a.days.length - 1 ? '今日' : WEEKDAYS[d.date.getDay()] }),
        el('span', { className: 'visually-hidden', text: label + (d.studied ? ' 学習あり' : ' 学習なし') })
      ]));
    });
  }

  function renderReview(catalog, progress) {
    var items = PSProgress.reviewCandidates(progress, catalog, 3);
    var list = $('#review-list');
    list.innerHTML = '';
    $('#review').hidden = !items.length;
    items.forEach(function (item) {
      var stats = [];
      if (item.attempts) stats.push('採点 ' + item.attempts + ' 回');
      if (item.hints) stats.push('ヒント ' + item.hints + ' 回');
      list.appendChild(el('li', {}, [
        el('a', { href: 'lesson.html?c=' + encodeURIComponent(item.courseId) + '&l=' + encodeURIComponent(item.lessonId), text: item.lessonTitle }),
        el('span', { className: 'muted', text: '（' + item.courseTitle + '）' + stats.join('・') })
      ]));
    });
  }

  // Text size and colour theme: saved by PSSettings (js/settings.js, loaded in <head> of every page) and applied at once.
  function setupSettings() {
    if (typeof PSSettings === 'undefined') return;
    var storage = null;
    try { storage = window.localStorage; } catch (e) { /* blocked */ }
    var current = PSSettings.load(storage || {});
    [['font-size', 'fontSize'], ['theme', 'theme']].forEach(function (pair) {
      Array.prototype.forEach.call(document.querySelectorAll('input[name="' + pair[0] + '"]'), function (input) {
        input.checked = input.value === current[pair[1]];
        input.addEventListener('change', function () {
          if (!input.checked) return;
          var next = { fontSize: current.fontSize, theme: current.theme };
          next[pair[1]] = input.value;
          // Applied even when it cannot be saved (storage blocked).
          current = PSSettings.save(storage || {}, next);
          PSSettings.applySettings(document, current);
        });
      });
    });
  }

  function setupDataTools(catalog) {
    var status = $('#data-status');
    var fileInput = $('#import-file');
    $('#export-btn').addEventListener('click', function () {
      var data = PSProgress.exportData(loadProgress());
      var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      var a = el('a', { href: URL.createObjectURL(blob), download: 'program-study-progress-' + data.exportedAt.slice(0, 10) + '.json' });
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
      status.className = 'muted';
      status.textContent = Object.keys(data.progress).length + ' 件の記録を書き出しました。';
    });
    $('#import-btn').addEventListener('click', function () { fileInput.click(); });
    fileInput.addEventListener('change', function () {
      var file = fileInput.files && fileInput.files[0];
      fileInput.value = '';
      if (!file) return;
      if (file.size > 5 * 1024 * 1024) {
        status.className = 'result-error';
        status.textContent = 'ファイルが大きすぎます（5MB まで）。';
        return;
      }
      file.text().then(function (text) {
        var imported = PSProgress.parseImport(text);
        var count = Object.keys(imported.progress).length;
        if (!confirm(count + ' 件の記録を読み込み、今の進捗と統合します。よろしいですか？')) return;
        saveProgress(PSProgress.merge(loadProgress(), imported.progress));
        renderIndex(catalog);
        status.className = 'result-pass';
        status.textContent = count + ' 件の記録を読み込みました。' + (imported.skipped ? '（形式が正しくない ' + imported.skipped + ' 件はスキップ）' : '');
      }).catch(function (e) {
        status.className = 'result-error';
        status.textContent = e.message;
      });
    });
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

  // Study time estimates come from the catalog (scripts/lib/estimate.mjs computes them at build time).
  function formatMinutes(minutes) {
    var h = Math.floor(minutes / 60);
    var m = minutes % 60;
    return '約 ' + (h ? h + ' 時間' + (m ? ' ' + m + ' 分' : '') : m + ' 分');
  }
  function courseMinutes(course) {
    return course.lessons.reduce(function (sum, l) { return sum + (l.minutes || 0); }, 0);
  }

  // "残りの目安": shown once a course is started and until it is complete (before that it equals the course total).
  function remainingNote(progress, course, done) {
    var left = PSProgress.remainingMinutes(progress, course);
    return done > 0 && left > 0 ? el('p', { className: 'remaining', text: '残りの目安 ' + formatMinutes(left) }) : null;
  }

  // ---------- course ----------
  function renderCourse(catalog) {
    var course = findCourse(catalog, params().get('c'));
    if (!course) return showError('コースが見つかりません。');
    document.title = course.title + ' | Program.study';
    var progress = loadProgress();
    $('#course-title').textContent = course.title;
    $('#course-description').textContent = course.description;
    var time = $('#course-time');
    time.hidden = !courseMinutes(course);
    time.textContent = '全 ' + course.lessons.length + ' レッスン・目安 ' + formatMinutes(courseMinutes(course));
    var prereq = $('#course-prereq');
    var pre = course.prerequisites || [];
    prereq.innerHTML = '';
    prereq.hidden = pre.length === 0;
    if (pre.length) {
      prereq.appendChild(document.createTextNode('前提コース：'));
      pre.forEach(function (p, i) {
        if (i) prereq.appendChild(document.createTextNode('、'));
        var done = (findCourse(catalog, p.id) && isCourseCompleted(progress, findCourse(catalog, p.id)));
        prereq.appendChild(el('a', { href: 'course.html?c=' + encodeURIComponent(p.id), text: p.title }));
        if (done) prereq.appendChild(document.createTextNode(' ✓'));
      });
    }
    var done = course.lessons.filter(function (l) { return isCompleted(progress, course.id, l); }).length;
    var holder = $('#course-progress');
    holder.innerHTML = '';
    holder.appendChild(progressBar(done, course.lessons.length));
    var note = remainingNote(progress, course, done);
    if (note) { note.id = 'course-remaining'; holder.appendChild(note); }
    renderResume($('#course-resume'), PSProgress.resumeTarget(loadLast(), progress, catalog, course.id), false);
    var list = $('#lesson-list');
    list.innerHTML = '';
    renderCourseComplete(catalog, course, progress, done === course.lessons.length && done > 0);
    setupCourseReset(catalog, course, progress);
    course.lessons.forEach(function (lesson, idx) {
      var completed = isCompleted(progress, course.id, lesson);
      var stats = PSProgress.lessonStats(progress, course.id, lesson.id, lesson.exercises);
      var statText = [];
      if (stats.attempts) statText.push('採点 ' + stats.attempts + ' 回');
      if (stats.hints) statText.push('ヒント ' + stats.hints + ' 回');
      list.appendChild(el('li', { className: completed ? 'completed' : '' }, [
        el('a', { href: 'lesson.html?c=' + encodeURIComponent(course.id) + '&l=' + encodeURIComponent(lesson.id) }, [
          el('span', { className: 'num', text: String(idx + 1) }),
          el('span', { className: 'title', text: lesson.title }),
          el('span', { className: 'time', text: lesson.minutes ? formatMinutes(lesson.minutes) : '' }),
          el('span', { className: 'stats', text: statText.join('・') }),
          el('span', { className: 'status' }, completed ? [el('span', { 'aria-hidden': 'true', text: '✓ ' }), document.createTextNode('完了')] : [])
        ])
      ]));
    });
  }

  // "このコースの進捗を消す": removes only this course's entries (other courses, settings and 続きから stay).
  function setupCourseReset(catalog, course, progress) {
    var holder = $('#course-reset');
    var count = PSProgress.removeCourse(progress, course.id).removed;
    holder.hidden = count === 0;
    var btn = $('#course-reset-btn');
    if (btn.getAttribute('data-ready')) return;
    btn.setAttribute('data-ready', '1');
    btn.addEventListener('click', function () {
      var current = loadProgress();
      var result = PSProgress.removeCourse(current, course.id);
      if (!result.removed) return;
      if (!confirm('「' + course.title + '」の完了の記録と保存したコード（' + result.removed + ' 件）を消します。ほかのコースの記録は残ります。元に戻せません。よろしいですか？')) return;
      saveProgress(result.progress);
      renderCourse(catalog);
      $('#course-reset-status').textContent = '「' + course.title + '」の進捗を消しました。';
      $('#course-title').focus();
    });
  }

  function isCourseCompleted(progress, course) {
    return course.lessons.length > 0 && course.lessons.every(function (l) { return isCompleted(progress, course.id, l); });
  }

  // Latest completedAt among the course's exercises, or null (progress imported from old exports may lack it).
  function lastCompletedAt(progress, courseId) {
    var prefix = courseId + '/';
    var last = null;
    Object.keys(progress).forEach(function (key) {
      var entry = progress[key];
      if (key.indexOf(prefix) !== 0 || !entry || !entry.completed || typeof entry.completedAt !== 'string') return;
      var d = new Date(entry.completedAt);
      if (!isNaN(d.getTime()) && (!last || d > last)) last = d;
    });
    return last;
  }
  function formatDate(d) {
    return d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日';
  }

  function renderCourseComplete(catalog, course, progress, complete) {
    var section = $('#course-complete');
    section.hidden = !complete;
    // Print styles (style.css @media print) turn the page into a completion record only when the course is done.
    document.body.classList.toggle('course-done', complete);
    if (!complete) return;
    $('#complete-course').textContent = 'コース：' + course.title + '（' + course.lessons.length + ' レッスン）';
    var last = lastCompletedAt(progress, course.id);
    var date = $('#complete-date');
    date.hidden = !last;
    date.textContent = last ? '修了日：' + formatDate(last) : '';
    var printBtn = $('#print-btn');
    if (!printBtn.getAttribute('data-ready')) {
      printBtn.setAttribute('data-ready', '1');
      printBtn.addEventListener('click', function () { window.print(); });
    }
    var summary = $('#complete-summary');
    summary.innerHTML = '';
    course.lessons.forEach(function (l) { summary.appendChild(el('li', { text: l.title })); });
    var next = $('#complete-next');
    next.innerHTML = '';
    var others = catalog.courses.filter(function (c) { return c.id !== course.id && !isCourseCompleted(progress, c); });
    if (others.length) {
      next.appendChild(el('h3', { text: '次のコース' }));
      others.forEach(function (c) {
        next.appendChild(el('p', {}, [el('a', { className: 'next-course', href: 'course.html?c=' + encodeURIComponent(c.id), text: c.title + ' →' })]));
      });
    } else {
      next.appendChild(el('p', { className: 'muted', text: '新しいコースは準備中です。用語集やサイト内検索で、学んだ内容を復習してみましょう。' }));
    }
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
      $('#lesson-step').textContent = 'レッスン ' + (idx + 1) + ' / ' + course.lessons.length + (meta.minutes ? '・目安 ' + formatMinutes(meta.minutes) : '');
      $('#lesson-body').innerHTML = PSMarkdown.render(lesson.body);
      renderQuiz(lesson.quiz || []);
      renderToc(!!(lesson.quiz && lesson.quiz.length));
      renderLessonTerms(course.id, meta.id);
      saveLast(course.id, meta.id);
      setupNav(course, idx);
      setupExercise(course, lesson);
    }).catch(function (e) { showError(e.message); });
  }

  // Table of contents for longer lessons: links to the body's h2 headings (given generated ids sec-1, sec-2, …),
  // then the quiz and the exercise. Heading text is copied with textContent, never as HTML.
  var TOC_MIN_HEADINGS = 3;
  function renderToc(hasQuiz) {
    var nav = $('#lesson-toc');
    var list = $('#toc-list');
    list.innerHTML = '';
    var headings = document.querySelectorAll('#lesson-body h2');
    nav.hidden = headings.length < TOC_MIN_HEADINGS;
    if (nav.hidden) return;
    function item(id, text) {
      list.appendChild(el('li', {}, [el('a', { href: '#' + id, text: text })]));
    }
    for (var i = 0; i < headings.length; i++) {
      headings[i].id = 'sec-' + (i + 1);
      item(headings[i].id, headings[i].textContent);
    }
    if (hasQuiz) item('quiz', '理解度チェック');
    item('exercise', '演習');
  }

  // Multiple-choice self check. Text goes through PSMarkdown.inline, which escapes HTML.
  function renderQuiz(quiz) {
    var section = $('#quiz');
    var list = $('#quiz-list');
    list.innerHTML = '';
    section.hidden = quiz.length === 0;
    quiz.forEach(function (q, qi) {
      var fieldset = el('fieldset', { className: 'quiz-item' });
      var legend = el('legend');
      legend.innerHTML = 'Q' + (qi + 1) + '. ' + PSMarkdown.inline(q.question);
      fieldset.appendChild(legend);
      // labels[ci] is the label of choice ci (the original number, used for grading); they are shown in the
      // order PSQuiz.order gives, so the right answer is not always in the same place.
      var labels = q.choices.map(function (choice, ci) {
        var input = el('input', { type: 'radio', name: 'quiz-' + qi, value: String(ci) });
        var span = el('span');
        span.innerHTML = PSMarkdown.inline(choice);
        return el('label', { className: 'quiz-choice' }, [input, span]);
      });
      PSQuiz.order(q.question, q.choices.length).forEach(function (ci) { fieldset.appendChild(labels[ci]); });
      var result = el('div', { className: 'quiz-result', role: 'status' });
      var button = el('button', { type: 'button', text: '答え合わせ' });
      button.addEventListener('click', function () {
        var picked = fieldset.querySelector('input:checked');
        result.innerHTML = '';
        labels.forEach(function (l) { l.classList.remove('correct', 'wrong'); });
        if (!picked) {
          result.appendChild(el('p', { className: 'muted', text: '選択肢を1つ選んでください。' }));
          return;
        }
        var ok = Number(picked.value) === q.answer;
        labels[q.answer].classList.add('correct');
        if (!ok) labels[Number(picked.value)].classList.add('wrong');
        result.appendChild(el('p', { className: ok ? 'result-pass' : 'quiz-wrong', text: ok ? '⭕ 正解！' : '❌ 不正解' }));
        var exp = el('p', { className: 'quiz-explanation' });
        exp.innerHTML = PSMarkdown.inline(q.explanation);
        result.appendChild(exp);
      });
      fieldset.appendChild(button);
      fieldset.appendChild(result);
      list.appendChild(fieldset);
    });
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

  // One concise, visually hidden live region for screen readers (the visible #output is not live,
  // so long console logs and test lists are not read out on every run).
  function announce(text) {
    var region = $('#sr-status');
    if (!region) return;
    region.textContent = '';
    setTimeout(function () { region.textContent = text; }, 50);
  }

  function resultSummary(res, withTests) {
    if (withTests) {
      var results = res.results || [];
      var passed = results.filter(function (r) { return r.passed; }).length;
      var head = '採点結果：' + results.length + ' 件中 ' + passed + ' 件合格。';
      if (res.passed) return head + 'すべてのテストに合格しました。';
      return head + (res.error ? 'エラー：' + res.error : 'まだ合格していないテストがあります。');
    }
    if (res.error) return '実行結果：エラー：' + res.error;
    var lines = (res.logs || []).length;
    return lines ? '実行結果：コンソール出力 ' + lines + ' 行。' : '実行結果：出力はありません。';
  }

  function setupExercise(course, lesson) {
    var exercises = lesson.exercises || [];
    // DOM courses run in a sandboxed iframe (PSDomRunner) and show a live preview.
    var isDom = course.runtime === 'dom';
    $('#preview-wrap').hidden = !isDom;
    function runCode(code, tests, toPreview) {
      if (!isDom) return PSRunner.run(code, tests);
      return PSDomRunner.run({ html: lesson.page || '', code: code, tests: tests, container: toPreview ? $('#preview') : null });
    }
    var editor = $('#editor');
    var gutter = $('#gutter');
    var hintBtn = $('#hint-btn');
    var current = 0;
    var hintIndex = 0;
    var lineCount = 0;
    var saveTimer = null;

    // Multi-file exercises (ex.files): one editor, a tab per file. The draft is stored as JSON in `code`.
    var fileTabs = $('#file-tabs');
    var contents = null; // { "math.js": "..." } for the current multi-file exercise
    var currentFile = 0;

    function ex() { return exercises[current]; }
    function files() { return ex().files || null; }
    function draftValue() {
      if (!files()) return editor.value;
      contents[files()[currentFile].name] = editor.value;
      return JSON.stringify({ files: contents });
    }
    function starterContents() {
      var out = {};
      files().forEach(function (f) { out[f.name] = f.starter; });
      return out;
    }
    function savedContents(saved) {
      var out = starterContents();
      var parsed = null;
      try { parsed = saved ? JSON.parse(saved) : null; } catch (e) { parsed = null; }
      if (parsed && parsed.files) {
        files().forEach(function (f) {
          if (!f.readonly && typeof parsed.files[f.name] === 'string') out[f.name] = parsed.files[f.name];
        });
      }
      return out;
    }
    function showFile(i) {
      if (files()) contents[files()[currentFile].name] = editor.value;
      currentFile = i;
      var f = files()[i];
      editor.value = contents[f.name];
      editor.readOnly = !!f.readonly;
      $('#editor-label').textContent = 'コードエディタ（' + f.name + (f.readonly ? '・読み取り専用' : '') + '）';
      editor.scrollTop = 0;
      updateGutter();
      Array.prototype.forEach.call(fileTabs.children, function (b, k) {
        b.setAttribute('aria-selected', k === i ? 'true' : 'false');
        b.tabIndex = k === i ? 0 : -1;
      });
    }
    function renderFileTabs() {
      fileTabs.innerHTML = '';
      fileTabs.hidden = !files();
      editor.readOnly = false;
      $('#editor-label').textContent = 'コードエディタ';
      if (!files()) return;
      files().forEach(function (f, k) {
        var b = el('button', { type: 'button', role: 'tab', id: 'file-tab-' + f.name.replace(/[^\w-]/g, '-'), className: 'file-tab', 'aria-controls': 'editor', text: f.name });
        if (f.readonly) b.appendChild(el('span', { className: 'readonly', text: '（読み取り専用）' }));
        b.addEventListener('click', function () { showFile(k); });
        fileTabs.appendChild(b);
      });
    }
    fileTabs.addEventListener('keydown', function (e) {
      if (!files() || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
      e.preventDefault();
      var n = files().length;
      var next = (currentFile + (e.key === 'ArrowRight' ? 1 : n - 1)) % n;
      showFile(next);
      fileTabs.children[next].focus();
    });
    /** The program to run: the editor's code, or every file bundled into one script. */
    function program() {
      if (!files()) return { code: editor.value };
      draftValue();
      var r = PSModules.bundle(files().map(function (f) { return { name: f.name, code: contents[f.name] }; }), files()[files().length - 1].name);
      return r.ok ? { code: r.code, lines: r.lines } : { error: r.error };
    }
    /** "3 行目", or "main.js の 3 行目" for a multi-file exercise; null when unknown. */
    function locationText(prog, line) {
      if (!line) return null;
      if (!prog.lines) return line + ' 行目';
      var loc = PSModules.locate(prog.lines, line);
      return loc ? loc.name + ' の ' + loc.line + ' 行目' : null;
    }
    function key() { return exerciseKey(course.id, lesson.id, current); }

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

    function saveDraftNow() {
      if (saveTimer === null) return;
      clearTimeout(saveTimer);
      saveTimer = null;
      var p = loadProgress();
      p[key()] = Object.assign({}, p[key()], { code: draftValue() });
      saveProgress(p);
    }

    // Tabs are only shown when the lesson has more than one exercise.
    var tabs = $('#exercise-tabs');
    tabs.innerHTML = '';
    tabs.hidden = exercises.length < 2;
    exercises.forEach(function (e, i) {
      var b = el('button', {
        type: 'button', role: 'tab', id: 'exercise-tab-' + (i + 1),
        'aria-controls': 'exercise-panel', className: 'tab'
      });
      b.addEventListener('click', function () { select(i); });
      tabs.appendChild(b);
    });

    function refreshTabs() {
      var p = loadProgress();
      Array.prototype.forEach.call(tabs.children, function (b, i) {
        var done = isExerciseCompleted(p, course.id, lesson.id, i);
        var title = exercises[i].title ? '：' + exercises[i].title : '';
        b.textContent = '';
        if (done) b.appendChild(el('span', { 'aria-hidden': 'true', text: '✓ ' }));
        b.appendChild(document.createTextNode('演習 ' + (i + 1) + title));
        if (done) b.appendChild(el('span', { className: 'visually-hidden', text: '（完了）' }));
        b.setAttribute('aria-selected', i === current ? 'true' : 'false');
        b.tabIndex = i === current ? 0 : -1;
        b.classList.toggle('done', done);
      });
      updateCompletedBadge(isExerciseCompleted(p, course.id, lesson.id, current));
    }

    function select(i) {
      saveDraftNow();
      current = i;
      var p = loadProgress();
      var saved = p[key()] && typeof p[key()].code === 'string' ? p[key()].code : null;
      $('#exercise-instructions').innerHTML = PSMarkdown.render(ex().instructions);
      renderFileTabs();
      if (files()) {
        contents = savedContents(saved);
        currentFile = 0;
        editor.value = contents[files()[0].name];
        showFile(0);
      } else {
        contents = null;
        editor.value = saved !== null ? saved : ex().starter;
        editor.scrollTop = 0;
        updateGutter();
      }
      hintIndex = 0;
      $('#hints').innerHTML = '';
      hintBtn.hidden = (ex().hints || []).length === 0;
      hintBtn.disabled = false;
      $('#output').innerHTML = '';
      var lastText = PSProgress.lastResultText(p[key()]);
      if (lastText) $('#output').appendChild(el('p', { className: 'last-result muted', text: lastText }));
      if (isDom) runCode('', [], true); // show the lesson's page before any code runs
      if (exercises.length > 1) $('#exercise-panel').setAttribute('aria-labelledby', 'exercise-tab-' + (current + 1));
      refreshTabs();
    }

    tabs.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      var next = (current + (e.key === 'ArrowRight' ? 1 : exercises.length - 1)) % exercises.length;
      select(next);
      tabs.children[next].focus();
    });

    editor.addEventListener('input', function () {
      updateGutter();
      clearTimeout(saveTimer);
      saveTimer = setTimeout(saveDraftNow, 400);
    });
    editor.addEventListener('scroll', function () { gutter.scrollTop = editor.scrollTop; });
    // Tab indents, but Esc releases it so keyboard users can always leave the editor (no keyboard trap).
    var tabIndents = true;
    editor.addEventListener('focus', function () { tabIndents = true; });
    editor.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        tabIndents = false;
        return;
      }
      if (e.key === 'Tab' && !tabIndents) return; // default: move focus
      if (e.key !== 'Tab' && e.key !== 'Shift') tabIndents = true;
      // Never interfere with IME composition (Japanese input confirms with Enter).
      if (e.isComposing || e.keyCode === 229) return;
      var plain = !e.shiftKey && !e.altKey && !e.ctrlKey && !e.metaKey;
      var edit = null;
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        execute(true);
        return;
      }
      if (editor.readOnly) return; // read-only files of a multi-file exercise
      if (e.key === 'Tab' && plain) edit = PSEditing.indent(editor.value, editor.selectionStart, editor.selectionEnd);
      else if (e.key === 'Enter' && plain) edit = PSEditing.newline(editor.value, editor.selectionStart, editor.selectionEnd);
      else if (!e.altKey && !e.ctrlKey && !e.metaKey) edit = PSEditing.closeBracket(editor.value, editor.selectionStart, editor.selectionEnd, e.key);
      if (edit) {
        e.preventDefault();
        editor.setRangeText(edit.text, edit.start, edit.end, 'end');
        editor.setSelectionRange(edit.caret, edit.caret);
        // setRangeText does not fire "input": notify so the gutter updates and the draft is saved.
        editor.dispatchEvent(new Event('input'));
      }
    });

    hintBtn.addEventListener('click', function () {
      var hints = ex().hints || [];
      if (hintIndex >= hints.length) return;
      $('#hints').appendChild(el('li', { text: hints[hintIndex] }));
      announce('ヒント ' + (hintIndex + 1) + '：' + hints[hintIndex]);
      hintIndex++;
      var p = loadProgress();
      if ((p[key()] && p[key()].hints || 0) < hintIndex) {
        p[key()] = Object.assign({}, p[key()], { hints: hintIndex });
        saveProgress(p);
      }
      if (hintIndex >= hints.length) hintBtn.disabled = true;
    });

    $('#reset-btn').addEventListener('click', function () {
      if (!confirm('コードを最初の状態に戻しますか？')) return;
      clearTimeout(saveTimer);
      saveTimer = null;
      if (files()) {
        contents = starterContents();
        editor.value = contents[files()[currentFile].name];
      } else {
        editor.value = ex().starter;
      }
      updateGutter();
      var p = loadProgress();
      if (p[key()]) { delete p[key()].code; saveProgress(p); }
    });
    $('#run-btn').addEventListener('click', function () { execute(false); });
    $('#check-btn').addEventListener('click', function () { execute(true); });

    function execute(withTests) {
      var index = current;
      var output = $('#output');
      var buttons = [$('#run-btn'), $('#check-btn')];
      buttons.forEach(function (b) { b.disabled = true; });
      output.innerHTML = '';
      output.appendChild(el('p', { className: 'muted', text: '実行中…' }));
      announce(withTests ? '採点中…' : '実行中…');
      var draft = draftValue();
      var prog = program();
      var gradedKey = key();
      if (withTests) {
        // Learning record: count grading runs until the exercise is first passed.
        var rec = loadProgress();
        var entry = rec[key()] || {};
        if (!entry.completed) {
          rec[key()] = Object.assign({}, entry, { attempts: (entry.attempts || 0) + 1 });
          saveProgress(rec);
        }
      }
      var tests = withTests ? ex().tests : [];
      var run = prog.error
        ? Promise.resolve({ logs: [], results: tests.map(function (t) { return { name: t.name, passed: false, message: '未実行' }; }), error: prog.error, passed: false })
        : runCode(prog.code, tests, !withTests);
      run.then(function (res) {
        res.errorWhere = locationText(prog, res.errorLine);
        (res.results || []).forEach(function (r) { r.where = locationText(prog, r.line); });
        buttons.forEach(function (b) { b.disabled = false; });
        if (withTests && tests.length) {
          // Remember the last grading result, shown when the exercise is opened again.
          var saved = loadProgress();
          var passedCount = (res.results || []).filter(function (r) { return r.passed; }).length;
          saved[gradedKey] = Object.assign({}, saved[gradedKey], { last: { passed: res.passed ? tests.length : Math.min(passedCount, tests.length), total: tests.length } });
          saveProgress(saved);
        }
        if (index !== current) return; // the learner switched exercises while this was running
        renderResult(res, withTests);
        announce(resultSummary(res, withTests));
        if (withTests && res.passed) {
          var p = loadProgress();
          p[key()] = Object.assign({}, p[key()], { code: draft, completed: true, completedAt: new Date().toISOString() });
          saveProgress(p);
          refreshTabs();
          if (isCourseCompleted(p, course)) {
            output.appendChild(el('p', { className: 'result-pass' }, [
              document.createTextNode('🎓 このコースのすべてのレッスンを完了しました！ '),
              el('a', { href: 'course.html?c=' + encodeURIComponent(course.id), text: '修了ページを見る' })
            ]));
          } else if (exercises.length > 1 && isCompleted(p, course.id, { id: lesson.id, exercises: exercises.length })) {
            output.appendChild(el('p', { className: 'result-pass', text: 'このレッスンの演習をすべて完了しました！' }));
          } else if (index + 1 < exercises.length) {
            var nextBtn = el('button', { type: 'button', className: 'primary', text: '次の演習へ →' });
            nextBtn.addEventListener('click', function () { select(index + 1); tabs.children[index + 1].focus(); });
            output.appendChild(nextBtn);
          }
        }
      });
    }

    // "エディタに写す": a button under each JavaScript example in the lesson body adds that code to the end of the editor.
    Array.prototype.forEach.call(document.querySelectorAll('#lesson-body pre > code.lang-js, #lesson-body pre > code.lang-javascript'), function (code) {
      var pre = code.parentNode;
      var btn = el('button', { type: 'button', className: 'ghost copy-to-editor', text: 'エディタに写す' });
      btn.addEventListener('click', function () {
        if (editor.readOnly) { announce('このファイルは読み取り専用なので、写せません。'); return; }
        var next = PSEditing.appendCode(editor.value, code.textContent);
        editor.value = next.text;
        editor.dispatchEvent(new Event('input'));
        editor.focus();
        editor.setSelectionRange(next.caret, next.caret);
        editor.scrollTop = editor.scrollHeight;
        announce('コード例をエディタの最後に写しました。');
      });
      pre.parentNode.insertBefore(el('p', { className: 'code-actions' }, [btn]), pre.nextSibling);
    });

    window.addEventListener('pagehide', saveDraftNow);
    select(0);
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
      output.appendChild(el('p', { className: 'result-error', text: res.error }));
      if (res.errorWhere) output.appendChild(el('p', { className: 'error-location', text: '場所：' + res.errorWhere }));
      var ex = explanation(res.error);
      if (ex) output.appendChild(ex);
    }
    if (withTests) {
      var list = el('ul', { className: 'test-results' });
      (res.results || []).forEach(function (r) {
        list.appendChild(el('li', { className: r.passed ? 'pass' : 'fail' }, [
          el('span', { className: 'mark', 'aria-hidden': 'true', text: r.passed ? '✓' : '✗' }),
          el('span', { className: 'visually-hidden', text: r.passed ? '合格：' : '不合格：' }),
          el('span', { text: r.name }),
          r.passed ? null : el('div', { className: 'detail', text: r.message + (r.where ? '（場所：' + r.where + '）' : '') }),
          r.passed || res.error ? null : explanation(r.message)
        ]));
      });
      output.appendChild(el('h4', { text: 'テスト結果' }));
      output.appendChild(list);
      output.appendChild(el('p', {
        className: res.passed ? 'result-pass' : 'result-fail',
        text: res.passed ? '🎉 すべてのテストに合格しました！' : 'まだ合格していないテストがあります。ヒントも参考にしてみましょう。'
      }));
    } else if (!res.error && (!res.logs || !res.logs.length)) {
      output.appendChild(el('p', { className: 'muted', text: '（出力はありません）' }));
    }
  }

  // ---------- glossary ----------
  function lessonHref(ref) {
    return 'lesson.html?c=' + encodeURIComponent(ref.course) + '&l=' + encodeURIComponent(ref.lesson);
  }

  function renderGlossary(glossary) {
    var list = $('#glossary-list');
    var search = $('#glossary-search');
    var count = $('#glossary-count');
    var index = $('#glossary-index');
    // One section per syllabary row (あ行, か行, …), with a link to it in the index.
    var rows = [];
    var rowById = {};
    function rowFor(reading) {
      var r = PSSearch.kanaRow(reading);
      if (!rowById[r.id]) {
        var heading = el('h2', { id: 'row-' + r.id, className: 'glossary-row', text: r.label === 'その他' ? r.label : r.label + '行' });
        var dl = el('dl');
        var section = el('section', { 'aria-labelledby': 'row-' + r.id }, [heading, dl]);
        list.appendChild(section);
        var link = el('a', { href: '#row-' + r.id, text: r.label });
        index.appendChild(el('li', {}, [link]));
        rowById[r.id] = { section: section, dl: dl, item: link.parentNode, shown: 0 };
        rows.push(rowById[r.id]);
      }
      return rowById[r.id];
    }
    var entries = glossary.terms.map(function (t) {
      var dt = el('dt', { id: t.id }, [el('span', { text: t.term }), el('small', { className: 'muted', text: '（' + t.reading + '）' })]);
      var desc = el('p');
      desc.innerHTML = PSMarkdown.inline(t.description);
      var links = t.lessons.length ? el('p', { className: 'term-lessons' }, [el('span', { className: 'muted', text: '関連レッスン: ' })]) : null;
      t.lessons.forEach(function (ref, i) {
        if (i) links.appendChild(document.createTextNode('、'));
        links.appendChild(el('a', { href: lessonHref(ref), text: ref.title }));
      });
      var related = (t.related || []).length ? el('p', { className: 'term-related' }, [el('span', { className: 'muted', text: '関連する用語: ' })]) : null;
      (t.related || []).forEach(function (r, i) {
        if (i) related.appendChild(document.createTextNode('、'));
        related.appendChild(el('a', { href: '#' + encodeURIComponent(r.id), text: r.term }));
      });
      var dd = el('dd', {}, [desc, links, related]);
      var row = rowFor(t.reading);
      row.dl.appendChild(dt);
      row.dl.appendChild(dd);
      return { row: row, dt: dt, dd: dd, text: (t.term + ' ' + t.reading + ' ' + t.description).toLowerCase() };
    });
    function filter() {
      var q = search.value.trim().toLowerCase();
      var shown = 0;
      rows.forEach(function (r) { r.shown = 0; });
      entries.forEach(function (e) {
        var hit = !q || e.text.indexOf(q) !== -1;
        e.dt.hidden = !hit;
        e.dd.hidden = !hit;
        if (hit) { shown++; e.row.shown++; }
      });
      // Rows without a matching term are hidden, in the list and in the index.
      rows.forEach(function (r) {
        r.section.hidden = r.shown === 0;
        r.item.hidden = r.shown === 0;
      });
      count.textContent = q ? shown + ' 件見つかりました' : glossary.terms.length + ' 語';
    }
    search.addEventListener('input', filter);
    filter();
    // #term-id (from lessons, search and 関連する用語) highlights that term; a filter hiding it is cleared.
    function showHash() {
      if (!location.hash) return;
      var target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (!target || target.tagName !== 'DT') return;
      if (target.hidden) { search.value = ''; filter(); }
      Array.prototype.forEach.call(list.querySelectorAll('dt.highlight'), function (d) { d.classList.remove('highlight'); });
      target.classList.add('highlight');
      target.scrollIntoView();
    }
    window.addEventListener('hashchange', showHash);
    showHash();
  }

  function renderLessonTerms(courseId, lessonId) {
    getJSON('data/glossary.json').then(function (glossary) {
      var terms = glossary.terms.filter(function (t) {
        return t.lessons.some(function (r) { return r.course === courseId && r.lesson === lessonId; });
      });
      var list = $('#terms-list');
      list.innerHTML = '';
      terms.forEach(function (t) {
        list.appendChild(el('li', {}, [el('a', { href: 'glossary.html#' + encodeURIComponent(t.id), text: t.term })]));
      });
      $('#lesson-terms').hidden = terms.length === 0;
    }).catch(function () { /* glossary is optional */ });
  }

  // ---------- search ----------
  // Text nodes with every query term wrapped in <mark> (built with text nodes only, never innerHTML).
  function marked(text, query) {
    return PSSearch.highlight(text, query).map(function (part) {
      return part.match ? el('mark', { text: part.text }) : document.createTextNode(part.text);
    });
  }

  function renderSearch(index) {
    var input = $('#search-input');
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
    $('#search-form').addEventListener('submit', function (ev) { ev.preventDefault(); update(true); });
    var timer = null;
    input.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(function () { update(true); }, 200); });
    input.value = params().get('q') || '';
    update(false);
    input.focus();
  }

  // ---------- boot ----------
  // Offline support (sw.js is generated by the build). Silently skipped where unsupported (e.g. file://).
  function registerServiceWorker() {
    if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
    navigator.serviceWorker.register('sw.js').catch(function () { /* offline support is optional */ });
  }

  document.addEventListener('DOMContentLoaded', function () {
    var page = document.body.getAttribute('data-page');
    registerServiceWorker();
    if (page === 'search') {
      getJSON('data/search.json').then(renderSearch).catch(function (e) { showError(e.message); });
      return;
    }
    if (page === 'glossary') {
      getJSON('data/glossary.json').then(renderGlossary).catch(function (e) { showError(e.message); });
      return;
    }
    if (page === 'index') setupSettings();
    getJSON('data/catalog.json').then(function (catalog) {
      if (page === 'index') { renderIndex(catalog); setupDataTools(catalog); }
      else if (page === 'course') renderCourse(catalog);
      else if (page === 'lesson') renderLesson(catalog);
    }).catch(function (e) { showError(e.message); });
  });
})();
