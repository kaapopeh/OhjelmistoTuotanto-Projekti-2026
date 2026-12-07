import type { Enemy, EnemyKind, Point, Projectile, Tower, TowerKind, TowerSpecial } from './types';
import { startMusic, stopMusic } from './music';

const CELL_SIZE = 50;
const TOWER_TYPES = {
  basic: { name: 'Perustorni', cost: 50, range: 145, damage: 1, interval: 0.65, projectileSpeed: 260, color: '#9ce3b7', icon: '✦', role: 'Yleistorni' },
  long: { name: 'Kaukotorni', cost: 60, range: 240, damage: 0.75, interval: 1.05, projectileSpeed: 360, color: '#8ec5ff', icon: '◎', role: 'Hakeutuvat ammukset' },
  short: { name: 'Lähitorni', cost: 100, range: 85, damage: 3, interval: 1.05, projectileSpeed: 250, color: '#ffb067', icon: '✶', role: 'Suuri vahinko' },
  trap: { name: 'Ansa', cost: 75, range: 17, damage: 0, interval: 5, projectileSpeed: 0, color: '#ffd166', icon: '▣', role: 'Vain radalle' },
} satisfies Record<TowerKind, { name: string; cost: number; range: number; damage: number; interval: number; projectileSpeed: number; color: string; icon: string; role: string }>;
const RETARGET_RANGE = 120;
const FIRE_RATE_STEP = 0.15;
const RANGE_STEP = 25;
const RECHARGE_STEP = 1;
const POISON_DURATION = 3;
const PIERCE_DISTANCE = 70;
const HIT_RADIUS = 7;
const STAT_UPGRADES = {
  rangeLevel: { name: 'Kantama', effect: '+25', costs: [40, 65] },
  damageLevel: { name: 'Vahinko', effect: '+1', costs: [55, 85] },
  rechargeLevel: { name: 'Latausaika', effect: '−1 s', costs: [45, 70] },
  fireRateLevel: { name: 'Laukaisuväli', effect: '−15 % perusvälistä', costs: [45, 75] },
};
const SPECIAL_UPGRADES = {
  pierce: { name: 'Läpäisy', effect: 'osuu myös yhteen takana olevaan viholliseen', cost: 90 },
  poison: { name: 'Myrkky', effect: '1 vahinko/s, 3 s', cost: 75 },
};
const statKeys = ['rangeLevel', 'damageLevel', 'fireRateLevel', 'rechargeLevel'] as const;
const specialKeys = ['pierce', 'poison'] as const satisfies readonly TowerSpecial[];
type TowerStat = typeof statKeys[number];
const PLACEMENT_HELP = 'Valitse rakennettava puolustus tai paina kentällä olevaa tornia tai ansaa.';
const FIRST_WAVE_REWARD = 15;
const WAVE_REWARD_STEP = 2;
const MAX_WAVE_REWARD = 25;
const FLAWLESS_WAVE_BONUS = 10;
const REGENERATION_RATE = 0.6;
const BOSS_WAVE_INTERVAL = 5;
const BOSS_REINFORCEMENT_COUNT = 6;
const BOSS_TRAP_DAMAGE = 4;
const ENEMY_PROFILES = {
  runner: { name: 'Kiitäjä', speed: 78, health: 1, reward: 8, mark: '◆', color: '#ffd166', info: 'Liikkuu nopeasti ja kestää vähän osumia.' },
  agent: { name: 'Vakooja', speed: 48, health: 2, reward: 12, mark: '●', color: '#e47768', info: 'Tavallinen vihollinen.' },
  armored: { name: 'Panssaroitu', speed: 30, health: 5, reward: 16, mark: '■', color: '#aab7ff', info: 'Liikkuu hitaasti ja kestää monta osumaa.' },
  regenerator: { name: 'Parantuja', speed: 39, health: 4, reward: 14, mark: '+', color: '#7de4a9', info: 'Aallosta 2 alkaen. Palauttaa 0,6 kestävyyttä sekunnissa, kun myrkky ei vaikuta.' },
  splitter: { name: 'Jakautuja', speed: 36, health: 4, reward: 12, mark: 'Ⅱ', color: '#eab7ff', info: 'Aallosta 4 alkaen. Jakautuu tuhoutuessaan kahdeksi sirpaleeksi.' },
  fragment: { name: 'Sirpale', speed: 58, health: 1, reward: 4, mark: '•', color: '#eab7ff', info: 'Syntyy jakautujasta. Liikkuu nopeasti ja kestää vähän osumia.' },
  boss: { name: 'Bossi', speed: 24, health: 30, reward: 24, mark: 'B', color: '#ffac79', info: 'Joka viidennen aallon lopussa. Ansa tekee 4 vahinkoa. Tuhoutuessaan vapauttaa kuusi vihollista.' },
};
const BASE_WAVE_ORDER: readonly EnemyKind[] = ['runner', 'agent', 'armored'];
const BOSS_REINFORCEMENTS: readonly EnemyKind[] = [...BASE_WAVE_ORDER, 'regenerator'];
const canvas = getElement<HTMLCanvasElement>('#game');
const context = getCanvasContext(canvas);

