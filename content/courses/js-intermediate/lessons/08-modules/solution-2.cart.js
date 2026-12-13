import prices from "./prices.js";

export default function total(items) {
  let sum = 0;
  for (const item of items) {
    sum += prices[item];
  }
  return sum;
}
