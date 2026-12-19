function parseDates(text) {
  const result = [];
  for (const m of text.matchAll(/(?<year>\d{4})-(?<month>\d{2})-(?<day>\d{2})/g)) {
    result.push({
      year: Number(m.groups.year),
      month: Number(m.groups.month),
      day: Number(m.groups.day)
    });
  }
  return result;
}

console.log(parseDates("集合は 2026-12-19、予備日は 2027-01-05 です"));
