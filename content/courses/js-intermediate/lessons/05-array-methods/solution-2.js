function rank(players) {
  return [...players].sort((a, b) => {
    if (a.score !== b.score) {
      return b.score - a.score;
    }
    if (a.name < b.name) {
      return -1;
    }
    return 1;
  });
}

console.log(rank([
  { name: "Ken", score: 80 },
  { name: "Aki", score: 95 },
  { name: "Mio", score: 80 }
]));
