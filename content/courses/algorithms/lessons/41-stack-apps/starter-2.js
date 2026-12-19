function navigate(start, actions) {
  let current = start;
  const backStack = [];
  let forwardStack = [];
  // actions を順に見て、"visit"・"back"・"forward" ごとに current と 2 つのスタックを変えましょう
  return current;
}

console.log(navigate("home", [["visit", "a"], ["visit", "b"], ["back"]]));
