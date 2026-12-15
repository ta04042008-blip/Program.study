function delay(ms, value) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(value), ms);
  });
}

function withTimeout(promise, ms) {
  const timeout = new Promise((resolve, reject) => {
    setTimeout(() => reject(new Error("時間切れです")), ms);
  });
  return Promise.race([promise, timeout]);
}

withTimeout(delay(50, "間に合った"), 200).then((v) => console.log(v));
