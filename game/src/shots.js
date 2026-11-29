// One frozen frame per shot name, for screenshots.
// ?shot=fight|block|ko|title stages the game into a chosen moment.

import { spawnSparks } from './sparks.js';

export function applyShot(game, name) {
  game.frame = 30;
  // A frozen frame starts clean: no leftover shake or hit-stop.
  game.hitStop = 0;
  game.shake = 0;
  game.sparks = [];
  if (name === 'fight') {
    game.screen = 'fight';
    game.round = 1;
    game.timerFrames = 47 * 60;
    game.p1.resetRound(560, 1);
    game.p2.resetRound(650, -1);
    game.p1.hp = 65;
    game.p1.meter = 40;
    game.p2.hp = 80;
    game.p2.meter = 25;
    game.p1.startAttack('light');
    game.p1.moveTime = 4;
    game.p2.setState('hit');
    game.p2.stateTime = 8;
    game.hitStop = 3;
    game.shake = 3;
    spawnSparks(game.sparks, 636, 590, 'hit', 7, game.frame);
    game.shownHp1 = 65;
    game.shownHp2 = 80;
  } else if (name === 'block') {
    game.screen = 'fight';
    game.round = 2;
    game.timerFrames = 32 * 60;
    game.p1.rounds = 1;
    game.p1.resetRound(540, 1);
    game.p2.resetRound(640, -1);
    game.p1.hp = 90;
    game.p1.meter = 60;
    game.p2.hp = 70;
    game.p2.meter = 10;
    game.p1.startAttack('heavy');
    game.p1.moveTime = 9;
    game.p2.setState('block');
    game.hitStop = 2;
    spawnSparks(game.sparks, 628, 590, 'block', 5, game.frame);
    game.shownHp1 = 90;
    game.shownHp2 = 70;
  } else if (name === 'ko') {
    game.screen = 'roundEnd';
    game.round = 3;
    game.timerFrames = 0;
    game.p1.rounds = 1;
    game.p2.rounds = 1;
    game.p1.resetRound(520, 1);
    game.p2.resetRound(700, -1);
    game.p1.hp = 45;
    game.p2.hp = 0;
    game.p1.setState('win');
    game.p2.setState('ko');
    game.banner = { text: 'K.O.!', sub: 'EMBER takes the round', color: '#ffe27a' };
    game.shownHp1 = 45;
    game.shownHp2 = 0;
  } else {
    game.screen = 'title';
  }
}
