import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

// Simulate inputs against the actual combat loop without loading audio or a canvas.
const src = name => readFileSync(new URL('../src/' + name + '.js', import.meta.url), 'utf8');
const run = runInNewContext([src('pixel'), src('combat'), `(function campaign(control) {
  startRun();
  const bosses = new Set();
  const stages = new Set();
  for (let frame = 0; frame < 45000; frame++) {
    if (state === 'boss') bosses.add(game.boss.type);
    if (state === 'clear') stages.add(game.stage);
    if (state === 'win' || state === 'over') break;
    if (state === 'play') {
      const keys = control(game, player);
      for (const k of keys) if (!inputs.has(k)) pressed.add(k);
      inputs.clear();
      for (const k of keys) inputs.add(k);
    }
    stepGame();
    if (!Number.isFinite(player.x + player.h + game.cam + game.time)) throw Error('Invalid movement');
  }
  return { state, bosses, stages, score: game.score };
})`].join('\n'), {
  document: {
    getElementById: () => ({ getContext: () => ({}) }),
    body: { classList: { toggle() {} } }
  },
  matchMedia: () => ({ matches: false }),
  localStorage: { getItem() {}, setItem() {} },
  sfx() {}, updateMusic() {}
});

function fight(game, player) {
  const distance = e => Math.abs(e.x - player.x);
  const enemies = game.enemies.filter(e => !e.corpse).sort((a, b) => distance(a) - distance(b));
  const foe = enemies[0];
  const gap = foe ? distance(foe) : Infinity;
  const keys = [foe && foe.x < player.x ? 'left' : 'right'];
  if (player.chi === 100 && ((foe?.boss && gap < 85) || enemies.filter(e => distance(e) < 95).length > 1)) {
    keys.push('burst');
  }
  if (gap < 65 && (['slide', 'duck'].includes(foe.pose) || (foe.attack === 'slide' && foe.mode === 'wind'))) {
    keys.push('down', 'kick');
  } else if (gap < 41) {
    keys.push(foe.type === 'red' ? 'punch' : 'kick');
  }
  if (game.shots.some(s => distance(s) < 38 && s.h < 20)) keys.push('up');
  if (gap > 42 && game.shots.some(s => distance(s) < 38 && s.h >= 25)) return ['down'];
  return keys;
}

const result = run(fight);
assert.equal(result.state, 'win');
assert.deepEqual([...result.stages], [0, 1, 2, 3, 4]);
assert.equal(result.bosses.size, 5);
assert.ok(result.score > 0);
assert.equal(run(() => []).state, 'over');
console.log('Five stages, five bosses, victory and game over passed.');
