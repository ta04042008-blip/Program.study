const input = document.querySelector("#todo");
const list = document.querySelector("#list");
const total = document.querySelector("#total");
let count = 0;

const add = document.querySelector("#add");
add.addEventListener("click", () => {
  const text = input.value.trim();
  if (text === "") {
    return;
  }
  const li = document.createElement("li");
  li.textContent = text;
  list.appendChild(li);
  input.value = "";
  count++;
  total.textContent = count + " 件";
});
