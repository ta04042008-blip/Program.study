function formatClock(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor(seconds / 60) % 60;
  const s = seconds % 60;
  // それぞれを 2 桁の文字列にして ":" でつなぎましょう
  return "";
}

console.log(formatClock(3725));
