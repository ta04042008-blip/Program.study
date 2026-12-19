async function retry(task, times) {
  // task を最大 times 回まで試し、成功したらその結果を返しましょう
  return await task();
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

retry(flakyFetch, 5)
  .then((data) => console.log(data, calls + " 回目で成功"))
  .catch((error) => console.log(error.message));
