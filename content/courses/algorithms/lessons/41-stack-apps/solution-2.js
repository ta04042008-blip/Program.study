function navigate(start, actions) {
  let current = start;
  const backStack = [];
  let forwardStack = [];
  for (const action of actions) {
    if (action[0] === "visit") {
      backStack.push(current);
      current = action[1];
      forwardStack = [];
    } else if (action[0] === "back") {
      if (backStack.length > 0) {
        forwardStack.push(current);
        current = backStack.pop();
      }
    } else if (action[0] === "forward") {
      if (forwardStack.length > 0) {
        backStack.push(current);
        current = forwardStack.pop();
      }
    }
  }
  return current;
}

console.log(navigate("home", [["visit", "a"], ["visit", "b"], ["back"]]));
