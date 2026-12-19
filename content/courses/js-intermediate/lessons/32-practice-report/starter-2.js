function formatRow(name, amount, total, width) {
  // 商品名を width 文字にそろえ、金額をカンマ区切り、割合をパーセントにしてつなげましょう
  return name + " | " + amount + " 円 | " + amount / total;
}

console.log(formatRow("りんご🍎", 2100, 4100, 6));