interface GameMap {
  id: string;
  name: string;
  description: string;
  path: Point[];
}

// Map routes are defined in grid coordinates.
const maps: GameMap[] = [
  {
    id: 'detour',
    name: 'Kiemurteleva rata',
    description: 'Normaali',
    path: [
      { x: 0, y: 4 }, { x: 3, y: 4 }, { x: 3, y: 1 }, { x: 7, y: 1 },
      { x: 7, y: 7 }, { x: 11, y: 7 }, { x: 11, y: 3 }, { x: 15, y: 3 },
    ],
  },
  {
    id: 'server-hall',
    name: 'Pitkä rata',
    description: 'Helppo',
    path: [
      { x: 0, y: 1 }, { x: 2, y: 1 }, { x: 2, y: 8 }, { x: 5, y: 8 },
      { x: 5, y: 2 }, { x: 9, y: 2 }, { x: 9, y: 8 }, { x: 13, y: 8 },
      { x: 13, y: 1 }, { x: 15, y: 1 },
    ],
  },
  {
    id: 'shortcut',
    name: 'Oikopolku',
    description: 'Vaikea',
    path: [
      { x: 0, y: 5 }, { x: 4, y: 5 }, { x: 4, y: 3 },
      { x: 10, y: 3 }, { x: 10, y: 6 }, { x: 15, y: 6 },
    ],
  },
  {
    id: 'switchback',
    name: 'Siksakrata',
    description: 'Normaali',
    path: [
      { x: 0, y: 7 }, { x: 3, y: 7 }, { x: 3, y: 3 }, { x: 6, y: 3 },
      { x: 6, y: 6 }, { x: 9, y: 6 }, { x: 9, y: 2 },
      { x: 12, y: 2 }, { x: 12, y: 4 }, { x: 15, y: 4 },
    ],
  },
];
let currentMap = maps[0]!;
let selectedMap: GameMap | null = null;
let path = currentMap.path;
let pathInPixels = toPathPixels(path);
const towers: Tower[] = [];
let enemies: Enemy[] = [];
let projectiles: Projectile[] = [];
let gold = 100;
let lives = 10;
let livesAtWaveStart = lives;
let wave = 0;
let isWaveRunning = false;
let selectedTower: TowerKind | null = null;
let inspectedTower: Tower | null = null;
let isGameOver = false;
let isGameActive = false;
let lastFrameTime = 0;
let enemiesToSpawn = 0;
let waveEnemyCount = 0;
let enemiesSpawnedThisWave = 0;
let waveOrder = BASE_WAVE_ORDER;
let spawnTimer = 0;
let mouseCell: Point | null = null;
const towerButtons = new Map<TowerKind, HTMLButtonElement>();

const ui = {
  menu: getElement<HTMLElement>('#map-menu'),
  gameScreen: getElement<HTMLElement>('#game-screen'),
  mapButtons: Array.from(document.querySelectorAll<HTMLButtonElement>('[data-map]')),
  mapHelp: getElement<HTMLElement>('#map-help'),
  playButton: getElement<HTMLButtonElement>('#play-button'),
  menuButton: getElement<HTMLButtonElement>('#menu-button'),
  activeMapName: getElement<HTMLElement>('#active-map-name'),
  gold: getElement<HTMLElement>('#gold'),
  lives: getElement<HTMLElement>('#lives'),
  wave: getElement<HTMLElement>('#wave'),
  waveStatus: getElement<HTMLElement>('#wave-status'),
  waveProgress: getElement<HTMLProgressElement>('#wave-progress'),
  waveProgressLabel: getElement<HTMLElement>('#wave-progress-label'),
  message: getElement<HTMLElement>('#message'),
  towerList: getElement<HTMLElement>('#tower-list'),
  towerDetails: getElement<HTMLElement>('#tower-details'),
  towerDetailsTitle: getElement<HTMLElement>('#tower-details-title'),
  towerStats: getElement<HTMLElement>('#tower-stats'),
  towerSpecialHelp: getElement<HTMLElement>('#tower-special-help'),
  statButtons: {
    rangeLevel: getElement<HTMLButtonElement>('#upgrade-range'),
    damageLevel: getElement<HTMLButtonElement>('#upgrade-damage'),
    fireRateLevel: getElement<HTMLButtonElement>('#upgrade-fire-rate'),
    rechargeLevel: getElement<HTMLButtonElement>('#upgrade-recharge'),
  },
  specialButtons: {
    pierce: getElement<HTMLButtonElement>('#upgrade-pierce'),
    poison: getElement<HTMLButtonElement>('#upgrade-poison'),
  },
  sellTower: getElement<HTMLButtonElement>('#sell-tower'),
  waveButton: getElement<HTMLButtonElement>('#wave-button'),
  selectionHelp: getElement<HTMLElement>('#selection-help'),
  resetButton: getElement<HTMLButtonElement>('#reset-button'),
};

function toPathPixels(mapPath: Point[]): Point[] {
  // Place each waypoint at the centre of its tile.
  return mapPath.map(({ x, y }) => ({
    x: x * CELL_SIZE + CELL_SIZE / 2,
    y: y * CELL_SIZE + CELL_SIZE / 2,
  }));
}

