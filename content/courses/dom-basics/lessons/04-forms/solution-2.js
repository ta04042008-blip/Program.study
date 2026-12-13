const form = document.querySelector("#signup");
const nickname = document.querySelector("#nickname");
const ageInput = document.querySelector("#age");
const error = document.querySelector("#error");
const message = document.querySelector("#message");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = nickname.value.trim();
  if (name === "") {
    error.textContent = "ニックネームを入力してください";
    message.textContent = "";
    return;
  }

  const text = ageInput.value.trim();
  const age = Number(text);
  if (text === "" || Math.floor(age) !== age || age < 0 || age > 120) {
    error.textContent = "年齢は 0〜120 の整数で入力してください";
    message.textContent = "";
    ageInput.classList.add("invalid");
    return;
  }
  ageInput.classList.remove("invalid");

  error.textContent = "";
  message.textContent = "登録しました：" + name + "（" + age + " 歳）";
});
