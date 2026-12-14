function seatGuests(commands) {
  const queue = [];
  const seated = [];
  for (const command of commands) {
    const parts = command.split(" ");
    if (parts[0] === "来店") {
      queue.push(parts[1]);
    } else if (parts[0] === "案内" && queue.length > 0) {
      seated.push(queue.shift());
    }
  }
  return seated;
}

console.log(seatGuests(["来店 たろう", "来店 はなこ", "案内", "来店 じろう", "案内"]));
