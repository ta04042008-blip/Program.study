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

  // ここで年齢をチェックしましょう

  error.textContent = "";
  message.textContent = "登録しました：" + name;
});
