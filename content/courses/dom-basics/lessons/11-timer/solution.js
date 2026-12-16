const timeEl = document.querySelector("#time");
let tenths = 0;
let timerId = null;

function show() {
  timeEl.textContent = (tenths / 10).toFixed(1);
}

function stop() {
  clearInterval(timerId);
  timerId = null;
}

document.querySelector("#start").addEventListener("click", () => {
  if (timerId !== null) {
    return;
  }
  timerId = setInterval(() => {
    tenths++;
    show();
  }, 100);
});

document.querySelector("#stop").addEventListener("click", () => {
  stop();
});

document.querySelector("#reset").addEventListener("click", () => {
  stop();
  tenths = 0;
  show();
});
