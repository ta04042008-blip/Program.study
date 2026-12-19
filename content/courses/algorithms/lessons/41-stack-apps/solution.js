function evalRPN(tokens) {
  const stack = [];
  for (const token of tokens) {
    if (token === "+" || token === "-" || token === "*" || token === "/") {
      const b = stack.pop();
      const a = stack.pop();
      if (token === "+") {
        stack.push(a + b);
      } else if (token === "-") {
        stack.push(a - b);
      } else if (token === "*") {
        stack.push(a * b);
      } else {
        stack.push(a / b);
      }
    } else {
      stack.push(Number(token));
    }
  }
  return stack[stack.length - 1];
}

console.log(evalRPN(["3", "4", "+", "2", "*"]));
