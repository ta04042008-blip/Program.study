class Rating {
  constructor(stars) {
    this.stars = stars;
  }
  get stars() {
    return this._stars;
  }
  set stars(value) {
    if (!Number.isInteger(value) || value < 1 || value > 5) {
      throw new Error("星は 1〜5 の整数にしてください");
    }
    this._stars = value;
  }
  get label() {
    let text = "";
    for (let i = 1; i <= 5; i++) {
      if (i <= this._stars) {
        text += "★";
      } else {
        text += "☆";
      }
    }
    return text;
  }
  static average(ratings) {
    if (ratings.length === 0) {
      return 0;
    }
    let sum = 0;
    for (const r of ratings) {
      sum += r.stars;
    }
    return sum / ratings.length;
  }
}

const r = new Rating(3);
console.log(r.label);
