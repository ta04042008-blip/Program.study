const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];

function formatDate(date) {
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();
  return y + "年" + m + "月" + d + "日（" + WEEKDAYS[date.getDay()] + "）";
}

console.log(formatDate(new Date(2026, 0, 5)));
