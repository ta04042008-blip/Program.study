function delay(ms, value) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(value), ms);
  });
}

function withTimeout(promise, ms) {
  const timeout = new Promise((resolve, reject) => {
    // ms ミリ秒後に reject(new Error("時間切れです")) しましょう
  });
  // promise と timeout を Promise.race で競わせましょう
  return promise;
}

withTimeout(delay(50, "間に合った"), 200).then((v) => console.log(v));
