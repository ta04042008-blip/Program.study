function once(fn) {
  // もう呼んだかどうかと、1 回目の結果を覚えておきましょう
  return (...args) => fn(...args);
}

const init = once((name) => {
  console.log(name + " を準備しました");
  return 42;
});
console.log(init("設定"));
console.log(init("設定"));
