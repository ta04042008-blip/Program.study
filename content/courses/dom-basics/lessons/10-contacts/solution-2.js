const form = document.querySelector("#contact-form");
const nameInput = document.querySelector("#name");
const phoneInput = document.querySelector("#phone");
const error = document.querySelector("#error");
const contacts = document.querySelector("#contacts");
const count = document.querySelector("#contact-count");
const filter = document.querySelector("#filter");

function applyFilter() {
  const word = filter.value.trim();
  let shown = 0;
  for (const li of document.querySelectorAll("#contacts li")) {
    li.hidden = !li.textContent.includes(word);
    if (!li.hidden) {
      shown++;
    }
  }
  count.textContent = shown + " 件";
}

filter.addEventListener("input", applyFilter);
filter.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    filter.value = "";
    applyFilter();
  }
});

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
