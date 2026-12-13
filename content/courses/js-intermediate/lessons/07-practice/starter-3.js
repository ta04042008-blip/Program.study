async function syncTasks(tasks, save) {
  // 完了していないタスクを 1 件ずつ await save(task) で保存しましょう
  // 失敗しても続け、最後に { saved, failed } を返します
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
