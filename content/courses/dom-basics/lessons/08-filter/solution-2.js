const search = document.querySelector("#search");
const items = document.querySelectorAll("#items li");

search.addEventListener("input", () => {
  const word = search.value.trim().toLowerCase();
  for (const item of items) {
    item.hidden = !item.textContent.toLowerCase().includes(word);
  }
  let shown = 0;
  for (const item of items) {
    if (!item.hidden) {
      shown++;
    }
  }
  document.querySelector("#count").textContent = shown + " 件";
  document.querySelector("#empty").hidden = shown > 0;
});
