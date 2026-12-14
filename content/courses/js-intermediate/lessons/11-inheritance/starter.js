class Shape {
  constructor(name) {
    this.name = name;
  }
  area() {
    return 0;
  }
  describe() {
    return this.name + "：面積 " + this.area();
  }
}

class Rectangle extends Shape {
  constructor(width, height) {
    super("長方形");
    // width と height を設定しましょう
  }
  // area() を上書きしましょう
}

// Triangle を作りましょう

console.log(new Rectangle(3, 4).describe());
