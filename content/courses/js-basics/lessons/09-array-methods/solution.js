function passedNames(students) {
  return students.filter((s) => s.score >= 60).map((s) => s.name);
}

function averageScore(students) {
  if (students.length === 0) {
    return 0;
  }
  const total = students.reduce((sum, s) => sum + s.score, 0);
  return total / students.length;
}

const students = [
  { name: "さくら", score: 80 },
  { name: "たろう", score: 45 },
  { name: "はなこ", score: 70 }
];
console.log(passedNames(students));
console.log(averageScore(students));
