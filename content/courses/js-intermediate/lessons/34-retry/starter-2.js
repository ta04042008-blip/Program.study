function wait(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

async function retryWithBackoff(task, times, firstDelay) {
  let delay = firstDelay;
  let lastError;
  for (let i = 0; i < times; i++) {
    try {
      return await task();
    } catch (error) {
      lastError = error;
      // 最後の 1 回でなければ、delay だけ待ってから delay を 2 倍にしましょう
    }
  }
  throw lastError;
}

// 3 回目でやっと成功する、調子の悪い通信のまね
let calls = 0;
async function flakyFetch() {
  calls++;
  if (calls < 3) {
    throw new Error("通信に失敗しました（" + calls + " 回目）");
  }
  return "データ";
}

retryWithBackoff(flakyFetch, 5, 100)
  .then((data) => console.log(data, calls + " 回目で成功"))
  .catch((error) => console.log(error.message));
