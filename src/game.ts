import type { Enemy, EnemyKind, Point, Projectile, Tower, TowerKind } from './types';

const CELL_SIZE = 50;
const TRAP_RECHARGE = 5;
const PLACEMENT_HELP = 'Valitse torni tai radalle asetettava ansa.';
const FIRST_WAVE_REWARD = 20;
const WAVE_REWARD_STEP = 5;
const FLAWLESS_WAVE_BONUS = 10;

interface TowerStats {
  name: string;
  cost: number;
  range: number;
  damage: number;
  cooldown: number;
  projectileSpeed: number;
  color: string;
  icon: string;
  summary: string;
  hint: string;
  placeOnPath: boolean;
}

const TOWER_TYPES: Record<TowerKind, TowerStats> = {
  basic: {
    name: 'Perustorni',
    cost: 50,
    range: 145,
    damage: 1,
    cooldown: 0.65,
    projectileSpeed: 260,
    color: '#9ce3b7',
    icon: '✦',
    summary: '50 vahinkoa · 50 kolikkoa',
    hint: 'Keskikantama ja tekee 50 vahinkoa.',
    placeOnPath: false,
  },
  long: {
    name: 'Kaukotorni',
    cost: 60,
    range: 250,
    damage: 0.7,
    cooldown: 1.2,
    projectileSpeed: 420,
    color: '#8ec5ff',
    icon: '◎',
    summary: '35 vahinkoa · 60 kolikkoa',
    hint: 'Ampuu pidemmälle, mutta tekee 35 vahinkoa.',
    placeOnPath: false,
  },
  short: {
    name: 'Lähitorni',
    cost: 100,
    range: 85,
    damage: 2,
    cooldown: 2,
    projectileSpeed: 220,
    color: '#ffb067',
    icon: '✶',
    summary: '100 vahinkoa · 100 kolikkoa',
    hint: 'Yltää vain lähelle, mutta tekee 100 vahinkoa.',
    placeOnPath: false,
  },
  trap: {
    name: 'Ansa',
    cost: 75,
    range: 17,
    damage: 0,
    cooldown: TRAP_RECHARGE,
    projectileSpeed: 0,
    color: '#ffd166',
    icon: '▣',
    summary: '75 kolikkoa · vain radalle',
    hint: 'Aseta ansa vapaaseen ruutuun radalla.',
    placeOnPath: true,
  },
};
const ENEMY_PROFILES: Record<EnemyKind, { name: string; speed: number; health: number; reward: number }> = {
  runner: { name: 'Kiitäjä', speed: 78, health: 1, reward: 8 },
  agent: { name: 'Vakooja', speed: 48, health: 2, reward: 12 },
  armored: { name: 'Panssaroitu', speed: 30, health: 5, reward: 16 },
};
const ENEMY_WAVE_ORDER: EnemyKind[] = ['runner', 'agent', 'armored'];
const canvas = getElement<HTMLCanvasElement>('#game');
const context = getCanvasContext(canvas);

interface GameMap {
  id: string;
  name: string;
  description: string;
  path: Point[];
}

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
let isGameOver = false;
let isGameActive = false;
let lastFrameTime = 0;
let enemiesToSpawn = 0;
let enemiesSpawnedThisWave = 0;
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
  message: getElement<HTMLElement>('#message'),
  towerList: getElement<HTMLElement>('#tower-list'),
  waveButton: getElement<HTMLButtonElement>('#wave-button'),
  selectionHelp: getElement<HTMLElement>('#selection-help'),
  resetButton: getElement<HTMLButtonElement>('#reset-button'),
};

function toPathPixels(mapPath: Point[]): Point[] {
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
  setMessage(`${currentMap.name} valittu. Rakenna puolustuksesi ja aloita aalto.`);
  draw();
}

