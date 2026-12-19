function formatPrice(n) {
  // 3 けたごとにカンマを入れて、後ろに " 円" を付けましょう
  return n + " 円";
}

function formatOneDecimal(n) {
  // カンマ区切りで、小数をいつも 1 けた表示しましょう
  return String(n);
}

console.log(formatPrice(1234567));
console.log(formatOneDecimal(1234.56));
