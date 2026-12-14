const questions = document.querySelectorAll(".question");

for (const question of questions) {
  question.addEventListener("click", () => {
    const answer = document.getElementById(question.dataset.target);
    answer.hidden = !answer.hidden;
    if (answer.hidden) {
      question.setAttribute("aria-expanded", "false");
    } else {
      question.setAttribute("aria-expanded", "true");
    }
  });
}
