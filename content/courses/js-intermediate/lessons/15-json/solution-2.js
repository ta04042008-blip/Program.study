function loadSettings(defaults, text) {
  try {
    const saved = JSON.parse(text);
    if (typeof saved !== "object" || saved === null || Array.isArray(saved)) {
      return { ...defaults };
    }
    return { ...defaults, ...saved };
  } catch (e) {
    return { ...defaults };
  }
}

const defaults = { theme: "light", fontSize: 16 };
console.log(loadSettings(defaults, '{"theme":"dark"}'));
