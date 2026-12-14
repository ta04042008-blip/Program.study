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
    this.width = width;
    this.height = height;
  }
  area() {
    return this.width * this.height;
  }
}

class Triangle extends Shape {
  constructor(base, height) {
    super("三角形");
    this.base = base;
    this.height = height;
  }
  area() {
    return this.base * this.height / 2;
  }
}

console.log(new Rectangle(3, 4).describe());
