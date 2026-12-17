class GradeBook {
  constructor() {
    this.records = [];
  }
  add(name, subject, score) {
    if (!Number.isInteger(score) || score < 0 || score > 100) {
      throw new Error("点数は 0〜100 の整数にしてください");
    }
    this.records.push({ name, subject, score });
  }
  average(subject) {
    const scores = this.records.filter((r) => r.subject === subject).map((r) => r.score);
    if (scores.length === 0) {
      return null;
    }
    return scores.reduce((sum, s) => sum + s, 0) / scores.length;
  }
  ranking() {
    const totals = new Map();
    for (const r of this.records) {
      totals.set(r.name, (totals.get(r.name) || 0) + r.score);
    }
    const list = [];
    for (const [name, total] of totals) {
      list.push({ name, total });
    }
    list.sort((a, b) => {
      if (a.total !== b.total) {
        return b.total - a.total;
      }
      return a.name < b.name ? -1 : 1;
    });
    return list;
  }
}

function formatRanking(book) {
  const list = book.ranking();
  const lines = [];
  if (list.length === 0) {
    return lines;
  }
  let sum = 0;
  list.forEach((item, i) => {
    sum += item.total;
    lines.push((i + 1) + ". " + item.name.padEnd(8) + String(item.total).padStart(5));
  });
  lines.push("AVERAGE".padEnd(11) + (sum / list.length).toFixed(1).padStart(5));
  return lines;
}

const book = new GradeBook();
book.add("Aoi", "math", 80);
book.add("Aoi", "english", 70);
book.add("Ren", "math", 95);
book.add("Ren", "english", 60);
book.add("Mio", "math", 72);
for (const line of formatRanking(book)) {
  console.log(line);
}
