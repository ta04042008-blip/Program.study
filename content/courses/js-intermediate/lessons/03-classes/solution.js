class Rectangle {
  constructor(width, height) {
    this.width = width;
    this.height = height;
  }

  area() {
    return this.width * this.height;
  }

  perimeter() {
    return (this.width + this.height) * 2;
  }

  isSquare() {
    return this.width === this.height;
  }
}

const r = new Rectangle(3, 4);
console.log(r.width, r.height);
console.log(r.area(), r.perimeter(), r.isSquare());
