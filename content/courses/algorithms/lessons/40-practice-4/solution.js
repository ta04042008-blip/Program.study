function chooseTalks(talks) {
  const chosen = [];
  let lastEnd = -1;
  for (const talk of talks) {
    if (talk[1] >= lastEnd) {
      chosen.push(talk[0]);
      lastEnd = talk[2];
    }
  }
  return chosen;
}

console.log(chooseTalks([["開会", 9, 10], ["A", 9, 11], ["B", 10, 11], ["C", 10, 12], ["D", 11, 13], ["閉会", 13, 14]]));
