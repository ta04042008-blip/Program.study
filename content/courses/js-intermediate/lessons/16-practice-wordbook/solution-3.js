class WordBookError extends Error {
  constructor(message) {
    super(message);
    this.name = "WordBookError";
  }
}

class WordBook {
  constructor() {
    this.words = new Map();
  }
  add(word, meaning) {
    if (typeof word !== "string" || word === "" || typeof meaning !== "string" || meaning === "") {
      throw new WordBookError("単語と意味は空でない文字列にしてください");
    }
    if (this.words.has(word)) {
      throw new WordBookError("「" + word + "」はもう登録されています");
    }
    this.words.set(word, meaning);
  }
  meaning(word) {
    return this.words.get(word) ?? null;
  }
  size() {
    return this.words.size;
  }
  save() {
    const list = [];
    for (const [word, meaning] of this.words) {
      list.push({ word, meaning });
    }
    return JSON.stringify(list);
  }
}

function grade(book, answers) {
  const mistakes = [];
  for (const a of answers) {
    const correct = book.meaning(a.word);
    if (correct === null) {
      throw new WordBookError("「" + a.word + "」は単語帳にありません");
    }
    if (a.answer.trim() !== correct) {
      mistakes.push({ word: a.word, answer: a.answer, correct });
    }
  }
  return { score: answers.length - mistakes.length, total: answers.length, mistakes };
}

const book = new WordBook();
book.add("apple", "りんご");
book.add("dog", "いぬ");
console.log(grade(book, [
  { word: "apple", answer: "りんご " },
  { word: "dog", answer: "ねこ" }
]));
