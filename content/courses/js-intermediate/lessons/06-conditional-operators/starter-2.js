function readSettings(settings) {
  // ?. と ?? を使って、足りない項目を初期値で補いましょう
}

console.log(readSettings({ volume: 0, display: { theme: "dark" } }));
console.log(readSettings({}));
