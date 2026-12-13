function updateUser(user, changes) {
  return { ...user, ...changes, id: user.id };
}

const user = { id: 1, name: "Aki", age: 20 };
console.log(updateUser(user, { age: 21 }));
console.log(user);
