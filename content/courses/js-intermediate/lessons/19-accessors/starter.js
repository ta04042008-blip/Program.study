class Temperature {
  constructor(celsius) {
    this.celsius = celsius;
  }
  // ゲッター・セッター fahrenheit と、static fromFahrenheit を作りましょう
}

const t = new Temperature(100);
console.log(t.fahrenheit);
