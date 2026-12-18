function wait(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

async function collectUntilEnd(source) {
  const list = [];
  // "おわり" が届いたら break しましょう
  return list;
}

async function* chat() {
  await wait(50);
  yield "やあ";
  await wait(50);
  yield "おわり";
  await wait(1000);
  yield "ここには来ない";
}

collectUntilEnd(chat()).then((list) => console.log(list));
