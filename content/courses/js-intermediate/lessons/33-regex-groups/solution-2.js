function toJapaneseDates(text) {
  return text.replace(/(?<year>\d{4})-(?<month>\d{2})-(?<day>\d{2})/g, (...args) => {
    const groups = args[args.length - 1];
    return Number(groups.month) + "月" + Number(groups.day) + "日";
  });
}

console.log(toJapaneseDates("集合は 2026-12-19、予備日は 2027-01-05 です"));