function returnToMapMenu(): void {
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
  for (const tower of towers) {
    if (tower.kind === 'trap') {
      context.fillStyle = '#182e2b';
      context.fillRect(tower.x - 13, tower.y - 13, 26, 26);
      context.strokeStyle = tower.cooldown > 0 ? '#a89162' : '#ffd166';
      context.lineWidth = 2;
      context.strokeRect(tower.x - 13, tower.y - 13, 26, 26);
      context.fillStyle = context.strokeStyle;
      context.fillRect(tower.x - 9, tower.y + 6, 18 * (1 - Math.max(0, tower.cooldown) / TRAP_RECHARGE), 3);
      continue;
    }
    drawTower(tower);
  }
  for (const projectile of projectiles) {
    context.beginPath();
    context.arc(projectile.x, projectile.y, 5, 0, Math.PI * 2);
    context.fillStyle = projectile.color;
    context.fill();
  }
  for (const enemy of enemies) {
    context.save();
    context.translate(enemy.x, enemy.y);
    if (enemy.kind === 'runner') {
      // A sharp, bright silhouette signals that this enemy is fast and fragile.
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
      // The broad plated shape marks the slow, high-health enemy.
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
    } else {
      // The red mask identifies a standard spy.
      context.beginPath();
      context.arc(0, 0, 9, 0, Math.PI * 2);
      context.fillStyle = '#e47768';
      context.fill();
      context.fillStyle = '#542d2c';
      context.fillRect(-6, -2, 12, 4);
      context.fillStyle = '#fff2dc';
      context.fillRect(-4, -3, 2, 2);
      context.fillRect(2, -3, 2, 2);
    }

    const healthColor = enemy.kind === 'runner' ? '#ffd166'
      : enemy.kind === 'armored' ? '#aab7ff' : '#a8ed9d';
    context.fillStyle = '#252a33';
    context.fillRect(-11, -17, 22, 3);
    context.fillStyle = healthColor;
    context.fillRect(-11, -17, 22 * Math.max(0, enemy.hp / enemy.maxHp), 3);
    context.restore();
  }

  if (selectedTower && mouseCell && !isGameOver) drawPlacementPreview(TOWER_TYPES[selectedTower]);
}

