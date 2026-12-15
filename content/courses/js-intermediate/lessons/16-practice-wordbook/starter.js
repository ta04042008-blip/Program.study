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
    // 単語と意味を確かめてから登録しましょう
  }
  meaning(word) {
    // ない単語は null を返しましょう
  }
  size() {
    // 登録した単語の数を返しましょう
  }
}

const book = new WordBook();
book.add("apple", "りんご");
book.add("dog", "いぬ");
console.log(book.meaning("apple"));
console.log(book.size());
