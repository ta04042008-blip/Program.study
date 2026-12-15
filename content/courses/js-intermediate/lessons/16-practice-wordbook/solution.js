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
}

const book = new WordBook();
book.add("apple", "りんご");
book.add("dog", "いぬ");
console.log(book.meaning("apple"));
console.log(book.size());