function drawTower(tower: Tower): void {
  const type = TOWER_TYPES[tower.kind];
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

function drawPlacementPreview(type: TowerStats): void {
  if (!mouseCell) return;
  const x = mouseCell.x * CELL_SIZE + CELL_SIZE / 2;
  const y = mouseCell.y * CELL_SIZE + CELL_SIZE / 2;
  const correctTile = isPathCell(mouseCell.x, mouseCell.y) === type.placeOnPath;
  if (!type.placeOnPath) {
    context.beginPath();
    context.arc(x, y, type.range, 0, Math.PI * 2);
    context.fillStyle = correctTile ? `${type.color}22` : '#ff766822';
    context.fill();
    context.strokeStyle = correctTile ? `${type.color}88` : '#ff766888';
    context.lineWidth = 2;
    context.stroke();
  }
  context.beginPath();
  context.arc(x, y, 18, 0, Math.PI * 2);
  context.fillStyle = correctTile ? `${type.color}55` : '#ff766866';
  context.fill();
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
  if (isWaveRunning || isGameOver) return;
  wave += 1;
  livesAtWaveStart = lives;
  enemiesToSpawn = 5 + wave * 2;
  enemiesSpawnedThisWave = 0;
  spawnTimer = 0;
  isWaveRunning = true;
  setMessage(`Aalto ${wave} lähestyy!`);
  updateUi();
}

function spawnEnemy(): void {
  const start = pathInPixels[0];
  if (!start) return;
  const kind = ENEMY_WAVE_ORDER[enemiesSpawnedThisWave % ENEMY_WAVE_ORDER.length] ?? 'agent';
  const profile = ENEMY_PROFILES[kind];
  const waveScaling = Math.floor((wave - 1) / 2);
  const health = profile.health + waveScaling;
  enemiesSpawnedThisWave += 1;
  enemies.push({
    ...start,
    kind,
    segment: 1,
    progress: 0,
    pathProgress: 0,
    hp: health,
    maxHp: health,
    speed: profile.speed + wave * 2,
    reward: profile.reward,
  });
}

function moveEnemy(enemy: Enemy, deltaTime: number): void {
  let distanceToMove = enemy.speed * deltaTime;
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

function updateTowers(deltaTime: number): void {
  for (const tower of towers) {
    const type = TOWER_TYPES[tower.kind];
    tower.cooldown -= deltaTime;
    if (tower.cooldown > 0) continue;
    const target = enemies.reduce<Enemy | null>((furthestAlong, enemy) => {
      if (enemy.hp <= 0 || enemy.segment >= pathInPixels.length) return furthestAlong;
      if (Math.hypot(enemy.x - tower.x, enemy.y - tower.y) >= type.range) return furthestAlong;
      if (!furthestAlong || enemy.pathProgress > furthestAlong.pathProgress) return enemy;
      return furthestAlong;
    }, null);
    if (!target) continue;
    if (type.placeOnPath) {
      target.hp = 0;
      tower.cooldown = type.cooldown;
      continue;
    }
    projectiles.push({
      x: tower.x,
      y: tower.y,
      target,
      damage: type.damage,
      speed: type.projectileSpeed,
      color: type.color,
    });
    tower.cooldown = type.cooldown;
  }
}

function updateProjectiles(deltaTime: number): void {
  for (const projectile of projectiles) {
    if (projectile.target.hp <= 0 || projectile.target.segment >= pathInPixels.length) {
      projectile.hit = true;
      continue;
    }
    const dx = projectile.target.x - projectile.x;
    const dy = projectile.target.y - projectile.y;
    const distance = Math.hypot(dx, dy);
    const step = projectile.speed * deltaTime;
    if (distance < step + 7) {
      projectile.target.hp -= projectile.damage;
      projectile.hit = true;
    } else {
      projectile.x += (dx / distance) * step;
      projectile.y += (dy / distance) * step;
    }
  }
  projectiles = projectiles.filter((projectile) => !projectile.hit);
}

function resolveEnemies(): void {
  for (const enemy of enemies) {
    if (enemy.hp <= 0) {
      gold += enemy.reward;
      enemy.dead = true;
    } else if (enemy.segment >= pathInPixels.length) {
      lives -= 1;
      enemy.dead = true;
      if (lives <= 0) {
        isGameOver = true;
        isWaveRunning = false;
        setMessage('Peli päättyi. Aloita alusta ja yritä uudelleen.');
      }
    }
  }
  enemies = enemies.filter((enemy) => !enemy.dead);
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
    for (const enemy of enemies) moveEnemy(enemy, deltaTime);
    updateTowers(deltaTime);
    updateProjectiles(deltaTime);
    resolveEnemies();

    if (isWaveRunning && enemiesToSpawn === 0 && enemies.length === 0) {
      isWaveRunning = false;
      const reward = FIRST_WAVE_REWARD + (wave - 1) * WAVE_REWARD_STEP;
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
  const deltaTime = Math.min((time - lastFrameTime) / 1000 || 0, 0.05);
  lastFrameTime = time;
  update(deltaTime);
  requestAnimationFrame(frame);
}

function selectTower(kind: TowerKind | null): void {
  if (kind !== null && isGameOver) return;
  selectedTower = kind !== null && selectedTower === kind ? null : kind;
  for (const [buttonKind, button] of towerButtons) {
    const isSelected = buttonKind === selectedTower;
    button.classList.toggle('selected', isSelected);
    button.setAttribute('aria-pressed', String(isSelected));
  }
  const type = selectedTower ? TOWER_TYPES[selectedTower] : null;
  ui.selectionHelp.textContent = type
    ? `${type.hint} Hinta ${type.cost} kolikkoa. Klikkaa ruutua.`
    : PLACEMENT_HELP;
  if (type) setMessage(`Valitse paikalle: ${type.name}.`);
}

function createTowerButtons(): void {
  (Object.keys(TOWER_TYPES) as TowerKind[]).forEach((kind) => {
    const type = TOWER_TYPES[kind];
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'tower-button';
    button.setAttribute('aria-pressed', 'false');

    const icon = document.createElement('span');
    icon.className = `tower-icon ${kind === 'trap' ? 'trap-icon' : kind}`;
    icon.textContent = type.icon;

    const label = document.createElement('span');
    const name = document.createElement('strong');
    name.textContent = type.name;
    const detail = document.createElement('small');
    detail.textContent = type.summary;
    label.append(name, detail);

    button.append(icon, label);
    button.addEventListener('click', () => selectTower(kind));
    ui.towerList.append(button);
    towerButtons.set(kind, button);
  });
}

function cellAtPointer(event: MouseEvent): Point {
  const bounds = canvas.getBoundingClientRect();
  return {
    x: Math.floor(((event.clientX - bounds.left) * canvas.width / bounds.width) / CELL_SIZE),
    y: Math.floor(((event.clientY - bounds.top) * canvas.height / bounds.height) / CELL_SIZE),
  };
}

canvas.addEventListener('mousemove', (event) => { mouseCell = cellAtPointer(event); });
canvas.addEventListener('mouseleave', () => { mouseCell = null; });
canvas.addEventListener('click', (event) => {
  if (!selectedTower || isGameOver) return;
  const type = TOWER_TYPES[selectedTower];
  const { x, y } = cellAtPointer(event);
  const center = { x: x * CELL_SIZE + CELL_SIZE / 2, y: y * CELL_SIZE + CELL_SIZE / 2 };
  if (x < 0 || x >= canvas.width / CELL_SIZE || y < 0 || y >= canvas.height / CELL_SIZE) return;
  if (isPathCell(x, y) !== type.placeOnPath) {
    setMessage(type.placeOnPath ? 'Ansan voi asettaa vain radalle.' : 'Tornia ei voi rakentaa polun päälle.');
    return;
  }
  if (towers.some((tower) => Math.hypot(tower.x - center.x, tower.y - center.y) < CELL_SIZE)) {
    setMessage('Tämä ruutu on jo varattu.');
    return;
  }
  if (gold < type.cost) {
    setMessage(`Kolikot eivät riitä. ${type.name} maksaa ${type.cost} kolikkoa.`);
    return;
  }
  gold -= type.cost;
  towers.push({ ...center, kind: selectedTower, cooldown: 0 });
  setMessage(`${type.name} rakennettu!`);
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

createTowerButtons();
updateUi();
requestAnimationFrame(frame);
