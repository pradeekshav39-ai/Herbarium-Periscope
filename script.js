
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreEl = document.getElementById("score");
const levelEl = document.getElementById("level");
const timerEl = document.getElementById("timer");
const livesEl = document.getElementById("lives");
const overlay = document.getElementById("overlay");

const flowers = [
  { emoji: "🌸", name: "Cherry Blossom" },
  { emoji: "🌼", name: "Sunflower" },
  { emoji: "🌷", name: "Tulip" },
  { emoji: "🌺", name: "Hibiscus" },
  { emoji: "🪻", name: "Lavender" }
];

const levelNames = [
  "The Green Beginning",
  "Whispering Woods",
  "The Hidden Garden",
  "Mystic Meadow",
  "The Ancient Forest"
];

let player, collectibles, obstacles;
let score = 0;
let level = 1;
let lives = 3;
let timeLeft = 60;
let collected = [];
let running = false;
let paused = false;
let soundOn = true;
let animationId;
let lastTime = 0;
let spawnCount = 5;
let invincible = 0;
let audioContext;

const keys = {};
const bestKey = "herbariumBestScore";

function resetPlayer() {
  player = { x: 80, y: 250, size: 22, speed: 230 };
}

function randomPosition() {
  return {
    x: 90 + Math.random() * 730,
    y: 55 + Math.random() * 390
  };
}

function createCollectibles() {
  collectibles = [];
  for (let i = 0; i < spawnCount; i++) {
    const p = randomPosition();
    collectibles.push({
      ...p,
      type: (i + level - 1) % flowers.length,
      collected: false
    });
  }
}

function createObstacles() {
  obstacles = [];
  for (let i = 0; i < level + 1; i++) {
    const p = randomPosition();
    obstacles.push({
      ...p,
      size: 18,
      vx: (Math.random() > .5 ? 1 : -1) * (45 + level * 12),
      vy: (Math.random() > .5 ? 1 : -1) * (35 + level * 8)
    });
  }
}

