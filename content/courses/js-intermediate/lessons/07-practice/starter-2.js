function createTask({ title, priority = "normal" }, id) {
  const trimmed = title.trim();
  if (trimmed === "") {
    throw new Error("タイトルが空です");
  }
  return { id, title: trimmed, priority, done: false };
}

const ORDER = { high: 0, normal: 1, low: 2 };

class TaskList {
  constructor() {
    // tasks と nextId を用意しましょう
  }

  // add(input)、complete(id)、remaining() を作りましょう
}

const list = new TaskList();
list.add({ title: "牛乳を買う", priority: "high" });
list.add({ title: "本を返す" });
console.log(list.remaining().map((t) => t.title));
