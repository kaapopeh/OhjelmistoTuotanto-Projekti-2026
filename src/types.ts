export interface Point {
  x: number;
  y: number;
}

export type TowerKind = 'basic' | 'long' | 'short';

export interface Tower extends Point {
  kind: TowerKind;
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
  color: string;
  hit?: boolean;
}
