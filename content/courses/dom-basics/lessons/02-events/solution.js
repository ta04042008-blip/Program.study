let count = 0;
const countText = document.querySelector("#count");
const plus = document.querySelector("#plus");

plus.addEventListener("click", () => {
  count++;
  countText.textContent = count;
});

const reset = document.querySelector("#reset");
reset.addEventListener("click", () => {
  count = 0;
  countText.textContent = count;
});
