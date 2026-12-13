async function syncTasks(tasks, save) {
  let saved = 0;
  const failed = [];
  for (const task of tasks.filter((t) => !t.done)) {
    try {
      await save(task);
      saved++;
    } catch (e) {
      failed.push(task.id);
    }
  }
  return { saved, failed };
}

async function fakeSave(task) {
  await new Promise((resolve) => setTimeout(resolve, 20));
  if (task.title === "") {
    throw new Error("保存できません");
  }
}

syncTasks([
  { id: 1, title: "牛乳を買う", done: false },
  { id: 2, title: "", done: false },
  { id: 3, title: "本を返す", done: true }
], fakeSave).then((result) => console.log(result));
