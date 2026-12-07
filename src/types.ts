export interface Point {
  x: number;
  y: number;
}

export type TowerKind = 'basic' | 'long' | 'short' | 'trap';

export interface Tower extends Point {
  kind: TowerKind;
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
  color: string;
  hit?: boolean;
}
