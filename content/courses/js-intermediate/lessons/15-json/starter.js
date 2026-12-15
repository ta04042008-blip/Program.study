function saveTasks(tasks) {
  return "";
}

function loadTasks(text) {
  // null・空・壊れた JSON・配列でないときは [] を返しましょう
  return [];
}

const saved = saveTasks([{ title: "買い物", done: false }]);
console.log(saved);
console.log(loadTasks(saved));
