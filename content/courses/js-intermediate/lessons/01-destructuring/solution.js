function formatUser(user) {
  const { name, age, role = "guest" } = user;
  return `名前: ${name} / 年齢: ${age} / 役割: ${role}`;
}

console.log(formatUser({ name: "Aki", age: 20, role: "admin" }));
console.log(formatUser({ name: "Ken", age: 31 }));
