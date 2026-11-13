export interface Point {
  x: number;
  y: number;
}

export interface Tower extends Point {
  cooldown: number;
}

export interface Enemy extends Point {
  segment: number;
  progress: number;
  hp: number;
  maxHp: number;
  speed: number;
  dead?: boolean;
}

export interface Projectile extends Point {
  target: Enemy;
  damage: number;
  speed: number;
  hit?: boolean;
}
