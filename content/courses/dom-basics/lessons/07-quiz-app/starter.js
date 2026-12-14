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
  // q.choices の選択肢ごとに、class choice のボタンを作って choices に追加しましょう
  // ボタンを押したら answer(番号) を呼び出します
}

function answer(i) {
  // 正解なら score を増やして「正解！」、ちがえば「ざんねん！ 正解は「〇〇」」と表示
  // すべての選択肢を押せなくして、#next を表示しましょう
}

showQuestion();
