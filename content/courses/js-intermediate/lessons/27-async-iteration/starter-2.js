function wait(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

async function* countdown(n, ms) {
  for (let i = n; i >= 1; i--) {
    await wait(ms);
    yield i;
  }
}

async function sumAll(source) {
  let total = 0;
  // for await で届いた数を total に足しましょう
  return total;
}

sumAll(countdown(4, 100)).then((total) => console.log(total));
