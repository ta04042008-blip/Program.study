function grade(score) {
  if (score >= 80) {
    return "A";
  } else if (score >= 60) {
    return "B";
  } else {
    return "C";
  }
}

console.log(grade(85));
console.log(grade(70));
console.log(grade(40));
