const input = document.querySelector("#name");
const greeting = document.querySelector("#greeting");

input.addEventListener("input", () => {
  if (input.value === "") {
    greeting.textContent = "名前を入力してください";
  } else {
    greeting.textContent = "こんにちは、" + input.value + "さん！";
  }
});
