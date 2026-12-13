function greet(name, greeting = "こんにちは") {
  return `${greeting}、${name}さん`;
}

console.log(greet("さくら"));
console.log(greet("たろう", "おはよう"));
