class GradeBook {
  constructor() {
    this.records = [];
  }
  add(name, subject, score) {
    // score を確かめてから records に追加しましょう
  }
  average(subject) {
    // その科目の点数だけを取り出して平均しましょう
    return null;
  }
}

const book = new GradeBook();
book.add("Aoi", "math", 80);
book.add("Aoi", "english", 70);
book.add("Ren", "math", 95);
book.add("Ren", "english", 60);
book.add("Mio", "math", 72);
console.log(book.average("math"));
