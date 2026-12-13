const form = document.querySelector("#todo-form");
const input = document.querySelector("#todo-input");
const list = document.querySelector("#todo-list");
const remaining = document.querySelector("#remaining");

function updateRemaining() {
  let count = 0;
  for (const li of document.querySelectorAll("#todo-list li")) {
    if (!li.classList.contains("done")) {
      count++;
    }
  }
  remaining.textContent = "残り " + count + " 件";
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
  span.addEventListener("click", () => {
    li.classList.toggle("done");
    updateRemaining();
  });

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
