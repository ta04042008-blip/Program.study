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

function loadWordBook(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch (e) {
    throw new WordBookError("保存データが壊れています");
  }
  if (!Array.isArray(data)) {
    throw new WordBookError("保存データが壊れています");
  }
  const book = new WordBook();
  for (const item of data) {
    book.add(item.word, item.meaning);
  }
  return book;
}

const book = new WordBook();
book.add("apple", "りんご");
const text = book.save();
console.log(text);
console.log(loadWordBook(text).meaning("apple"));
