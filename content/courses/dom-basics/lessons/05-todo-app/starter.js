const form = document.querySelector("#todo-form");
const input = document.querySelector("#todo-input");
const list = document.querySelector("#todo-list");
const remaining = document.querySelector("#remaining");

function updateRemaining() {
  const items = document.querySelectorAll("#todo-list li");
  remaining.textContent = "残り " + items.length + " 件";
}

// form の submit イベントで、やることを追加しましょう
