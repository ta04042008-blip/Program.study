const quiz = [
  { question: "1 + 2 * 3 は？", choices: ["9", "7", "5"], answer: 1 },
  { question: "配列の最後に要素を足すメソッドは？", choices: ["push", "pop", "shift"], answer: 0 },
  { question: "型も含めて等しいかを調べる演算子は？", choices: ["=", "==", "==="], answer: 2 }
];
let current = 0;
let score = 0;

const progress = document.querySelector("#progress");
const questionText = document.querySelector("#question");
const choices = document.querySelector("#choices");
const feedback = document.querySelector("#feedback");
const next = document.querySelector("#next");

function showQuestion() {
  const q = quiz[current];
  progress.textContent = (current + 1) + " / " + quiz.length + " 問目";
  questionText.textContent = q.question;
  feedback.textContent = "";
  next.hidden = true;
  choices.textContent = "";
  for (let i = 0; i < q.choices.length; i++) {
    const button = document.createElement("button");
    button.classList.add("choice");
    button.textContent = q.choices[i];
    button.addEventListener("click", () => {
      answer(i);
    });
    choices.appendChild(button);
  }
}

function answer(i) {
  const q = quiz[current];
  if (i === q.answer) {
    score++;
    feedback.textContent = "正解！";
  } else {
    feedback.textContent = "ざんねん！ 正解は「" + q.choices[q.answer] + "」";
  }
  for (const button of document.querySelectorAll(".choice")) {
    button.disabled = true;
  }
  next.hidden = false;
}

const result = document.querySelector("#result");

next.addEventListener("click", () => {
  current++;
  if (current < quiz.length) {
    showQuestion();
  } else {
    progress.textContent = "おわり";
    questionText.textContent = "";
    choices.textContent = "";
    feedback.textContent = "";
    next.hidden = true;
    result.textContent = quiz.length + " 問中 " + score + " 問正解！";
    result.hidden = false;
  }
});

showQuestion();
