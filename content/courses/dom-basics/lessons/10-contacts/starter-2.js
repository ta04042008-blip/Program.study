const form = document.querySelector("#contact-form");
const nameInput = document.querySelector("#name");
const phoneInput = document.querySelector("#phone");
const error = document.querySelector("#error");
const contacts = document.querySelector("#contacts");
const count = document.querySelector("#contact-count");
const filter = document.querySelector("#filter");

function applyFilter() {
  // filter の文字で li を表示したり隠したりして、表示されている数を count に書きましょう
}

// filter の input イベントと、Escape キーの処理を登録しましょう

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = nameInput.value.trim();
  const phone = phoneInput.value.trim();
  if (name === "" || phone === "") {
    error.textContent = "名前と電話番号を入力してください";
    return;
  }
  error.textContent = "";
  const li = document.createElement("li");
  li.textContent = name + "：" + phone;
  contacts.appendChild(li);
  nameInput.value = "";
  phoneInput.value = "";
  applyFilter();
});
