function maxMeetings(meetings) {
  let count = 0;
  let lastEnd = -1;
  for (const meeting of meetings) {
    if (meeting[0] >= lastEnd) {
      count++;
      lastEnd = meeting[1];
    }
  }
  return count;
}

console.log(maxMeetings([[9, 10], [9, 11], [10, 12], [11, 13], [12, 14], [13, 15]]));
