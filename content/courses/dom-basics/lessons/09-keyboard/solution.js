const input = document.querySelector("#tag-input");
const tags = document.querySelector("#tags");

input.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    const text = input.value.trim();
    if (text !== "") {
      const li = document.createElement("li");
      li.textContent = text;
      tags.appendChild(li);
    }
    input.value = "";
  } else if (event.key === "Escape") {
    input.value = "";
  }
});
