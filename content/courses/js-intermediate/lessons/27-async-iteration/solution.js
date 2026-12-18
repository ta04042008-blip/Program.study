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

async function main() {
  for await (const x of countdown(3, 100)) {
    console.log(x);
  }
}
main();
