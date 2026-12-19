const percentFormat = new Intl.NumberFormat("ja-JP", {
  style: "percent",
  maximumFractionDigits: 1
});

function percent(part, total) {
  if (total === 0) {
    return "-";
  }
  return percentFormat.format(part / total);
}

console.log(percent(1, 8));
console.log(percent(1, 0));
