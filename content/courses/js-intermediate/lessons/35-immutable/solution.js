function deepFreeze(obj) {
  Object.freeze(obj);
  for (const key of Object.keys(obj)) {
    const value = obj[key];
    if (typeof value === "object" && value !== null && !Object.isFrozen(value)) {
      deepFreeze(value);
    }
  }
  return obj;
}

const settings = deepFreeze({ theme: "dark", sizes: [12, 14], sound: { volume: 5 } });
settings.sound.volume = 10;
console.log(settings.sound.volume);
