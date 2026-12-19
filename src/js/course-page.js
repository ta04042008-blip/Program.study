/* Program.study: the course page (course.html). Uses the helpers app.js shares as PSApp. */
/* global PSApp, PSProgress */
(function () {
  'use strict';

  var $ = PSApp.$;
  var el = PSApp.el;
  var params = PSApp.params;
  var showError = PSApp.showError;
  var loadProgress = PSApp.loadProgress;
  var saveProgress = PSApp.saveProgress;
  var loadLast = PSApp.loadLast;
  var renderResume = PSApp.renderResume;
  var isCompleted = PSApp.isCompleted;
  var isCourseCompleted = PSApp.isCourseCompleted;
  var findCourse = PSApp.findCourse;
  var progressBar = PSApp.progressBar;
  var remainingNote = PSApp.remainingNote;
  var formatMinutes = PSApp.formatMinutes;
  var courseMinutes = PSApp.courseMinutes;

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
    setupLessonFilter(done, course.lessons.length);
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

  // "未完了だけ表示": hides completed lessons in the list. Offered only while the course is partly done.
  function setupLessonFilter(done, total) {
    var holder = $('#lesson-filter');
    var btn = $('#lesson-filter-btn');
    var list = $('#lesson-list');
    var useful = done > 0 && done < total;
    holder.hidden = !useful;
    function apply(on) {
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      list.classList.toggle('hide-completed', on);
      $('#lesson-filter-status').textContent = on ? '完了した ' + done + ' レッスンを隠しています' : '';
    }
    if (!useful) apply(false);
    else apply(btn.getAttribute('aria-pressed') === 'true');
    if (btn.getAttribute('data-ready')) return;
    btn.setAttribute('data-ready', '1');
    btn.addEventListener('click', function () {
      var on = btn.getAttribute('aria-pressed') !== 'true';
      var count = list.querySelectorAll('li.completed').length;
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      list.classList.toggle('hide-completed', on);
      $('#lesson-filter-status').textContent = on ? '完了した ' + count + ' レッスンを隠しています' : '';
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

  document.addEventListener('DOMContentLoaded', function () {
    if (document.body.getAttribute('data-page') !== 'course') return;
    PSApp.getJSON('data/catalog.json').then(renderCourse).catch(function (e) { showError(e.message); });
  });
})();
