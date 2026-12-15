function loadSettings(defaults, text) {
  // JSON.parse を try...catch で囲み、読めたオブジェクトで defaults を上書きしましょう
  return defaults;
}

const defaults = { theme: "light", fontSize: 16 };
console.log(loadSettings(defaults, '{"theme":"dark"}'));
