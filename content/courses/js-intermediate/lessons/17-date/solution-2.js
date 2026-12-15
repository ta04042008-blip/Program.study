const DAY = 24 * 60 * 60 * 1000;

function addDays(date, n) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + n);
}

function daysUntil(from, to) {
  return Math.round((to - from) / DAY);
}

const today = new Date(2026, 11, 20);
console.log(addDays(today, 15).getMonth() + 1);
console.log(daysUntil(today, new Date(2027, 0, 1)));
