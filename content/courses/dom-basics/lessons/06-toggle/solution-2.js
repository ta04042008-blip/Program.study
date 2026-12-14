const buttons = document.querySelectorAll(".tab-button");
const panels = document.querySelectorAll(".panel");

for (const button of buttons) {
  button.addEventListener("click", () => {
    for (const panel of panels) {
      panel.hidden = panel.id !== button.dataset.panel;
    }
    for (const other of buttons) {
      other.setAttribute("aria-selected", "false");
    }
    button.setAttribute("aria-selected", "true");
  });
}
