const menu = document.querySelector("#menu");
const options = document.querySelectorAll("#menu li");
let selected = 0;

function show() {
  for (let i = 0; i < options.length; i++) {
    options[i].classList.toggle("selected", i === selected);
    options[i].setAttribute("aria-selected", String(i === selected));
  }
}

menu.addEventListener("keydown", (event) => {
  if (event.key === "ArrowDown") {
    event.preventDefault();
    if (selected < options.length - 1) {
      selected++;
    }
    show();
  } else if (event.key === "ArrowUp") {
    event.preventDefault();
    if (selected > 0) {
      selected--;
    }
    show();
  }
});
