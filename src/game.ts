import type { Enemy, Point, Projectile, Tower } from './types';

const CELL_SIZE = 50;
const TOWER_COST = 50;
const TOWER_RANGE = 145;
const canvas = getElement<HTMLCanvasElement>('#game');
const context = canvas.getContext('2d');
if (!context) throw new Error('Selaimesi ei tue Canvas-piirtoa.');

const path: Point[] = [
  { x: 0, y: 4 }, { x: 3, y: 4 }, { x: 3, y: 1 },
  { x: 7, y: 1 }, { x: 7, y: 7 }, { x: 11, y: 7 },
  { x: 11, y: 3 }, { x: 15, y: 3 },
];
const pathInPixels = path.map(({ x, y }) => ({
  x: x * CELL_SIZE + CELL_SIZE / 2,
  y: y * CELL_SIZE + CELL_SIZE / 2,
}));
const towers: Tower[] = [];
let enemies: Enemy[] = [];
let projectiles: Projectile[] = [];
let gold = 100;
let lives = 10;
let wave = 0;
let isWaveRunning = false;
let isPlacingTower = false;
let isGameOver = false;
let lastFrameTime = 0;
let enemiesToSpawn = 0;
let spawnTimer = 0;
let mouseCell: Point | null = null;

const ui = {
  gold: getElement<HTMLElement>('#gold'),
  lives: getElement<HTMLElement>('#lives'),
  wave: getElement<HTMLElement>('#wave'),
  message: getElement<HTMLElement>('#message'),
  towerButton: getElement<HTMLButtonElement>('#tower-button'),
  waveButton: getElement<HTMLButtonElement>('#wave-button'),
  selectionHelp: getElement<HTMLElement>('#selection-help'),
  resetButton: getElement<HTMLButtonElement>('#reset-button'),
};

function getElement<T extends HTMLElement>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Sivulta puuttuu elementti: ${selector}`);
  return element;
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
    context.beginPath();
    context.arc(tower.x, tower.y, 18, 0, Math.PI * 2);
    context.fillStyle = '#182e2b';
    context.fill();
    context.strokeStyle = '#9ce3b7';
    context.lineWidth = 3;
    context.stroke();
    context.fillStyle = '#9ce3b7';
    context.font = 'bold 20px sans-serif';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText('✦', tower.x, tower.y);
  }
  for (const projectile of projectiles) {
    context.beginPath();
    context.arc(projectile.x, projectile.y, 5, 0, Math.PI * 2);
    context.fillStyle = '#ffe08a';
    context.fill();
  }
  for (const enemy of enemies) {
    context.beginPath();
    context.arc(enemy.x, enemy.y, 11, 0, Math.PI * 2);
    context.fillStyle = '#e47768';
    context.fill();
    context.fillStyle = '#542d2c';
    context.fillRect(enemy.x - 10, enemy.y - 17, 20, 3);
    context.fillStyle = '#a8ed9d';
    context.fillRect(enemy.x - 10, enemy.y - 17, 20 * Math.max(0, enemy.hp / enemy.maxHp), 3);
  }

  if (isPlacingTower && mouseCell) {
    context.beginPath();
    context.arc(mouseCell.x * CELL_SIZE + 25, mouseCell.y * CELL_SIZE + 25, 18, 0, Math.PI * 2);
    context.fillStyle = '#9ce3b744';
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
  if (isWaveRunning || isGameOver) return;
  wave += 1;
  enemiesToSpawn = 5 + wave * 2;
  spawnTimer = 0;
  isWaveRunning = true;
  setMessage(`Aalto ${wave} lähestyy!`);
  updateUi();
}

function spawnEnemy(): void {
  const start = pathInPixels[0];
  if (!start) return;
  const health = 2 + Math.floor((wave - 1) / 2);
  enemies.push({ ...start, segment: 1, progress: 0, hp: health, maxHp: health, speed: 42 + wave * 3 });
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
    tower.cooldown -= deltaTime;
    if (tower.cooldown > 0) continue;
    const target = enemies.find((enemy) => Math.hypot(enemy.x - tower.x, enemy.y - tower.y) < TOWER_RANGE);
    if (!target) continue;
    projectiles.push({ x: tower.x, y: tower.y, target, damage: 1, speed: 260 });
    tower.cooldown = 0.65;
  }
}

function updateProjectiles(deltaTime: number): void {
  for (const projectile of projectiles) {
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
      gold += 12;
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
      gold += 20;
      setMessage(`Aalto ${wave} torjuttu! Sait 20 bonuskolikkoa.`);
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

ui.towerButton.addEventListener('click', () => {
  if (isGameOver) return;
  isPlacingTower = !isPlacingTower;
  ui.towerButton.classList.toggle('selected', isPlacingTower);
  ui.selectionHelp.textContent = isPlacingTower
    ? `Klikkaa ruutua, johon haluat rakentaa. Hinta ${TOWER_COST} kolikkoa.`
    : 'Valitse torni ja klikkaa tyhjää ruutua polun vierestä.';
  setMessage(isPlacingTower ? 'Valitse tornille paikka.' : 'Rakenna puolustuksesi ja aloita aalto.');
});

canvas.addEventListener('mousemove', (event: MouseEvent) => {
  const bounds = canvas.getBoundingClientRect();
  mouseCell = {
    x: Math.floor(((event.clientX - bounds.left) * canvas.width / bounds.width) / CELL_SIZE),
    y: Math.floor(((event.clientY - bounds.top) * canvas.height / bounds.height) / CELL_SIZE),
  };
});
canvas.addEventListener('mouseleave', () => { mouseCell = null; });
canvas.addEventListener('click', () => {
  if (!isPlacingTower || !mouseCell) return;
  const { x, y } = mouseCell;
  const center = { x: x * CELL_SIZE + CELL_SIZE / 2, y: y * CELL_SIZE + CELL_SIZE / 2 };
  if (x < 0 || x >= canvas.width / CELL_SIZE || y < 0 || y >= canvas.height / CELL_SIZE || isPathCell(x, y)) {
    setMessage('Tornia ei voi rakentaa polun päälle.');
    return;
  }
  if (towers.some((tower) => Math.hypot(tower.x - center.x, tower.y - center.y) < CELL_SIZE)) {
    setMessage('Tässä on jo torni.');
    return;
  }
  if (gold < TOWER_COST) {
    setMessage('Kolikot eivät riitä torniin.');
    return;
  }
  gold -= TOWER_COST;
  towers.push({ ...center, cooldown: 0 });
  setMessage('Torni rakennettu!');
  updateUi();
});

ui.waveButton.addEventListener('click', startWave);
ui.resetButton.addEventListener('click', () => {
  enemies = [];
  projectiles = [];
  towers.length = 0;
  gold = 100;
  lives = 10;
  wave = 0;
  isWaveRunning = false;
  isGameOver = false;
  isPlacingTower = false;
  ui.towerButton.classList.remove('selected');
  ui.selectionHelp.textContent = 'Valitse torni ja klikkaa tyhjää ruutua polun vierestä.';
  setMessage('Rakenna puolustuksesi ja aloita aalto.');
  updateUi();
});

updateUi();
requestAnimationFrame(frame);
