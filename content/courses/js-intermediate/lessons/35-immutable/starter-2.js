function deepFreeze(obj) {
  Object.freeze(obj);
  for (const key of Object.keys(obj)) {
    const value = obj[key];
    if (typeof value === "object" && value !== null && !Object.isFrozen(value)) {
      deepFreeze(value);
    }
  }
  return obj;
}

function withScore(state, name, score) {
  // state を変えずに、players[name] だけ score にした新しい state を返しましょう
  state.players[name] = score;
  return state;
}

const state = deepFreeze({ round: 1, players: { あおい: 10, けん: 7 } });
const next = withScore(state, "けん", 12);
console.log(state.players.けん, next.players.けん);
