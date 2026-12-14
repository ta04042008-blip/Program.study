class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = "ValidationError";
  }
}

function runTask(task, log) {
  try {
    return task();
  } catch (e) {
    if (e instanceof ValidationError) {
      return "入力を確認してください：" + e.message;
    }
    throw e;
  } finally {
    log.push("終了");
  }
}

const log = [];
console.log(runTask(() => {
  throw new ValidationError("名前が空です");
}, log));
console.log(log);
