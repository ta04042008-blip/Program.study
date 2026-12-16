class Rating {
  constructor(stars) {
    this.stars = stars;
  }
  get stars() {
    return this._stars;
  }
  set stars(value) {
    // 1〜5 の整数か確かめて、this._stars に入れましょう
  }
  // static average を作りましょう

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
}

const r = new Rating(3);
console.log(r.label);
