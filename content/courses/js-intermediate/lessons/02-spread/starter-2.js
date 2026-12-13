function updateUser(user, changes) {
  // スプレッド構文で、コピーしてから一部を変えましょう
}

const user = { id: 1, name: "Aki", age: 20 };
console.log(updateUser(user, { age: 21 }));
console.log(user);
