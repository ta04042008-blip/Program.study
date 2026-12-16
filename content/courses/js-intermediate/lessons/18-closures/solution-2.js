function once(fn) {
  let done = false;
  let result;
  return (...args) => {
    if (!done) {
      done = true;
      result = fn(...args);
    }
    return result;
  };
}

const init = once((name) => {
  console.log(name + " を準備しました");
  return 42;
});
console.log(init("設定"));
console.log(init("設定"));