function getElement<T extends HTMLElement>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Sivulta puuttuu elementti: ${selector}`);
  return element;
}

function getCanvasContext(element: HTMLCanvasElement): CanvasRenderingContext2D {
  const canvasContext = element.getContext('2d');
  if (!canvasContext) throw new Error('Selaimesi ei tue Canvas-piirtoa.');
  return canvasContext;
}

function setMessage(message: string): void {
  ui.message.textContent = message;
}

function updateUi(): void {
  ui.gold.textContent = String(gold);
  ui.lives.textContent = String(lives);
  ui.wave.textContent = String(wave);
  ui.waveButton.disabled = isWaveRunning || isGameOver;
  ui.waveButton.textContent = isGameOver
    ? 'Peli päättyi'
    : isWaveRunning ? 'Aalto käynnissä…' : 'Aloita aalto';
  ui.waveStatus.hidden = waveEnemyCount === 0;
  if (waveEnemyCount > 0) {
    // Both defeated enemies and enemies that reached the goal count as resolved.
    const resolved = waveEnemyCount - enemiesToSpawn - enemies.length;
    ui.waveProgress.max = waveEnemyCount;
    ui.waveProgress.value = resolved;
    const progressLabel = `Aalto ${wave} · ${resolved}/${waveEnemyCount} vihollista käsitelty`;
    if (ui.waveProgressLabel.textContent !== progressLabel) ui.waveProgressLabel.textContent = progressLabel;
  }
  if (inspectedTower) updateTowerActions(inspectedTower);
}

function chooseMap(mapId: string): void {
  selectedMap = maps.find((map) => map.id === mapId) ?? null;
  for (const button of ui.mapButtons) {
    const isSelected = button.dataset.map === selectedMap?.id;
    button.classList.toggle('selected', isSelected);
    button.setAttribute('aria-pressed', String(isSelected));
  }
  ui.playButton.disabled = selectedMap === null;
  ui.mapHelp.textContent = selectedMap
    ? selectedMap.description
    : 'Valitse kartta nähdäksesi sen tiedot.';
}

function resetCurrentGame(): void {
  towers.length = 0;
  enemies = [];
  projectiles = [];
  gold = 100;
  lives = 10;
  wave = 0;
  isWaveRunning = false;
  isGameOver = false;
  spawnTimer = 0;
  enemiesToSpawn = 0;
  waveEnemyCount = 0;
  inspectTower(null);
  selectTower(null);
  setMessage('Rakenna puolustuksesi ja aloita aalto.');
  updateUi();
  draw();
}

function startSelectedMap(): void {
  if (!selectedMap) return;
  currentMap = selectedMap;
  path = currentMap.path;
  pathInPixels = toPathPixels(path);
  resetCurrentGame();
  ui.activeMapName.textContent = currentMap.name;
  ui.menu.hidden = true;
  ui.gameScreen.hidden = false;
  isGameActive = true;
  startMusic();
  setMessage(`${currentMap.name} valittu. Rakenna puolustuksesi ja aloita aalto.`);
  draw();
}

function returnToMapMenu(): void {
  stopMusic();
  inspectTower(null);
  isGameActive = false;
  isWaveRunning = false;
  ui.gameScreen.hidden = true;
  ui.menu.hidden = false;
  ui.playButton.focus();
}

function drawPath(): void {
  const firstPoint = pathInPixels[0];
  const lastPoint = pathInPixels[pathInPixels.length - 1];
  if (!firstPoint || !lastPoint) return;

  context.beginPath();
  context.moveTo(firstPoint.x, firstPoint.y);
  for (const point of pathInPixels.slice(1)) context.lineTo(point.x, point.y);
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.lineWidth = 34;
  context.strokeStyle = '#b99a67';
  context.stroke();
  context.lineWidth = 2;
  context.setLineDash([5, 7]);
  context.strokeStyle = '#ddc18b';
  context.stroke();
  context.setLineDash([]);

  context.fillStyle = '#8bd2ab';
  context.beginPath();
  context.arc(firstPoint.x, firstPoint.y, 13, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = '#ed8273';
  context.beginPath();
  context.arc(lastPoint.x, lastPoint.y, 14, 0, Math.PI * 2);
  context.fill();
}

function draw(): void {
  const columns = canvas.width / CELL_SIZE;
  const rows = canvas.height / CELL_SIZE;
  context.clearRect(0, 0, canvas.width, canvas.height);

  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < columns; x += 1) {
      context.fillStyle = (x + y) % 2 ? '#2d493d' : '#304e41';
      context.fillRect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE, CELL_SIZE);
      context.strokeStyle = '#ffffff0a';
      context.strokeRect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE, CELL_SIZE);
    }
  }

  drawPath();
  if (inspectedTower) {
    context.beginPath();
    context.arc(inspectedTower.x, inspectedTower.y, towerRange(inspectedTower), 0, Math.PI * 2);
    context.fillStyle = '#fff0bd16';
    context.fill();
    context.strokeStyle = '#fff0bd';
    context.lineWidth = 2;
    context.stroke();
  }
  for (const tower of towers) {
    const type = TOWER_TYPES[tower.kind];
    if (tower.kind === 'trap') {
      context.fillStyle = '#182e2b';
      context.fillRect(tower.x - 13, tower.y - 13, 26, 26);
      context.strokeStyle = tower.cooldown > 0 ? '#a89162' : '#ffd166';
      context.lineWidth = 2;
      context.strokeRect(tower.x - 13, tower.y - 13, 26, 26);
      context.fillStyle = context.strokeStyle;
      const charge = 1 - Math.min(1, Math.max(0, tower.cooldown) / trapRecharge(tower));
      context.fillRect(tower.x - 9, tower.y + 6, 18 * charge, 3);
      continue;
    }
    context.beginPath();
    context.arc(tower.x, tower.y, 18, 0, Math.PI * 2);
    context.fillStyle = '#182e2b';
    context.fill();
    context.strokeStyle = type.color;
    context.lineWidth = 3;
    context.stroke();
    context.fillStyle = type.color;
    context.font = 'bold 20px sans-serif';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(type.icon, tower.x, tower.y);
  }
  for (const projectile of projectiles) {
    context.beginPath();
    context.arc(projectile.x, projectile.y, 5, 0, Math.PI * 2);
    context.fillStyle = projectile.special === 'poison' ? '#b7ea7a' : projectile.color;
    context.fill();
  }
  for (const enemy of enemies) {
    context.save();
    context.translate(enemy.x, enemy.y);
    if (enemy.kind === 'runner') {
      context.beginPath();
      context.moveTo(0, -10);
      context.lineTo(9, 0);
      context.lineTo(0, 10);
      context.lineTo(-9, 0);
      context.closePath();
      context.fillStyle = '#ffd166';
      context.fill();
      context.strokeStyle = '#fff0bd';
      context.lineWidth = 2;
      context.stroke();
      context.fillStyle = '#6d4e16';
      context.fillRect(-3, -2, 6, 4);
    } else if (enemy.kind === 'armored') {
      context.beginPath();
      context.roundRect(-10, -11, 20, 22, 4);
      context.fillStyle = '#7584b7';
      context.fill();
      context.strokeStyle = '#c2cafa';
      context.lineWidth = 2;
      context.stroke();
      context.fillStyle = '#303951';
      context.fillRect(-6, -4, 12, 8);
      context.fillStyle = '#dce3ff';
      context.fillRect(-3, -2, 6, 4);
    } else if (enemy.kind === 'agent') {
      context.beginPath();
      context.arc(0, 0, 9, 0, Math.PI * 2);
      context.fillStyle = '#e47768';
      context.fill();
      context.fillStyle = '#542d2c';
      context.fillRect(-6, -2, 12, 4);
      context.fillStyle = '#fff2dc';
      context.fillRect(-4, -3, 2, 2);
      context.fillRect(2, -3, 2, 2);
    } else {
      const profile = ENEMY_PROFILES[enemy.kind];
      context.beginPath();
      const radius = enemy.kind === 'boss' ? 17 : enemy.kind === 'fragment' ? 6 : 11;
      context.arc(0, 0, radius, 0, Math.PI * 2);
      context.fillStyle = '#26323a';
      context.fill();
      context.strokeStyle = profile.color;
      context.lineWidth = 2;
      context.stroke();
      context.fillStyle = profile.color;
      context.font = 'bold 15px sans-serif';
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText(profile.mark, 0, 0);
    }

    const healthColor = enemy.kind === 'runner' ? '#ffd166'
      : enemy.kind === 'armored' ? '#aab7ff' : '#a8ed9d';
    const healthBarWidth = enemy.kind === 'boss' ? 34 : 22;
    const healthBarY = enemy.kind === 'boss' ? -23 : -17;
    context.fillStyle = '#252a33';
    context.fillRect(-healthBarWidth / 2, healthBarY, healthBarWidth, 3);
    context.fillStyle = healthColor;
    context.fillRect(-healthBarWidth / 2, healthBarY, healthBarWidth * Math.max(0, enemy.hp / enemy.maxHp), 3);
    context.restore();
  }

  if (selectedTower && mouseCell && !isGameOver) {
    const type = TOWER_TYPES[selectedTower];
    const x = (mouseCell.x + 0.5) * CELL_SIZE;
    const y = (mouseCell.y + 0.5) * CELL_SIZE;
    const occupied = towers.some((tower) => tower.x === x && tower.y === y);
    const correctTile = !occupied && isPathCell(mouseCell.x, mouseCell.y) === (selectedTower === 'trap');
    const color = correctTile ? type.color : '#ff7668';
    context.beginPath();
    context.arc(x, y, type.range, 0, Math.PI * 2);
    context.strokeStyle = `${color}88`;
    context.lineWidth = 2;
    context.stroke();
    context.beginPath();
    context.arc(x, y, 18, 0, Math.PI * 2);
    context.fillStyle = `${color}55`;
    context.fill();
  }
}

function isPathCell(cellX: number, cellY: number): boolean {
  for (let index = 1; index < path.length; index += 1) {
    const start = path[index - 1];
    const end = path[index];
    if (!start || !end) continue;
    const isVertical = start.x === end.x && cellX === start.x
      && cellY >= Math.min(start.y, end.y) && cellY <= Math.max(start.y, end.y);
    const isHorizontal = start.y === end.y && cellY === start.y
      && cellX >= Math.min(start.x, end.x) && cellX <= Math.max(start.x, end.x);
    if (isVertical || isHorizontal) return true;
  }
  return false;
}

function startWave(): void {
  if (!isGameActive || isWaveRunning || isGameOver) return;
  wave += 1;
  livesAtWaveStart = lives; // Used to check for a flawless wave.
  const bossWave = wave % BOSS_WAVE_INTERVAL === 0;
  waveEnemyCount = 5 + wave * 2 + Number(bossWave);
  enemiesToSpawn = waveEnemyCount;
  enemiesSpawnedThisWave = 0;
  waveOrder = wave >= 4 ? [...BASE_WAVE_ORDER, 'regenerator', 'splitter']
    : wave >= 2 ? [...BASE_WAVE_ORDER, 'regenerator'] : BASE_WAVE_ORDER;
  spawnTimer = 0;
  isWaveRunning = true;
  setMessage(bossWave ? `Aalto ${wave} · Bossi saapuu viimeisenä!` : `Aalto ${wave} lähestyy!`);
  updateUi();
}

function spawnEnemy(): void {
  const start = pathInPixels[0];
  if (!start) return;
  const isBoss = wave % BOSS_WAVE_INTERVAL === 0 && enemiesToSpawn === 1;
  const kind = isBoss ? 'boss' : waveOrder[enemiesSpawnedThisWave % waveOrder.length] ?? 'agent';
  enemiesSpawnedThisWave += 1;
  enemies.push(createEnemy(kind, start));
}

function createEnemy(kind: EnemyKind, position: Point): Enemy {
  const profile = ENEMY_PROFILES[kind];
  // Each enemy type gains one health point every other wave.
  const waveScaling = Math.floor((wave - 1) / 2);
  const health = profile.health + waveScaling;
  return {
    ...position,
    kind,
    segment: 1,
    progress: 0,
    pathProgress: 0,
    hp: health,
    maxHp: health,
    speed: profile.speed + wave * 2,
    reward: profile.reward,
  };
}

function moveEnemy(enemy: Enemy, deltaTime: number): void {
  let distanceToMove = enemy.speed * deltaTime;
  // Carry any remaining movement around the corner onto the next segment.
  while (distanceToMove > 0 && enemy.segment < pathInPixels.length) {
    const start = pathInPixels[enemy.segment - 1];
    const end = pathInPixels[enemy.segment];
    if (!start || !end) return;
    const segmentLength = Math.hypot(end.x - start.x, end.y - start.y);
    const step = Math.min(distanceToMove, segmentLength - enemy.progress);
    enemy.progress += step;
    enemy.pathProgress += step;
    distanceToMove -= step;
    const progressRatio = enemy.progress / segmentLength;
    enemy.x = start.x + (end.x - start.x) * progressRatio;
    enemy.y = start.y + (end.y - start.y) * progressRatio;
    if (enemy.progress >= segmentLength) {
      enemy.segment += 1;
      enemy.progress = 0;
    }
  }
}

function canTarget(enemy: Enemy): boolean {
  return enemy.hp > 0 && enemy.segment < pathInPixels.length;
}

function findTarget(origin: Point, range: number): Enemy | null {
  // Target the enemy furthest along the route within range.
  return enemies.reduce<Enemy | null>((furthestAlong, enemy) => {
    if (!canTarget(enemy) || Math.hypot(enemy.x - origin.x, enemy.y - origin.y) >= range) return furthestAlong;
    return !furthestAlong || enemy.pathProgress > furthestAlong.pathProgress ? enemy : furthestAlong;
  }, null);
}

function updateTowers(deltaTime: number): void {
  for (const tower of towers) {
    tower.cooldown -= deltaTime;
    if (tower.cooldown > 0) continue;
    const target = findTarget(tower, towerRange(tower));
    if (!target) continue;
    if (tower.kind === 'trap') {
      // The boss takes partial damage from traps instead of being caught instantly.
      target.hp -= target.kind === 'boss' ? BOSS_TRAP_DAMAGE : target.hp;
      tower.cooldown = trapRecharge(tower);
      continue;
    }
    const type = TOWER_TYPES[tower.kind];
    projectiles.push({
      x: tower.x, y: tower.y, target,
      damage: towerDamage(tower), speed: type.projectileSpeed, color: type.color,
      canRetarget: tower.kind === 'long', special: tower.special,
    });
    tower.cooldown = fireInterval(tower);
  }
}

function updateProjectiles(deltaTime: number): void {
  for (const projectile of projectiles) {
    if (projectile.through) {
      advancePiercingShot(projectile, projectile.through, deltaTime);
      continue;
    }
    if (!canTarget(projectile.target)) {
      // A long-range round can acquire one new target while it is in flight.
      const target = projectile.canRetarget ? findTarget(projectile, RETARGET_RANGE) : null;
      if (!target) {
        projectile.hit = true;
        continue;
      }
      projectile.target = target;
      projectile.canRetarget = false;
    }
    const dx = projectile.target.x - projectile.x;
    const dy = projectile.target.y - projectile.y;
    const distance = Math.hypot(dx, dy);
    const step = projectile.speed * deltaTime;
    if (distance < step + HIT_RADIUS) {
      projectile.target.hp -= projectile.damage;
      if (projectile.special === 'poison') projectile.target.poisonRemaining = POISON_DURATION;
      if (projectile.special === 'pierce' && distance > 0) {
        projectile.x = projectile.target.x;
        projectile.y = projectile.target.y;
        projectile.through = { direction: { x: dx / distance, y: dy / distance }, remaining: PIERCE_DISTANCE };
      } else {
        projectile.hit = true;
      }
    } else {
      projectile.x += (dx / distance) * step;
      projectile.y += (dy / distance) * step;
    }
  }
  projectiles = projectiles.filter((projectile) => !projectile.hit);
}

function advancePiercingShot(projectile: Projectile, through: NonNullable<Projectile['through']>, deltaTime: number): void {
  const { direction } = through;
  const step = Math.min(through.remaining, projectile.speed * deltaTime);
  let nextTarget: Enemy | undefined;
  let nearest = Infinity;
  // After the first hit, continue straight and stop at the next enemy in the shot's path.
  for (const enemy of enemies) {
    if (enemy === projectile.target || enemy.hp <= 0 || enemy.segment >= pathInPixels.length) continue;
    const dx = enemy.x - projectile.x;
    const dy = enemy.y - projectile.y;
    const forward = dx * direction.x + dy * direction.y;
    if (forward < 0 || forward >= nearest) continue;
    const closest = Math.min(forward, step);
    if (Math.hypot(dx - closest * direction.x, dy - closest * direction.y) > HIT_RADIUS) continue;
    nearest = forward;
    nextTarget = enemy;
  }
  if (nextTarget) {
    nextTarget.hp -= projectile.damage;
    projectile.hit = true;
    return;
  }
  projectile.x += direction.x * step;
  projectile.y += direction.y * step;
  through.remaining -= step;
  projectile.hit = through.remaining <= 0;
}

function spawnFromEnemy(kind: EnemyKind, parent: Enemy, speedOffset: number): Enemy {
  const { x, y, segment, progress, pathProgress } = parent;
  const enemy = createEnemy(kind, { x, y });
  return { ...enemy, segment, progress, pathProgress, speed: enemy.speed + speedOffset };
}

function bossReinforcements(boss: Enemy): Enemy[] {
  const options = [...BOSS_REINFORCEMENTS];
  return Array.from({ length: BOSS_REINFORCEMENT_COUNT }, (_, index) => {
    // Draw without replacement until each reinforcement type has appeared.
    if (options.length === 0) options.push(...BOSS_REINFORCEMENTS);
    const [kind = 'agent'] = options.splice(Math.floor(Math.random() * options.length), 1);
    return spawnFromEnemy(kind, boss, index * 3 - 7);
  });
}

function resolveEnemies(): void {
  const reinforcements: Enemy[] = [];
  for (const enemy of enemies) {
    if (enemy.hp <= 0) {
      gold += enemy.reward;
      enemy.dead = true;
      if (enemy.kind === 'splitter') {
        for (const speedOffset of [-6, 6]) {
          reinforcements.push(spawnFromEnemy('fragment', enemy, speedOffset));
        }
      } else if (enemy.kind === 'boss') {
        reinforcements.push(...bossReinforcements(enemy));
      }
    } else if (enemy.segment >= pathInPixels.length) {
      lives = Math.max(0, lives - 1);
      enemy.dead = true;
      if (lives <= 0) {
        isGameOver = true;
        isWaveRunning = false;
        setMessage('Peli päättyi. Aloita alusta ja yritä uudelleen.');
      }
    }
  }
  enemies = enemies.filter((enemy) => !enemy.dead);
  waveEnemyCount += reinforcements.length;
  enemies.push(...reinforcements);
}

function update(deltaTime: number): void {
  if (!isGameActive) return;
  if (isWaveRunning) {
    spawnTimer -= deltaTime;
    if (enemiesToSpawn > 0 && spawnTimer <= 0) {
      spawnEnemy();
      enemiesToSpawn -= 1;
      spawnTimer = 0.8;
    }
    for (const enemy of enemies) {
      if (enemy.poisonRemaining) {
        // Poison deals one damage per second. New hits refresh its duration.
        const poisonTime = Math.min(deltaTime, enemy.poisonRemaining);
        enemy.hp -= poisonTime;
        enemy.poisonRemaining -= poisonTime;
      } else if (enemy.kind === 'regenerator' && enemy.hp > 0) {
        enemy.hp = Math.min(enemy.maxHp, enemy.hp + REGENERATION_RATE * deltaTime);
      }
      if (enemy.hp > 0) moveEnemy(enemy, deltaTime);
    }
    updateTowers(deltaTime);
    updateProjectiles(deltaTime);
    resolveEnemies();

    // Finish the wave after the last enemy has spawned and been resolved.
    if (isWaveRunning && enemiesToSpawn === 0 && enemies.length === 0) {
      isWaveRunning = false;
      projectiles = [];
      const reward = Math.min(MAX_WAVE_REWARD, FIRST_WAVE_REWARD + (wave - 1) * WAVE_REWARD_STEP);
      const bonus = lives === livesAtWaveStart ? FLAWLESS_WAVE_BONUS : 0;
      gold += reward + bonus;
      const bonusText = bonus ? ` + ${bonus} kolikkoa täydestä torjunnasta` : '';
      setMessage(`Aalto ${wave} päättyi. Palkkio: ${reward} kolikkoa${bonusText}.`);
    }
  }
  updateUi();
  draw();
}

function frame(time: number): void {
  // Cap the time step after a long pause, such as switching tabs.
  const deltaTime = Math.min((time - lastFrameTime) / 1000 || 0, 0.05);
  lastFrameTime = time;
  update(deltaTime);
  requestAnimationFrame(frame);
}

function selectTower(kind: TowerKind | null): void {
  if (kind) inspectTower(null);
  selectedTower = kind;
  for (const [buttonKind, button] of towerButtons) {
    const active = kind === buttonKind;
    button.classList.toggle('selected', active);
    button.setAttribute('aria-pressed', String(active));
  }
  ui.selectionHelp.textContent = kind === 'trap'
    ? 'Aseta ansa vapaaseen ruutuun radalla.'
    : kind ? `Rakenna ${TOWER_TYPES[kind].name.toLowerCase()} vapaaseen ruutuun radan ulkopuolelle.` : PLACEMENT_HELP;
}

function towerCost(kind: TowerKind): number {
  return TOWER_TYPES[kind].cost;
}

function towerRange(tower: Tower): number {
  return TOWER_TYPES[tower.kind].range + tower.rangeLevel * RANGE_STEP;
}

function towerDamage(tower: Tower): number {
  return TOWER_TYPES[tower.kind].damage + tower.damageLevel;
}

function fireInterval(tower: Tower): number {
  return TOWER_TYPES[tower.kind].interval * (1 - tower.fireRateLevel * FIRE_RATE_STEP);
}

function trapRecharge(tower: Tower): number {
  return TOWER_TYPES[tower.kind].interval - tower.rechargeLevel * RECHARGE_STEP;
}

function canUpgradeStat(tower: Tower, stat: TowerStat): boolean {
  return tower.kind === 'trap' ? stat === 'rechargeLevel' : stat !== 'rechargeLevel';
}

function updateTowerActions(tower: Tower): void {
  ui.sellTower.disabled = isGameOver;
  for (const stat of statKeys) {
    const cost = STAT_UPGRADES[stat].costs[tower[stat]];
    ui.statButtons[stat].disabled = isGameOver || cost === undefined || gold < cost;
  }
  for (const special of specialKeys) {
    ui.specialButtons[special].disabled = isGameOver || Boolean(tower.special) || gold < SPECIAL_UPGRADES[special].cost;
  }
}

function saleRefund(tower: Tower): number {
  return Math.floor(towerCost(tower.kind) / 2);
}

function inspectTower(tower: Tower | null): void {
  inspectedTower = tower;
  ui.towerDetails.hidden = tower === null;
  if (!tower) return;
  selectTower(null);
  ui.towerDetailsTitle.textContent = TOWER_TYPES[tower.kind].name;
  ui.sellTower.textContent = `Myy · +${saleRefund(tower)} kolikkoa`;
  ui.towerStats.textContent = tower.kind === 'trap'
    ? `Latausaika ${trapRecharge(tower)} s`
    : `Kantama ${towerRange(tower)} · Vahinko ${towerDamage(tower).toLocaleString('fi-FI')} · Laukaisuväli ${fireInterval(tower).toFixed(2).replace('.', ',')} s`;
  for (const stat of statKeys) {
    const button = ui.statButtons[stat];
    const upgrade = STAT_UPGRADES[stat];
    const level = tower[stat];
    const cost = upgrade.costs[level];
    button.hidden = !canUpgradeStat(tower, stat);
    button.textContent = cost === undefined
      ? `${upgrade.name} · Taso ${level}/${upgrade.costs.length} (maksimi)`
      : `${upgrade.name} · Taso ${level}/${upgrade.costs.length} · ${upgrade.effect} · ${cost} kolikkoa`;
  }
  ui.towerSpecialHelp.hidden = tower.kind === 'trap';
  for (const special of specialKeys) {
    const button = ui.specialButtons[special];
    const upgrade = SPECIAL_UPGRADES[special];
    button.hidden = tower.kind === 'trap';
    const status = tower.special === special ? 'Valittu' : tower.special ? 'Lukittu' : `${upgrade.cost} kolikkoa`;
    button.textContent = `${upgrade.name} · ${upgrade.effect} · ${status}`;
  }
  updateTowerActions(tower);
}

for (const stat of statKeys) {
  ui.statButtons[stat].addEventListener('click', () => {
    const tower = inspectedTower;
    if (!tower || isGameOver || !canUpgradeStat(tower, stat)) return;
    const upgrade = STAT_UPGRADES[stat];
    const cost = upgrade.costs[tower[stat]];
    if (cost === undefined || gold < cost) return;
    gold -= cost;
    tower[stat] += 1;
    inspectTower(tower);
    setMessage(`${upgrade.name} parannettu tasolle ${tower[stat]}.`);
    updateUi();
  });
}

for (const special of specialKeys) {
  ui.specialButtons[special].addEventListener('click', () => {
    const tower = inspectedTower;
    const upgrade = SPECIAL_UPGRADES[special];
    if (!tower || tower.kind === 'trap' || tower.special || isGameOver || gold < upgrade.cost) return;
    gold -= upgrade.cost;
    tower.special = special;
    inspectTower(tower);
    setMessage(`${upgrade.name} avattu.`);
    updateUi();
  });
}

ui.sellTower.addEventListener('click', () => {
  if (!inspectedTower || isGameOver) return;
  const index = towers.indexOf(inspectedTower);
  if (index < 0) return;
  const refund = saleRefund(inspectedTower);
  towers.splice(index, 1);
  gold += refund;
  inspectTower(null);
  setMessage(`Puolustus myyty. Sait ${refund} kolikkoa.`);
  updateUi();
});

for (const kind of Object.keys(TOWER_TYPES) as TowerKind[]) {
  const type = TOWER_TYPES[kind];
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'tower-button';
  button.setAttribute('aria-pressed', 'false');
  const icon = document.createElement('span');
  icon.className = 'tower-icon';
  icon.style.color = type.color;
  icon.setAttribute('aria-hidden', 'true');
  icon.textContent = type.icon;
  const label = document.createElement('span');
  const name = document.createElement('strong');
  name.textContent = type.name;
  const description = document.createElement('small');
  description.textContent = `${type.cost} kolikkoa · ${type.role}`;
  label.append(name, description);
  button.append(icon, label);
  button.addEventListener('click', () => {
    if (!isGameOver) selectTower(selectedTower === kind ? null : kind);
  });
  towerButtons.set(kind, button);
  ui.towerList.append(button);
}

function cellAtPointer(event: MouseEvent): Point {
  // Convert the displayed canvas position to a grid cell.
  const bounds = canvas.getBoundingClientRect();
  return {
    x: Math.floor(((event.clientX - bounds.left) * canvas.width / bounds.width) / CELL_SIZE),
    y: Math.floor(((event.clientY - bounds.top) * canvas.height / bounds.height) / CELL_SIZE),
  };
}

canvas.addEventListener('mousemove', (event) => { mouseCell = cellAtPointer(event); });
canvas.addEventListener('mouseleave', () => { mouseCell = null; });
canvas.addEventListener('click', (event) => {
  if (isGameOver) return;
  const { x, y } = cellAtPointer(event);
  const center = { x: x * CELL_SIZE + CELL_SIZE / 2, y: y * CELL_SIZE + CELL_SIZE / 2 };
  if (x < 0 || x >= canvas.width / CELL_SIZE || y < 0 || y >= canvas.height / CELL_SIZE) return;
  const occupied = towers.find((tower) => tower.x === center.x && tower.y === center.y);
  if (occupied || !selectedTower) {
    inspectTower(occupied ?? null);
    return;
  }
  const isTrap = selectedTower === 'trap';
  if (isPathCell(x, y) !== isTrap) {
    setMessage(isTrap ? 'Ansan voi asettaa vain radalle.' : 'Tornia ei voi rakentaa polun päälle.');
    return;
  }
  const cost = towerCost(selectedTower);
  if (gold < cost) {
    setMessage('Kolikot eivät riitä.');
    return;
  }
  gold -= cost;
  towers.push({ ...center, kind: selectedTower, cooldown: 0, rangeLevel: 0, damageLevel: 0, rechargeLevel: 0, fireRateLevel: 0 });
  setMessage(`${TOWER_TYPES[selectedTower].name} rakennettu!`);
  updateUi();
});

for (const button of ui.mapButtons) {
  button.addEventListener('click', () => {
    const mapId = button.dataset.map;
    if (mapId) chooseMap(mapId);
  });
}

ui.playButton.addEventListener('click', startSelectedMap);
ui.menuButton.addEventListener('click', returnToMapMenu);
ui.waveButton.addEventListener('click', startWave);
ui.resetButton.addEventListener('click', resetCurrentGame);

const enemyGuide = getElement<HTMLUListElement>('#enemy-guide');
for (const profile of Object.values(ENEMY_PROFILES)) {
  const entry = document.createElement('li');
  const title = document.createElement('strong');
  title.style.color = profile.color;
  title.textContent = `${profile.mark} ${profile.name}`;
  const stats = document.createElement('span');
  stats.textContent = `Kestävyys ${profile.health} · Nopeus ${profile.speed} · ${profile.reward} kolikkoa`;
  const info = document.createElement('span');
  info.textContent = profile.info;
  entry.append(title, stats, info);
  enemyGuide.append(entry);
}

updateUi();
requestAnimationFrame(frame);