function drawBackground() {
  const gradient = ctx.createLinearGradient(0, 0, 900, 500);
  gradient.addColorStop(0, "#163e2b");
  gradient.addColorStop(1, "#244b32");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 900, 500);

  ctx.strokeStyle = "rgba(195,230,160,.07)";
  ctx.lineWidth = 1;

  for (let x = 0; x < 900; x += 45) {
    for (let y = 0; y < 500; y += 45) {
      ctx.beginPath();
      ctx.arc(x, y, 2, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  for (let i = 0; i < 35; i++) {
    const x = (i * 137) % 900;
    const y = (i * 83) % 500;
    ctx.fillStyle = "rgba(151,204,119,.16)";
    ctx.beginPath();
    ctx.arc(x, y, 4 + (i % 4), 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPlayer() {
  ctx.save();
  ctx.translate(player.x, player.y);

  ctx.fillStyle = "rgba(0,0,0,.25)";
  ctx.beginPath();
  ctx.ellipse(0, 15, 17, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#d5e8b0";
  ctx.beginPath();
  ctx.arc(0, 0, player.size, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#315e3c";
  ctx.beginPath();
  ctx.arc(0, 0, 15, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#b8e18c";
  ctx.fillRect(-5, -20, 10, 24);
  ctx.fillRect(-10, -13, 20, 7);

  if (invincible > 0) {
  ctx.strokeStyle = "#ffe18a";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 29, 0, Math.PI * 2);
  ctx.stroke();
}

  ctx.restore();
}

function drawCollectibles() {
  collectibles.forEach(f => {
    if (f.collected) return;

    ctx.save();
    ctx.shadowColor = "#d4f5a5";
    ctx.shadowBlur = 16;
    ctx.font = "30px serif";
    ctx.textAlign = "center";
    ctx.fillText(flowers[f.type].emoji, f.x, f.y);
    ctx.restore();
  });
}


function drawObstacles() {
  obstacles.forEach(o => {
    ctx.save();

    ctx.shadowColor = "rgba(255, 100, 90, 0.5)";
    ctx.shadowBlur = 12;
    ctx.font = "32px serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("🌵", o.x, o.y);

    ctx.restore();
  });
}

}

function drawScene() {
  drawBackground();
  drawCollectibles();
  drawObstacles();
  drawPlayer();
}

function playSound(frequency = 550) {
  if (!soundOn) return;

  try {
    audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audioContext.state === "suspended") audioContext.resume();

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(.08, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001, audioContext.currentTime + .15);

    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + .15);
  } catch (error) {
    console.warn("Audio unavailable", error);
  }
}


function updateStats() {
  scoreEl.textContent = score;
  levelEl.textContent = `${level} / 5`;
  timerEl.textContent = timeLeft;
  livesEl.textContent =
    "❤️".repeat(lives) + "🖤".repeat(3 - lives);

  const bestScoreElement = document.getElementById("bestScore");

  if (bestScoreElement) {
    bestScoreElement.textContent =
      localStorage.getItem(bestKey) || 0;
  }

  document.getElementById("levelTitle").textContent =
    levelNames[level - 1];
}


function updateCollection() {
  document.getElementById("collectionCount").textContent =
    `${collected.length} / 5 collected`;

  document.getElementById("flowerList").innerHTML = flowers.map((f, i) => `
    <div class="flower-item ${collected.includes(i) ? "unlocked" : ""}">
      ${collected.includes(i) ? f.emoji : "🔒"}
      <span>${f.name}</span>
    </div>
  `).join("");
}

function showOverlay(title, message, icon, buttonText) {
  document.getElementById("overlayTitle").textContent = title;
  document.getElementById("overlayText").textContent = message;
  document.getElementById("overlayIcon").textContent = icon;
  document.getElementById("startBtn").textContent = buttonText;
  overlay.classList.remove("hidden");
}

function hideOverlay() {
  overlay.classList.add("hidden");
}

function startGame() {
  cancelAnimationFrame(animationId);
  score = 0;
  level = 1;
  lives = 3;
  timeLeft = 60;
  collected = [];
  invincible = 0;
  spawnCount = 5;
  beginLevel();
}

function beginLevel() {
  resetPlayer();
  createCollectibles();
  createObstacles();
  updateStats();
  updateCollection();
  running = true;
  paused = false;
  lastTime = performance.now();
  hideOverlay();
  document.getElementById("pauseBtn").textContent = "Ⅱ Pause";
  animationId = requestAnimationFrame(gameLoop);
}

function movePlayer(dt) {
  let dx = 0;
  let dy = 0;

  if (keys.ArrowLeft || keys.a) dx--;
  if (keys.ArrowRight || keys.d) dx++;
  if (keys.ArrowUp || keys.w) dy--;
  if (keys.ArrowDown || keys.s) dy++;

  if (dx && dy) {
    dx *= Math.SQRT1_2;
    dy *= Math.SQRT1_2;
  }

  player.x += dx * player.speed * dt;
  player.y += dy * player.speed * dt;

 const previousX = player.x;
const previousY = player.y;

player.x = Math.max(25, Math.min(875, player.x));
player.y = Math.max(25, Math.min(475, player.y));

if (player.x !== previousX || player.y !== previousY) {
  player.x = Math.max(25, Math.min(875, player.x));
  player.y = Math.max(25, Math.min(475, player.y));
}
}

function updateObstacles(dt) {
  obstacles.forEach(o => {
    o.x += o.vx * dt;
    o.y += o.vy * dt;

    if (o.x < 25 || o.x > 875) o.vx *= -1;
    if (o.y < 25 || o.y > 475) o.vy *= -1;
  });
}

function checkCollisions() {
  collectibles.forEach(f => {
    if (f.collected) return;

    const distance = Math.hypot(player.x - f.x, player.y - f.y);

    if (distance < 35) {
      f.collected = true;
      score += 10;
      if (score > 0 && score % 50 === 0) {
  document.getElementById("gameMessage").textContent =
    "Amazing! You reached a score milestone!";
}
      document.getElementById("gameMessage").textContent =
  `You discovered ${flowers[f.type].name}!`;
      const flowerIndex = f.type;
      if (!collected.includes(flowerIndex)) collected.push(flowerIndex);
      playSound(650);
      updateStats();
      updateCollection();
    }
  });

  if (invincible > 0) return;

  for (const o of obstacles) {
    if (Math.hypot(player.x - o.x, player.y - o.y) < 35) {
      lives--;
      invincible = 1.2;
      playSound(180);
      updateStats();

      if (lives <= 0) endGame(false);
      break;
    }
  }
}

function checkLevelComplete() {
  if (collectibles.every(f => f.collected)) {
    score += 50;
    playSound(800);

    if (level >= 5) {
      endGame(true);
    } else {
      level++;
spawnCount = 5 + level;

document.getElementById("gameMessage").textContent =
  `Welcome to Level ${level}! Discover more flowers.`;
      document.getElementById("gameMessage").textContent =
        "Excellent! A new area awaits.";
      beginLevel();
    }
  }
}

function endGame(won) {
  running = false;
  cancelAnimationFrame(animationId);

  
const previousBest = Number(localStorage.getItem(bestKey) || 0);
const best = Math.max(score, previousBest);

localStorage.setItem(bestKey, String(best));

const bestScoreElement = document.getElementById("bestScore");

if (bestScoreElement) {
  bestScoreElement.textContent = best;
}


  showOverlay(
    won ? "Botanical Master!" : "Adventure Over",
    `Your score: ${score} | Best score: ${best}`,
    won ? "🏆" : "🌱",
    "Play Again"
  );
}

function gameLoop(timestamp) {
  if (!running || paused) return;

  
const dt = Math.min((timestamp - lastTime) / 1000, .04);
lastTime = timestamp;

if (timeLeft <= 10) {
  timerEl.style.color = "#ff7777";
} else {
  timerEl.style.color = "var(--green)";
}


  movePlayer(dt);
  updateObstacles(dt);
  checkCollisions();
  checkLevelComplete();

  if (!running) return;

  if (invincible > 0) invincible -= dt;

  drawScene();
  animationId = requestAnimationFrame(gameLoop);
}

function togglePause() {
  if (!running) return;

  paused = !paused;

  if (paused) {
    cancelAnimationFrame(animationId);
    document.getElementById("pauseBtn").textContent = "▶ Resume";
    showOverlay("Adventure Paused", "Take a breath, explorer.", "⏸️", "Resume Adventure");
  } else {
    hideOverlay();
    document.getElementById("pauseBtn").textContent = "Ⅱ Pause";
    lastTime = performance.now();
    animationId = requestAnimationFrame(gameLoop);
  }
}

document.addEventListener("keydown", e => {
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
    e.preventDefault();
  }

  keys[e.key] = true;

  if (e.key === "Escape" || e.key.toLowerCase() === "p") {
    togglePause();
  }
});

document.addEventListener("keyup", e => {
  keys[e.key] = false;
});

document.querySelectorAll(".mobile-controls button").forEach(button => {
  const direction = button.dataset.dir;
  const keyMap = {
    up: "ArrowUp",
    down: "ArrowDown",
    left: "ArrowLeft",
    right: "ArrowRight"
  };

  const key = keyMap[direction];

  button.addEventListener("pointerdown", e => {
    e.preventDefault();
    keys[key] = true;
  });

  ["pointerup", "pointerleave", "pointercancel"].forEach(event => {
    button.addEventListener(event, () => keys[key] = false);
  });
});

document.getElementById("startBtn").addEventListener("click", () => {
  if (paused) {
    togglePause();
  } else {
    startGame();
  }
});

document.getElementById("pauseBtn").addEventListener("click", togglePause);

document.getElementById("soundBtn").addEventListener("click", () => {
  soundOn = !soundOn;
  document.getElementById("soundBtn").textContent = soundOn ? "🔊" : "🔇";
});

updateStats();
updateCollection();
drawBackground();
drawPlayer();


document.addEventListener("keydown", e => {
  const key = e.key.toLowerCase();

  const allowedKeys = [
    "arrowup", "arrowdown", "arrowleft", "arrowright",
    "w", "a", "s", "d", "p", "escape"
  ];

  if (allowedKeys.includes(key)) {
    e.preventDefault();
  }

  keys[key] = true;

  if (!e.repeat && (key === "escape" || key === "p")) {
    togglePause();
  }
});

document.addEventListener("keyup", e => {
  keys[e.key.toLowerCase()] = false;
});
