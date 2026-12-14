const search = document.querySelector("#search");
const items = document.querySelectorAll("#items li");

search.addEventListener("input", () => {
  const word = search.value.trim().toLowerCase();
  for (const item of items) {
    item.hidden = !item.textContent.toLowerCase().includes(word);
  }
  // 表示されている li を数えて、#count と #empty を更新しましょう
});
