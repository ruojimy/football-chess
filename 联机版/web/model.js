(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make();
  else root.footballModel = make();
})(this, () => {
  const initial = {generation:0, weights:[3200,170,100,9000]};
  const ranges = [[1200,7000],[60,420],[40,240],[3500,18000]];
  const valid = w => Array.isArray(w) && w.length === ranges.length &&
    w.every((v,i) => Number.isInteger(v) && v >= ranges[i][0] && v <= ranges[i][1]);
  const games = 16;
  function passes(white, black) {
    return [white, black].every(v => Number.isInteger(v) && v >= games / 2 && v <= games) && white+black >= Math.ceil(games*2*0.625);
  }
  return {initial,ranges,valid,games,passes};
});
