// One fighter: position, physics, states and hits. Pure logic, no DOM:
// the game passes a control snapshot in and reads hitboxes back out.
import {
  MOVE_DATA, FIGHTER_STATS, MAX_HP, MAX_METER, SPECIAL_COST, BLOCK_CHIP, moveTotal,
} from './moves.js';

const GRAVITY = 0.7;
export const GROUND_Y = 720;
const STAGE_LEFT = 70;
const STAGE_RIGHT = 1210;
const BUFFER_FRAMES = 8;

export class Fighter {
  constructor(id, x, facing) {
    this.id = id;
    this.stats = FIGHTER_STATS[id];
    this.x = x;
    this.y = GROUND_Y;
    this.vx = 0;
    this.vy = 0;
    this.facing = facing;
    // idle | walk | jump | attack | block | hit | blockstun | ko | win
    this.state = 'idle';
    this.stateTime = 0;
    this.hp = MAX_HP;
    this.meter = 0;
    this.rounds = 0;
    this.move = null;
    this.moveKind = null;
    this.moveTime = 0;
    this.attackId = 0;
    this.hasHit = false;
    this.buffered = null;
    this.bufferedAt = -1000;
    this.frame = 0;
  }

  get height() {
    return this.stats.height;
  }

  get width() {
    return this.stats.width;
  }

  get onGround() {
    return this.y >= GROUND_Y;
  }

  get busy() {
    return this.state === 'attack' || this.state === 'hit'
      || this.state === 'blockstun' || this.state === 'ko';
  }

  setState(state) {
    this.state = state;
  }

  facingTo(otherX) {
    if (otherX === this.x) return this.facing;
    return otherX > this.x ? 1 : -1;
  }

  startAttack(kind) {
    if (!this.onGround) return false;
    const move = MOVE_DATA[this.id][kind];
    if (kind === 'special' && this.meter < SPECIAL_COST) return false;
    if (kind === 'special') this.meter -= SPECIAL_COST;
    this.move = move;
    this.moveKind = kind;
    this.moveTime = 0;
    this.attackId += 1;
    this.hasHit = false;
    this.vx = 0;
    this.setState('attack');
    return true;
  }

  // The attack's hitbox while its active frames run, else null.
  attackBox() {
    if (this.state !== 'attack' || !this.move) return null;
    if (this.moveTime < this.move.startup) return null;
    if (this.moveTime >= this.move.startup + this.move.active) return null;
    const front = this.x + this.facing * (this.stats.width / 2);
    const left = this.facing === 1 ? front : front - this.move.reach;
    return { x: left, y: this.y - this.stats.height + 30, w: this.move.reach, h: 80 };
  }

  bodyBox() {
    if (this.state === 'ko') {
      return { x: this.x - this.stats.height / 2, y: this.y - 42, w: this.stats.height, h: 42 };
    }
    return {
      x: this.x - this.stats.width / 2,
      y: this.y - this.stats.height,
      w: this.stats.width,
      h: this.stats.height,
    };
  }

  // Apply a landed move. dir pushes away from the attacker (+1 or -1).
  // Returns what happened so the game can spark, freeze and sound it.
  takeHit(move, dir) {
    if (this.state === 'ko') return null;
    if (this.state === 'block') {
      this.hp = Math.max(0, this.hp - BLOCK_CHIP);
      this.setState('blockstun');
      this.stateTime = move.blockstun;
      this.vx = dir * move.knockback * 0.4;
      return { kind: 'block', damage: BLOCK_CHIP, move };
    }
    this.hp = Math.max(0, this.hp - move.damage);
    this.vx = dir * move.knockback;
    if (move.launch) this.vy = move.launch;
    if (this.hp <= 0) {
      this.setState('ko');
      this.move = null;
      this.moveKind = null;
      return { kind: 'ko', damage: move.damage, move };
    }
    this.setState('hit');
    this.stateTime = move.hitstun;
    this.move = null;
    this.moveKind = null;
    return { kind: 'hit', damage: move.damage, move };
  }

  update(controls) {
    this.frame += 1;
    if (this.state === 'ko' || this.state === 'win') {
      this.applyPhysics();
      return;
    }
    if (this.state === 'hit' || this.state === 'blockstun') {
      this.stateTime -= 1;
      this.applyPhysics();
      if (this.stateTime <= 0) this.setState('idle');
      return;
    }
    if (this.state === 'attack') {
      this.moveTime += 1;
      if (this.moveTime >= moveTotal(this.move)) {
        this.move = null;
        this.moveKind = null;
        this.setState('idle');
      }
      this.applyPhysics();
      return;
    }
    // Free: remember a fresh attack press, then act on it or a buffered one.
    const pressed = controls.light ? 'light'
      : controls.heavy ? 'heavy'
      : controls.special ? 'special' : null;
    if (pressed) {
      this.buffered = pressed;
      this.bufferedAt = this.frame;
    }
    const buffered = this.buffered && this.frame - this.bufferedAt <= BUFFER_FRAMES
      ? this.buffered : null;
    if (buffered && this.onGround) {
      if (this.startAttack(buffered)) {
        this.buffered = null;
        this.applyPhysics();
        return;
      }
      if (buffered === 'special') this.buffered = null;
    }
    if (controls.block && this.onGround) {
      this.setState('block');
      this.vx = 0;
    } else if (controls.jump && this.onGround) {
      this.vy = this.stats.jump;
      this.setState('jump');
    } else if (!this.onGround) {
      this.setState('jump');
      if (controls.axis !== 0) this.vx = controls.axis * this.stats.walk * 0.7;
    } else if (controls.axis !== 0) {
      this.setState('walk');
      this.vx = controls.axis * this.stats.walk;
    } else {
      this.setState('idle');
      this.vx = 0;
    }
    this.applyPhysics();
  }

  applyPhysics() {
    this.x += this.vx;
    this.y += this.vy;
    if (this.y < GROUND_Y) {
      this.vy += GRAVITY;
    } else {
      this.y = GROUND_Y;
      this.vy = 0;
      if (this.state === 'jump') this.setState('idle');
    }
    if (this.x < STAGE_LEFT) this.x = STAGE_LEFT;
    if (this.x > STAGE_RIGHT) this.x = STAGE_RIGHT;
    if (this.onGround && this.state !== 'walk') this.vx *= 0.6;
    if (Math.abs(this.vx) < 0.1) this.vx = 0;
  }

  resetRound(x, facing) {
    this.x = x;
    this.y = GROUND_Y;
    this.vx = 0;
    this.vy = 0;
    this.facing = facing;
    this.hp = MAX_HP;
    this.meter = 0;
    this.move = null;
    this.moveKind = null;
    this.buffered = null;
    this.hasHit = false;
    this.setState('idle');
  }

  resetMatch() {
    this.rounds = 0;
  }
}
