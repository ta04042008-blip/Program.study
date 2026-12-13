const menu = [
  { name: "カレー", price: 800 },
  { name: "おにぎり", price: 150 },
  { name: "ラーメン", price: 900 },
  { name: "みそ汁", price: 120 }
];
const menuList = document.querySelector("#menu");

for (const item of menu) {
  const li = document.createElement("li");
  li.textContent = item.name + "：" + item.price + "円";
  if (item.price < 500) {
    li.classList.add("cheap");
  }
  menuList.appendChild(li);
}
