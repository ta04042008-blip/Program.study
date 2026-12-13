function readSettings(settings) {
  return {
    volume: settings?.volume ?? 50,
    theme: settings?.display?.theme ?? "light"
  };
}

console.log(readSettings({ volume: 0, display: { theme: "dark" } }));
console.log(readSettings({}));
