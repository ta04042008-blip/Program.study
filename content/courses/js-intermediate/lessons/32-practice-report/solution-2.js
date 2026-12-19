const percentFormat = new Intl.NumberFormat("ja-JP", { style: "percent", maximumFractionDigits: 1 });

function formatRow(name, amount, total, width) {
  const length = [...name].length;
  let padding = "";
  if (length < width) {
    padding = " ".repeat(width - length);
  }
  let share = "-";
  if (total !== 0) {
    share = percentFormat.format(amount / total);
  }
  return name + padding + " | " + amount.toLocaleString("ja-JP") + " 円 | " + share;
}

console.log(formatRow("りんご🍎", 2100, 4100, 6));
