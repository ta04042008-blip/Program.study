const form = document.querySelector("#contact-form");
const nameInput = document.querySelector("#name");
const phoneInput = document.querySelector("#phone");
const error = document.querySelector("#error");
const contacts = document.querySelector("#contacts");
const count = document.querySelector("#contact-count");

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
  count.textContent = document.querySelectorAll("#contacts li").length + " 件";
});
