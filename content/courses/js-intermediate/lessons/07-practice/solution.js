function createTask({ title, priority = "normal" }, id) {
  const trimmed = title.trim();
  if (trimmed === "") {
    throw new Error("タイトルが空です");
  }
  return { id, title: trimmed, priority, done: false };
}

console.log(createTask({ title: "  牛乳を買う " }, 1));
