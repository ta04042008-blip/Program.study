function formatPrice(n) {
  return n.toLocaleString("ja-JP") + " 円";
}

const oneDecimal = new Intl.NumberFormat("ja-JP", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1
});

function formatOneDecimal(n) {
  return oneDecimal.format(n);
}

console.log(formatPrice(1234567));
console.log(formatOneDecimal(1234.56));
