class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = "ValidationError";
  }
}

function runTask(task, log) {
  // try / catch / finally で書きましょう
  return task();
}

const log = [];
console.log(runTask(() => {
  throw new ValidationError("名前が空です");
}, log));
console.log(log);
