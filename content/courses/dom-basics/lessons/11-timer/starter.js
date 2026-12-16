const timeEl = document.querySelector("#time");
let tenths = 0;
let timerId = null;

function show() {
  timeEl.textContent = (tenths / 10).toFixed(1);
}

document.querySelector("#start").addEventListener("click", () => {
  // 動いていなければ、100 ミリ秒ごとに tenths を増やして表示しましょう
});

document.querySelector("#stop").addEventListener("click", () => {
  // タイマーを止めましょう
});

document.querySelector("#reset").addEventListener("click", () => {
  // 止めて、0.0 に戻しましょう
});
