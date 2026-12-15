const DAY = 24 * 60 * 60 * 1000;

function addDays(date, n) {
  // 新しい Date を作って返しましょう（date は書きかえない）
  return date;
}

function daysUntil(from, to) {
  // 引き算でミリ秒を求めて、日数（整数）にしましょう
  return 0;
}

const today = new Date(2026, 11, 20);
console.log(addDays(today, 15).getMonth() + 1);
console.log(daysUntil(today, new Date(2027, 0, 1)));
