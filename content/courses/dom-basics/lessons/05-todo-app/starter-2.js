const form = document.querySelector("#todo-form");
const input = document.querySelector("#todo-input");
const list = document.querySelector("#todo-list");
const remaining = document.querySelector("#remaining");

function updateRemaining() {
  // 完了していない（class done が付いていない）li だけを数えましょう
  const items = document.querySelectorAll("#todo-list li");
  remaining.textContent = "残り " + items.length + " 件";
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (text === "") {
    return;
  }

  const li = document.createElement("li");
  const span = document.createElement("span");
  span.classList.add("text");
  span.textContent = text;
  // span を押したら、li の class done を切り替えましょう

  const del = document.createElement("button");
  del.classList.add("delete");
  del.textContent = "削除";
  del.addEventListener("click", () => {
    li.remove();
    updateRemaining();
  });

  li.appendChild(span);
  li.appendChild(del);
  list.appendChild(li);
  input.value = "";
  updateRemaining();
});
