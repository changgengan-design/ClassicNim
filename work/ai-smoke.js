var piles0 = [3, 5, 7];
function nimsum(p) { return p[0] ^ p[1] ^ p[2]; }
WScript.Echo("init nimsum 3^5^7 = " + nimsum(piles0) + " (expect 1, !=0 means first player can force win)");

function computeMove(p) {
  var n = p[0] ^ p[1] ^ p[2];
  if (n !== 0) {
    for (var i = 0; i < p.length; i++) {
      if (p[i] === 0) continue;
      var t = p[i] ^ n;
      if (t < p[i]) return { pile: i, count: p[i] - t };
    }
  }
  var m = -1, mv = 0;
  for (var j = 0; j < p.length; j++) if (p[j] > mv) { mv = p[j]; m = j; }
  return { pile: m, count: 1 };
}

function playBoth(p, firstIsSystem) {
  /* both sides play optimal */
  var turn = firstIsSystem ? "system" : "player";
  var total = 0;
  while (p[0] + p[1] + p[2] > 0 && total++ < 200) {
    var mv = computeMove(p);
    p[mv.pile] -= mv.count;
    if (p[0] + p[1] + p[2] === 0) return { winner: turn, moves: total };
    turn = (turn === "system") ? "player" : "system";
  }
  return { winner: "?", moves: total };
}

{
  var p = [3, 5, 7];
  var r = playBoth(p, true);
  WScript.Echo("system-first (both optimal): winner=" + r.winner + " moves=" + r.moves + " (expect system)");
}
{
  var p = [3, 5, 7];
  var r = playBoth(p, false);
  WScript.Echo("player-first (both optimal): winner=" + r.winner + " moves=" + r.moves + " (expect player)");
}

/* Bad player test: player always takes 1 from largest pile, system optimal. */
function playBad(p) {
  var turn = "player";
  var total = 0;
  while (p[0] + p[1] + p[2] > 0 && total++ < 200) {
    var m = -1, mv = 0;
    for (var i = 0; i < p.length; i++) if (p[i] > mv) { mv = p[i]; m = i; }
    p[m] -= 1;
    if (p[0] + p[1] + p[2] === 0) return { winner: turn, moves: total };
    turn = "system";
    var opt = computeMove(p);
    p[opt.pile] -= opt.count;
    if (p[0] + p[1] + p[2] === 0) return { winner: turn, moves: total };
    turn = "player";
  }
  return { winner: "?", moves: total };
}
{
  var p = [3, 5, 7];
  var r = playBad(p);
  WScript.Echo("player-naive (only take 1 from biggest): winner=" + r.winner + " moves=" + r.moves);
}

/* Edge cases: empty pile handling. */
function computeMoveWithEmptyAllowed(p) {
  /* verify algorithm doesn't choke on empties */
  var n = p[0] ^ p[1] ^ p[2];
  if (n !== 0) {
    for (var i = 0; i < p.length; i++) {
      if (p[i] === 0) continue;
      var t = p[i] ^ n;
      if (t < p[i]) return { pile: i, count: p[i] - t };
    }
  }
  /* fallback: take 1 from biggest non-empty */
  var m = -1, mv = 0;
  for (var j = 0; j < p.length; j++) if (p[j] > mv) { mv = p[j]; m = j; }
  return { pile: m, count: 1 };
}
{
  var p = [0, 4, 4];
  WScript.Echo("[0,4,4] nimsum=" + nimsum(p) + " (expect 0, losing)");
  var r = computeMoveWithEmptyAllowed(p);
  WScript.Echo("fallback move: pile=" + r.pile + " count=" + r.count);
}
{
  var p = [0, 5, 5];
  WScript.Echo("[0,5,5] nimsum=" + nimsum(p) + " (expect 0, losing)");
  var r = computeMoveWithEmptyAllowed(p);
  WScript.Echo("fallback move: pile=" + r.pile + " count=" + r.count);
}
