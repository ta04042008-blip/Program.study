const items = document.querySelectorAll(".item");
let n = 1;
for (const item of items) {
  item.textContent = n + ". " + item.textContent;
  n++;
}
document.querySelector("#count").textContent = items.length + " 件";
