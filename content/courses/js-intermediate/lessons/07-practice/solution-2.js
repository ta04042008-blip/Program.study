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
    this.tasks = [];
    this.nextId = 1;
  }

  add(input) {
    const task = createTask(input, this.nextId);
    this.tasks.push(task);
    this.nextId++;
    return task;
  }

  complete(id) {
    const task = this.tasks.find((t) => t.id === id);
    if (task === undefined) {
      throw new Error("タスクが見つかりません");
    }
    task.done = true;
  }

  remaining() {
    return this.tasks
      .filter((t) => !t.done)
      .sort((a, b) => {
        if (a.priority !== b.priority) {
          return ORDER[a.priority] - ORDER[b.priority];
        }
        return a.id - b.id;
      });
  }
}

const list = new TaskList();
list.add({ title: "牛乳を買う", priority: "high" });
list.add({ title: "本を返す" });
console.log(list.remaining().map((t) => t.title));
