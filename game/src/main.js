// Ember Clash: game loop, screens, rounds, hits, sparks and screenshots.
// ?shot=fight|block|ko|title stages one frozen frame for screenshots.
import { Input, PLAYER_ONE_KEYS, PLAYER_TWO_KEYS } from './input.js';
import { Fighter } from './fighter.js';
import {
  ROUND_SECONDS, ROUNDS_TO_WIN, MAX_HP, MAX_METER, METER_GAIN_ON_BLOCK,
} from './moves.js';
import { SoundBank } from './audio.js';
import { drawFighter, drawSparks } from './render.js';
import { drawStage } from './stage.js';
import { drawHUD, drawBanner, drawTitle } from './hud.js';
import { boxesOverlap, faceEachOther, pushApart } from './duel.js';
import { spawnSparks, updateSparks } from './sparks.js';
import { applyShot } from './shots.js';

const WIDTH = 1280;
const HEIGHT = 860;
const INTRO_FRAMES = 110;
const FIGHT_BANNER_FRAME = 70;
const ROUND_END_FRAMES = 150;
const P1_HOME = 420;
const P2_HOME = 860;

class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.input = new Input(canvas);
    this.sound = new SoundBank();
    this.p1 = new Fighter('ember', P1_HOME, 1);
    this.p2 = new Fighter('slate', P2_HOME, -1);
    this.screen = 'title';
    this.round = 1;
    this.timerFrames = ROUND_SECONDS * 60;
    this.hitStop = 0;
    this.shake = 0;
    this.sparks = [];
    this.banner = null;
    this.introTime = 0;
    this.roundEndTime = 0;
    this.matchWinner = null;
    this.drawRound = false;
    this.shownHp1 = MAX_HP;
    this.shownHp2 = MAX_HP;
    this.frame = 0;
    this.acc = 0;
    this.last = 0;
    this.shot = new URLSearchParams(window.location.search).get('shot');
    this.loop = this.loop.bind(this);
  }

  start() {
    this.input.attach();
    window.addEventListener('error', (event) => {
      document.title = `ERROR: ${event.message}`;
    });
    if (this.shot) applyShot(this, this.shot);
    this.last = performance.now() / 1000;
    requestAnimationFrame(this.loop);
  }

  loop(ts) {
    requestAnimationFrame(this.loop);
    const now = ts / 1000;
    let dt = now - this.last;
    this.last = now;
    if (dt > 0.25) dt = 0.25;
    if (this.shot) {
      this.render();
      return;
    }
    this.acc += dt;
    let steps = 0;
    while (this.acc >= 1 / 60 && steps < 3) {
      this.step();
      this.acc -= 1 / 60;
      steps += 1;
    }
    if (steps === 3) this.acc = 0;
    this.render();
  }

  step() {
    this.frame += 1;
    if (this.screen === 'title') {
      if (this.input.menuPressed() || this.input.click()) this.startMatch();
    } else if (this.screen === 'intro') {
      this.introTime += 1;
      if (this.introTime === FIGHT_BANNER_FRAME) {
        this.banner = { text: 'FIGHT!', sub: '', color: '#ffe27a' };
        this.sound.bell();
      }
      if (this.introTime >= INTRO_FRAMES) {
        this.screen = 'fight';
        this.banner = null;
      }
    } else if (this.screen === 'fight') {
      this.updateFight();
    } else if (this.screen === 'roundEnd') {
      this.roundEndTime += 1;
      if (this.roundEndTime >= ROUND_END_FRAMES) {
        if (this.matchWinner) {
          this.screen = 'matchEnd';
          this.sound.stopMusic();
          this.banner = {
            text: `${this.matchWinner.stats.name} WINS!`,
            sub: 'Press Enter for a rematch',
            color: '#ffe27a',
          };
        } else {
          this.startRound(this.round);
        }
      }
    } else if (this.screen === 'matchEnd') {
      if (this.input.menuPressed() || this.input.click()) {
        this.screen = 'title';
        this.banner = null;
        this.p1.resetMatch();
        this.p2.resetMatch();
        this.p1.resetRound(P1_HOME, 1);
        this.p2.resetRound(P2_HOME, -1);
      }
    }
    this.sparks = updateSparks(this.sparks);
    this.easeShownHp();
    this.input.endFrame();
  }

  startMatch() {
    this.sound.ensure();
    this.sound.select();
    this.sound.startMusic();
    this.p1.resetMatch();
    this.p2.resetMatch();
    this.startRound(1);
  }

  startRound(n) {
    this.round = n;
    this.p1.resetRound(P1_HOME, 1);
    this.p2.resetRound(P2_HOME, -1);
    this.timerFrames = ROUND_SECONDS * 60;
    this.hitStop = 0;
    this.shake = 0;
    this.sparks = [];
    this.shownHp1 = MAX_HP;
    this.shownHp2 = MAX_HP;
    this.screen = 'intro';
    this.introTime = 0;
    this.matchWinner = null;
    this.drawRound = false;
    this.banner = {
      text: `ROUND ${n}`,
      sub: 'First to two rounds takes the match',
      color: '#ffffff',
    };
  }

  endRound(winner, reason) {
    this.screen = 'roundEnd';
    this.roundEndTime = 0;
    this.drawRound = winner === null;
    if (winner) {
      winner.rounds += 1;
      winner.setState('win');
      const loser = winner === this.p1 ? this.p2 : this.p1;
      if (loser.state !== 'ko') loser.setState('idle');
    }
    this.banner = {
      text: reason,
      sub: winner ? `${winner.stats.name} takes the round` : 'Round again',
      color: '#ffe27a',
    };
    this.matchWinner = winner && winner.rounds >= ROUNDS_TO_WIN ? winner : null;
  }

  onTimeout() {
    if (this.p1.hp === this.p2.hp) {
      this.endRound(null, 'DRAW');
      return;
    }
    const winner = this.p1.hp > this.p2.hp ? this.p1 : this.p2;
    this.endRound(winner, 'TIME!');
  }

  updateFight() {
    if (this.hitStop > 0) {
      this.hitStop -= 1;
      return;
    }
    const c1 = this.input.controls(PLAYER_ONE_KEYS);
    const c2 = this.input.controls(PLAYER_TWO_KEYS);
    faceEachOther(this.p1, this.p2);
    const before1 = this.p1.state;
    const before2 = this.p2.state;
    this.p1.update(c1);
    this.p2.update(c2);
    pushApart(this.p1, this.p2);
    if (this.p1.state === 'attack' && before1 !== 'attack') this.sound.swing();
    if (this.p2.state === 'attack' && before2 !== 'attack') this.sound.swing();
    if (this.p1.state === 'jump' && before1 !== 'jump') this.sound.jump();
    if (this.p2.state === 'jump' && before2 !== 'jump') this.sound.jump();
    this.resolveHits(this.p1, this.p2);
    this.resolveHits(this.p2, this.p1);
    this.timerFrames -= 1;
    // A KO on the last frame ends the round already: never overwrite it.
    if (this.timerFrames <= 0 && this.screen === 'fight') this.onTimeout();
  }

  resolveHits(attacker, defender) {
    const box = attacker.attackBox();
    if (!box || attacker.hasHit) return;
    if (!boxesOverlap(box, defender.bodyBox())) return;
    const dir = defender.x >= attacker.x ? 1 : -1;
    const blocked = defender.state === 'block' && defender.facing === -dir;
    if (!blocked && defender.state === 'block') defender.setState('idle');
    const event = defender.takeHit(attacker.move, dir);
    if (!event) return;
    attacker.hasHit = true;
    // A blocked hit still builds a little meter, a clean hit builds more.
    const gained = event.kind === 'block' ? METER_GAIN_ON_BLOCK : attacker.move.meterGain;
    attacker.meter = Math.min(MAX_METER, attacker.meter + gained);
    const contactX = defender.x - dir * (defender.width / 2);
    const contactY = defender.y - defender.height + 60;
    if (event.kind === 'block') {
      spawnSparks(this.sparks, contactX, contactY, 'block', attacker.attackId, this.frame);
      this.sound.blockHit();
    } else {
      spawnSparks(this.sparks, contactX, contactY, 'hit', attacker.attackId, this.frame);
      if (attacker.move.damage >= 11) this.sound.heavyHit();
      else this.sound.punch();
      this.shake = Math.max(this.shake, attacker.move.damage);
    }
    this.hitStop = attacker.move.hitstop;
    if (event.kind === 'ko') {
      this.sound.ko();
      this.endRound(attacker, 'K.O.!');
    }
  }

  easeShownHp() {
    this.shownHp1 += (this.p1.hp - this.shownHp1) * 0.12;
    this.shownHp2 += (this.p2.hp - this.shownHp2) * 0.12;
    if (Math.abs(this.p1.hp - this.shownHp1) < 0.5) this.shownHp1 = this.p1.hp;
    if (Math.abs(this.p2.hp - this.shownHp2) < 0.5) this.shownHp2 = this.p2.hp;
  }

  render() {
    const ctx = this.ctx;
    ctx.save();
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    if (this.shake > 0.3) {
      ctx.translate(
        Math.sin(this.frame * 1.7) * this.shake * 0.5,
        Math.cos(this.frame * 2.3) * this.shake * 0.4,
      );
      this.shake *= 0.85;
    }
    drawStage(ctx, this.frame);
    if (this.screen === 'title') {
      drawFighter(ctx, this.p1, this.frame);
      drawFighter(ctx, this.p2, this.frame);
      drawTitle(ctx, this.frame);
    } else {
      drawFighter(ctx, this.p1, this.frame);
      drawFighter(ctx, this.p2, this.frame);
      drawSparks(ctx, this.sparks);
      drawHUD(
        ctx, this.p1, this.p2,
        Math.max(0, Math.ceil(this.timerFrames / 60)),
        this.shownHp1, this.shownHp2,
      );
      if (this.banner) {
        drawBanner(ctx, this.banner.text, this.banner.sub, this.banner.color, 1);
      }
    }
    ctx.restore();
  }

}

const canvas = document.getElementById('game');
const game = new Game(canvas);
game.start();
