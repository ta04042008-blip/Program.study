function isAnagram(a, b) {
  const counts = {};
  if (a.length !== b.length) {
    return false;
  }
  for (const c of a) {
    if (counts[c] === undefined) {
      counts[c] = 0;
    }
    counts[c]++;
  }
  for (const c of b) {
    if (counts[c] === undefined || counts[c] === 0) {
      return false;
    }
    counts[c]--;
  }
  return true;
}

console.log(isAnagram("listen", "silent"));
