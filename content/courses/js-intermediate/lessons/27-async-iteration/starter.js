function wait(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

async function* countdown(n, ms) {
  // n から 1 まで、待ってから yield しましょう
}

async function main() {
  for await (const x of countdown(3, 100)) {
    console.log(x);
  }
}
main();
