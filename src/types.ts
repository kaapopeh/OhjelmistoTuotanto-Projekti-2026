export interface Point {
  x: number;
  y: number;
}

export interface Tower extends Point {
  cooldown: number;
}

export type EnemyKind = 'runner' | 'agent' | 'armored';

export interface Enemy extends Point {
  kind: EnemyKind;
  segment: number;
  progress: number;
  pathProgress: number;
  hp: number;
  maxHp: number;
  speed: number;
  reward: number;
  dead?: boolean;
}

export interface Projectile extends Point {
  target: Enemy;
  damage: number;
  speed: number;
  hit?: boolean;
}
