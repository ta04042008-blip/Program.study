function hasOverlap(meetings) {
  for (let i = 1; i < meetings.length; i++) {
    if (meetings[i][0] < meetings[i - 1][1]) {
      return true;
    }
  }
  return false;
}

console.log(hasOverlap([[9, 10], [10, 12], [11, 13]]));
