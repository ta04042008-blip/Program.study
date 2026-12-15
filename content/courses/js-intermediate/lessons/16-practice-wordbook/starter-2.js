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
    // { word, meaning } の配列に作り直して、JSON の文字列を返しましょう
    return "";
  }
}

function loadWordBook(text) {
  // JSON を戻して、1 つずつ add で登録した新しい単語帳を返しましょう
  return new WordBook();
}

const book = new WordBook();
book.add("apple", "りんご");
const text = book.save();
console.log(text);
console.log(loadWordBook(text).meaning("apple"));
