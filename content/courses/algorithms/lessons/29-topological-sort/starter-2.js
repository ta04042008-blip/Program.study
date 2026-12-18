function countIncoming(tasks, rules) {
  const count = {};
  for (const task of tasks) {
    count[task] = 0;
  }
  for (const rule of rules) {
    count[rule[1]]++;
  }
  return count;
}

function taskOrder(tasks, rules) {
  const count = countIncoming(tasks, rules);
  const next = {};
  for (const task of tasks) {
    next[task] = [];
  }
  for (const rule of rules) {
    next[rule[0]].push(rule[1]);
  }
  const queue = [];
  const order = [];
  for (const task of tasks) {
    if (count[task] === 0) {
      queue.push(task);
    }
  }
  // キューから取り出しながら順番を作り、輪があれば null を返しましょう
  return order;
}

const tasks = ["盛りつける", "煮こむ", "炒める", "切る"];
const rules = [["切る", "炒める"], ["炒める", "煮こむ"], ["煮こむ", "盛りつける"]];
console.log(taskOrder(tasks, rules));
