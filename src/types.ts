export interface Point {
  x: number;
  y: number;
}

export type TowerKind = 'basic' | 'trap';
export type TowerSpecial = 'pierce' | 'poison';

export interface Tower extends Point {
  kind: TowerKind;
  cooldown: number;
  rangeLevel: number;
  damageLevel: number;
  rechargeLevel: number;
  special?: TowerSpecial;
}

export type EnemyKind = 'runner' | 'agent' | 'armored' | 'regenerator' | 'splitter' | 'fragment' | 'boss';

export interface Enemy extends Point {
  kind: EnemyKind;
  segment: number;
  progress: number;
  pathProgress: number;
  hp: number;
  maxHp: number;
  speed: number;
  reward: number;
  poisonRemaining?: number;
  dead?: boolean;
}

export interface Projectile extends Point {
  target: Enemy;
  damage: number;
  speed: number;
  special?: TowerSpecial;
  through?: { direction: Point; remaining: number };
  hit?: boolean;
}
