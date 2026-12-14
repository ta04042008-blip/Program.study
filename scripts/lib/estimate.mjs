// Rough study time for a lesson, shown on the course and lesson pages.
// Reading the body (code examples are read slowly: about 300 characters a minute), a few minutes per exercise
// (plus one per extra file of a multi-file exercise), and a minute per quiz question; rounded up to 5 minutes.
export const READ_CHARS_PER_MINUTE = 300;
export const MINUTES_PER_EXERCISE = 7;
export const MINUTES_PER_EXTRA_FILE = 2;
export const MINUTES_PER_QUESTION = 1;

export function estimateMinutes({ bodyChars = 0, exercises = [], questions = 0 }) {
  let minutes = bodyChars / READ_CHARS_PER_MINUTE + questions * MINUTES_PER_QUESTION;
  for (const ex of exercises) minutes += MINUTES_PER_EXERCISE + Math.max(0, (ex.files || 1) - 1) * MINUTES_PER_EXTRA_FILE;
  return Math.max(5, Math.ceil(minutes / 5) * 5);
}

// lesson: as loaded by content.mjs (body, meta.quiz, exercises[].sources).
export function lessonMinutes(lesson) {
  return estimateMinutes({
    bodyChars: String(lesson.body || '').length,
    exercises: (lesson.exercises || []).map((ex) => ({ files: ex.sources ? ex.sources.length : 1 })),
    questions: ((lesson.meta && lesson.meta.quiz) || []).length
  });
}

// "約 25 分" / "約 1 時間 10 分"
export function formatMinutes(minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return '約 ' + (h ? h + ' 時間' + (m ? ' ' + m + ' 分' : '') : m + ' 分');
}
