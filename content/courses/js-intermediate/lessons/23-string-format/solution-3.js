function percentBar(label, ratio) {
  const bar = "#".repeat(Math.round(ratio * 10)).padEnd(10, ".");
  const percent = (ratio * 100).toFixed(1).padStart(5);
  return label.padEnd(6) + bar + " " + percent + "%";
}

console.log(percentBar("JS", 0.5));
console.log(percentBar("CSS", 0.25));
