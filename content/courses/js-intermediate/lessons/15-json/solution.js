function saveTasks(tasks) {
  return JSON.stringify(tasks);
}

function loadTasks(text) {
  if (text === null || text === "") {
    return [];
  }
  try {
    const data = JSON.parse(text);
    if (!Array.isArray(data)) {
      return [];
    }
    return data;
  } catch (e) {
    return [];
  }
}

const saved = saveTasks([{ title: "買い物", done: false }]);
console.log(saved);
console.log(loadTasks(saved));
