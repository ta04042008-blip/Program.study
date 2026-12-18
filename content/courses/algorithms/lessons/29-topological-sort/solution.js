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

console.log(countIncoming(["切る", "炒める", "煮こむ"], [["切る", "炒める"], ["炒める", "煮こむ"]]));
