function deepFreeze(obj) {
  Object.freeze(obj);
  // 中のオブジェクトや配列も、再帰でこおらせましょう
  return obj;
}

const settings = deepFreeze({ theme: "dark", sizes: [12, 14], sound: { volume: 5 } });
settings.sound.volume = 10;
console.log(settings.sound.volume);
