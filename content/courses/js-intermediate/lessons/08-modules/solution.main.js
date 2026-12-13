import { sum, average } from "./math.js";

const scores = [80, 65, 90];
const total = sum(scores);
const avg = average(scores);
console.log("合計：" + total + " 点、平均：" + avg + " 点");
