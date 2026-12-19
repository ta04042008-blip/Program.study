function evalRPN(tokens) {
  const stack = [];
  // 数ならスタックに積み、演算子なら 2 つ取り出して計算した結果を積みましょう
  return stack[stack.length - 1];
}

console.log(evalRPN(["3", "4", "+", "2", "*"]));
