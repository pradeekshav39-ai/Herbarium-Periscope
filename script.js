
"use strict";

// ==========================================
// HERBARIUM PERISCOPE - COMPLETE GAME SCRIPT
// ==========================================

const canvas = document.getElementById("gameCanvas");
const ctx = canvas ? canvas.getContext("2d") : null;

if (!canvas || !ctx) {
    console.error("Game canvas not found. Check the ID: gameCanvas");
} else {

    // ---------- HTML ELEMENTS ----------

    const scoreEl = document.getElementById("score");
    const levelEl = document.getElementById("level");
    const timerEl = document.getElementById("timer");
    const livesEl = document.getElementById("lives");
    const levelTitleEl = document.getElementById("levelTitle");

    const overlay = document.getElementById("overlay");
    const overlayIcon = document.getElementById("overlayIcon");
    const overlayTitle = document.getElementById("overlayTitle");
    const overlayText = document.getElementById("overlayText");
    const startBtn = document.getElementById("startBtn");

    const pauseBtn = document.getElementById("pauseBtn");
    const soundBtn = document.getElementById("soundBtn");
    const gameMessage = document.getElementById("gameMessage");

    const collectionCount = document.getElementById("collectionCount");
    const flowerList = document.getElementById("flowerList");
    const bestScoreEl = document.getElementById("bestScore");

    // ---------- GAME SETTINGS ----------

    const PLAYER_SIZE = 22;
    const PLAYER_SPEED = 230;
    const FLOWER_SIZE = 13;
    const BEST_SCORE_KEY = "herbariumBestScore";

    const flowers = [
        { name: "Cherry Blossom", color: "#ff8fb1", emoji: "🌸" },
        { name: "Sunflower", color: "#ffd447", emoji: "🌻" },
        { name: "Tulip", color: "#ff6b81", emoji: "🌷" },
        { name: "Hibiscus", color: "#ff5555", emoji: "🌺" },
        { name: "Lavender", color: "#b69cff", emoji: "🪻" }
    ];

    const levelNames = [
        "The Green Meadow",
        "The Flower Garden",
        "The Secret Forest",
        "The Blossom Valley",
        "The Magical Herbarium"
    ];

    // ---------- GAME VARIABLES ----------

    let player = {
        x: canvas.width / 2,
        y: canvas.height / 2,
        size: PLAYER_SIZE
    };

    let collectibles = [];
    let obstacles = [];

    let score = 0;
    let level = 1;
    let lives = 3;
    let timeLeft = 60;

    let collected = [];
    let running = false;
    let paused = false;
    let soundOn = true;

    let animationId = null;
    let lastTime = 0;
    let timerAccumulator = 0;
    let invincible = 0;

    let keys = {};
    let audioContext = null;

    // ---------- HELPER FUNCTIONS ----------

    function randomPosition(padding = 35) {
        return {
            x: padding + Math.random() * (canvas.width - padding * 2),
            y: padding + Math.random() * (canvas.height - padding * 2)
        };
    }

    function showMessage(message) {
        if (!gameMessage) return;

        gameMessage.textContent = message;
        gameMessage.style.opacity = "1";

        clearTimeout(showMessage.timeout);

        showMessage.timeout = setTimeout(() => {
            gameMessage.style.opacity = "0";
        }, 1800);
    }

    function resetPlayer() {
        player.x = canvas.width / 2;
        player.y = canvas.height / 2;
    }

    // ---------- CREATE GAME OBJECTS ----------

    function createCollectibles() {
        collectibles = [];

        const count = 5 + level;

        for (let i = 0; i < count; i++) {
            const position = randomPosition();

            collectibles.push({
                x: position.x,
                y: position.y,
                flower: flowers[(i + level - 1) % flowers.length],
                collected: false
            });
        }
    }

    function createObstacles() {
        obstacles = [];

        const count = Math.min(level + 1, 8);

        for (let i = 0; i < count; i++) {
            const position = randomPosition(50);

            obstacles.push({
                x: position.x,
                y: position.y,
                radius: 15 + Math.random() * 8,
                speedX: (Math.random() - 0.5) * 65,
                speedY: (Math.random() - 0.5) * 65
            });
        }
    }

    // ---------- DRAW BACKGROUND ----------

    function drawBackground() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = "#eaf5df";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Background dots
        for (let i = 0; i < 45; i++) {
            const x = (i * 83) % canvas.width;
            const y = (i * 127) % canvas.height;

            ctx.beginPath();
            ctx.arc(x, y, 2, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(82, 130, 76, 0.12)";
            ctx.fill();
        }

        // Decorative grass
        for (let i = 0; i < canvas.width; i += 45) {
            ctx.beginPath();
            ctx.moveTo(i, canvas.height);
            ctx.lineTo(i + 8, canvas.height - 12);
            ctx.lineTo(i + 15, canvas.height);
            ctx.fillStyle = "rgba(90, 145, 75, 0.15)";
            ctx.fill();
        }
    }

    // ---------- DRAW PLAYER ----------

    function drawPlayer() {
        if (invincible > 0 && Math.floor(invincible * 10) % 2 === 0) {
            return;
        }

        ctx.save();

        ctx.shadowColor = "rgba(40, 90, 45, 0.3)";
        ctx.shadowBlur = 12;

        ctx.beginPath();
        ctx.arc(player.x, player.y, PLAYER_SIZE, 0, Math.PI * 2);
        ctx.fillStyle = "#397a45";
        ctx.fill();

        ctx.shadowBlur = 0;

        ctx.beginPath();
        ctx.arc(player.x, player.y, 14, 0, Math.PI * 2);
        ctx.fillStyle = "#ffffff";
        ctx.fill();

        ctx.font = "23px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("🌿", player.x, player.y);

        ctx.restore();
    }

    // ---------- DRAW FLOWERS ----------

    function drawCollectibles() {
        collectibles.forEach(item => {
            if (item.collected) return;

            ctx.save();

            ctx.shadowColor = item.flower.color;
            ctx.shadowBlur = 12;

            ctx.beginPath();
            ctx.arc(item.x, item.y, FLOWER_SIZE + 5, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(255,255,255,0.7)";
            ctx.fill();

            ctx.shadowBlur = 0;
            ctx.font = "25px Arial";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(item.flower.emoji, item.x, item.y);

            ctx.restore();
        });
    }

    // ---------- DRAW OBSTACLES ----------

    function drawObstacles() {
        obstacles.forEach(obstacle => {
            ctx.save();

            ctx.beginPath();
            ctx.arc(
                obstacle.x,
                obstacle.y,
                obstacle.radius,
                0,
                Math.PI * 2
            );

            ctx.fillStyle = "#8b6b50";
            ctx.fill();

            ctx.strokeStyle = "#684b37";
            ctx.lineWidth = 3;
            ctx.stroke();

            ctx.font = "18px Arial";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText("🍂", obstacle.x, obstacle.y);

            ctx.restore();
        });
    }

    // ---------- DRAW COMPLETE SCENE ----------

    function drawScene() {
        drawBackground();
        drawCollectibles();
        drawObstacles();
        drawPlayer();
    }

    // ---------- SOUND ----------

    function playSound(frequency = 500) {
        if (!soundOn) return;

        try {
            const AudioContextClass =
                window.AudioContext || window.webkitAudioContext;

            if (!AudioContextClass) return;

            if (!audioContext) {
                audioContext = new AudioContextClass();
            }

            if (audioContext.state === "suspended") {
                audioContext.resume();
            }

            const oscillator = audioContext.createOscillator();
            const gain = audioContext.createGain();

            oscillator.connect(gain);
            gain.connect(audioContext.destination);

            oscillator.frequency.value = frequency;
            oscillator.type = "sine";

            gain.gain.setValueAtTime(0.12, audioContext.currentTime);
            gain.gain.exponentialRampToValueAtTime(
                0.001,
                audioContext.currentTime + 0.18
            );

            oscillator.start();
            oscillator.stop(audioContext.currentTime + 0.18);

        } catch (error) {
            console.warn("Sound could not be played:", error);
        }
    }

    // ---------- UPDATE SCORE AND STATS ----------

    function updateStats() {
        if (scoreEl) scoreEl.textContent = score;
        if (levelEl) levelEl.textContent = level;
        if (timerEl) timerEl.textContent = timeLeft;

        if (livesEl) {
            livesEl.textContent = "❤️".repeat(Math.max(0, lives));
        }

        if (levelTitleEl) {
            levelTitleEl.textContent =
                levelNames[(level - 1) % levelNames.length];
        }

        const bestScore = Number(
            localStorage.getItem(BEST_SCORE_KEY) || 0
        );

        if (bestScoreEl) {
            bestScoreEl.textContent = bestScore;
        }

        if (timerEl) {
            timerEl.style.color =
                timeLeft <= 10 ? "#e34b4b" : "";
        }
    }

    // ---------- UPDATE COLLECTION ----------

    function updateCollection() {
        if (collectionCount) {
            collectionCount.textContent =
                `${collected.length}/${flowers.length}`;
        }

        if (!flowerList) return;

        flowerList.innerHTML = "";

        flowers.forEach(flower => {
            const isCollected = collected.includes(flower.name);

            const item = document.createElement("div");
            item.className = isCollected
                ? "flower-item collected"
                : "flower-item";

            item.textContent = isCollected
                ? `${flower.emoji} ${flower.name}`
                : `🔒 ${flower.name}`;

            flowerList.appendChild(item);
        });
    }

    // ---------- OVERLAY ----------

    function showOverlay(icon, title, message, buttonText) {
        if (overlayIcon) overlayIcon.textContent = icon;
        if (overlayTitle) overlayTitle.textContent = title;
        if (overlayText) overlayText.textContent = message;
        if (startBtn) startBtn.textContent = buttonText;

        if (overlay) {
            overlay.classList.remove("hidden");
        }
    }

    function hideOverlay() {
        if (overlay) {
            overlay.classList.add("hidden");
        }
    }

    // ---------- START GAME ----------

    function startGame() {
        if (animationId !== null) {
            cancelAnimationFrame(animationId);
        }

        score = 0;
        level = 1;
        lives = 3;
        timeLeft = 60;

        collected = [];
        keys = {};

        timerAccumulator = 0;
        invincible = 0;

        paused = false;
        running = true;

        resetPlayer();
        createCollectibles();
        createObstacles();

        updateStats();
        updateCollection();

        if (pauseBtn) {
            pauseBtn.textContent = "Ⅱ Pause";
        }

        hideOverlay();
        showMessage("🌱 Collect all the flowers!");

        playSound(550);

        lastTime = performance.now();
        animationId = requestAnimationFrame(gameLoop);
    }

    // ---------- START NEXT LEVEL ----------

    function beginLevel() {
        if (animationId !== null) {
            cancelAnimationFrame(animationId);
        }

        running = true;
        paused = false;

        timerAccumulator = 0;
        invincible = 0;
        keys = {};

        resetPlayer();
        createCollectibles();
        createObstacles();

        updateStats();
        updateCollection();

        if (pauseBtn) {
            pauseBtn.textContent = "Ⅱ Pause";
        }

        hideOverlay();
        showMessage(`🌼 Level ${level} started!`);

        lastTime = performance.now();
        animationId = requestAnimationFrame(gameLoop);
    }

    // ---------- PLAYER MOVEMENT ----------

    function movePlayer(dt) {
        let dx = 0;
        let dy = 0;

        if (keys.arrowleft || keys.a) dx -= 1;
        if (keys.arrowright || keys.d) dx += 1;
        if (keys.arrowup || keys.w) dy -= 1;
        if (keys.arrowdown || keys.s) dy += 1;

        // Diagonal movement correction
        if (dx !== 0 && dy !== 0) {
            dx *= 0.7071;
            dy *= 0.7071;
        }

        player.x += dx * PLAYER_SPEED * dt;
        player.y += dy * PLAYER_SPEED * dt;

        // Keep player inside canvas
        player.x = Math.max(
            PLAYER_SIZE,
            Math.min(canvas.width - PLAYER_SIZE, player.x)
        );

        player.y = Math.max(
            PLAYER_SIZE,
            Math.min(canvas.height - PLAYER_SIZE, player.y)
        );
    }

    // ---------- MOVE OBSTACLES ----------

    function updateObstacles(dt) {
        obstacles.forEach(obstacle => {
            obstacle.x += obstacle.speedX * dt;
            obstacle.y += obstacle.speedY * dt;

            if (
                obstacle.x < obstacle.radius ||
                obstacle.x > canvas.width - obstacle.radius
            ) {
                obstacle.speedX *= -1;
            }

            if (
                obstacle.y < obstacle.radius ||
                obstacle.y > canvas.height - obstacle.radius
            ) {
                obstacle.speedY *= -1;
            }
        });
    }

    // ---------- CHECK COLLISIONS ----------

    function checkCollisions() {

        // Flower collection
        collectibles.forEach(item => {
            if (item.collected) return;

            const distance = Math.hypot(
                player.x - item.x,
                player.y - item.y
            );

            if (distance < PLAYER_SIZE + FLOWER_SIZE) {
                item.collected = true;

                score += 10;

                if (!collected.includes(item.flower.name)) {
                    collected.push(item.flower.name);
                }

                updateStats();
                updateCollection();

                playSound(700);
                showMessage(`${item.flower.emoji} ${item.flower.name} collected!`);

                if (score > 0 && score % 50 === 0) {
                    showMessage("✨ Great job! Bonus milestone reached!");
                }
            }
        });

        // Obstacle collision
        obstacles.forEach(obstacle => {
            const distance = Math.hypot(
                player.x - obstacle.x,
                player.y - obstacle.y
            );

            if (
                distance < PLAYER_SIZE + obstacle.radius &&
                invincible <= 0
            ) {
                lives--;
                invincible = 1.2;

                updateStats();
                playSound(180);

                showMessage("🍂 Watch out! You lost a life!");

                if (lives <= 0) {
                    endGame("No lives remaining!");
                }
            }
        });
    }

    // ---------- CHECK LEVEL COMPLETION ----------

    function checkLevelComplete() {
        const allCollected = collectibles.every(item => item.collected);

        if (allCollected) {
            score += 25;
            level++;

            updateStats();

            playSound(850);

            if (level > 5) {
                endGame("You completed the Herbarium adventure!");
                return true;
            }

            showMessage("🌸 Level completed! +25 bonus points");

            beginLevel();
            return true;
        }

        return false;
    }

    // ---------- END GAME ----------

    function endGame(message) {
        running = false;
        paused = false;
        keys = {};

        if (animationId !== null) {
            cancelAnimationFrame(animationId);
            animationId = null;
        }

        const previousBest = Number(
            localStorage.getItem(BEST_SCORE_KEY) || 0
        );

        if (score > previousBest) {
            localStorage.setItem(BEST_SCORE_KEY, String(score));
        }

        updateStats();

        showOverlay(
            "🌿",
            "Adventure Complete!",
            `${message} Your final score is ${score}.`,
            "Play Again"
        );

        if (pauseBtn) {
            pauseBtn.textContent = "Ⅱ Pause";
        }

        playSound(350);
    }

    // ---------- PAUSE AND RESUME ----------

    function togglePause() {
        if (!running) return;

        paused = !paused;

        if (paused) {
            keys = {};

            if (animationId !== null) {
                cancelAnimationFrame(animationId);
                animationId = null;
            }

            if (pauseBtn) {
                pauseBtn.textContent = "▶ Resume";
            }

            showOverlay(
                "⏸️",
                "Game Paused",
                "Take a short break. Your garden is waiting!",
                "Resume Adventure"
            );

        } else {
            hideOverlay();

            if (pauseBtn) {
                pauseBtn.textContent = "Ⅱ Pause";
            }

            lastTime = performance.now();
            animationId = requestAnimationFrame(gameLoop);
        }
    }

    // ---------- MAIN GAME LOOP ----------

    function gameLoop(timestamp) {
        if (!running || paused) return;

        const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
        lastTime = timestamp;

        movePlayer(dt);
        updateObstacles(dt);

        if (invincible > 0) {
            invincible = Math.max(0, invincible - dt);
        }

        checkCollisions();

        if (!running) return;

        // Countdown timer
        timerAccumulator += dt;

        if (timerAccumulator >= 1) {
            const elapsedSeconds = Math.floor(timerAccumulator);

            timeLeft = Math.max(0, timeLeft - elapsedSeconds);
            timerAccumulator -= elapsedSeconds;

            updateStats();

            if (timeLeft <= 0) {
                endGame("Time is up!");
                return;
            }
        }

        drawScene();

        const currentLevel = level;

        checkLevelComplete();

        // A new level starts its own animation loop.
        if (!running || paused || level !== currentLevel) {
            return;
        }

        animationId = requestAnimationFrame(gameLoop);
    }

    // ---------- KEYBOARD CONTROLS ----------

    document.addEventListener("keydown", event => {
        const key = event.key.toLowerCase();

        if (
            ["arrowup", "arrowdown", "arrowleft", "arrowright", " "]
                .includes(key)
        ) {
            event.preventDefault();
        }

        if (key === "escape" || key === "p") {
            if (!event.repeat) {
                togglePause();
            }
            return;
        }

        keys[key] = true;
    });

    document.addEventListener("keyup", event => {
        keys[event.key.toLowerCase()] = false;
    });

    window.addEventListener("blur", () => {
        keys = {};
    });

    // ---------- START BUTTON ----------

    if (startBtn) {
        startBtn.addEventListener("click", () => {
            if (running && paused) {
                togglePause();
            } else {
                startGame();
            }
        });
    }

    // ---------- PAUSE BUTTON ----------

    if (pauseBtn) {
        pauseBtn.addEventListener("click", () => {
            togglePause();
        });
    }

    // ---------- SOUND BUTTON ----------

    if (soundBtn) {
        soundBtn.addEventListener("click", () => {
            soundOn = !soundOn;

            soundBtn.textContent = soundOn
                ? "🔊 Sound On"
                : "🔇 Sound Off";

            if (soundOn) {
                playSound(550);
            }
        });
    }

    // ---------- MOBILE MOVEMENT BUTTONS ----------

    const mobileButtons = document.querySelectorAll("[data-dir]");

    const directionKeys = {
        up: "arrowup",
        down: "arrowdown",
        left: "arrowleft",
        right: "arrowright"
    };

    mobileButtons.forEach(button => {
        const direction = button.dataset.dir;
        const key = directionKeys[direction];

        if (!key) return;

        button.addEventListener("pointerdown", event => {
            event.preventDefault();
            keys[key] = true;

            if (button.setPointerCapture) {
                button.setPointerCapture(event.pointerId);
            }
        });

        const releaseButton = event => {
            event.preventDefault();
            keys[key] = false;
        };

        button.addEventListener("pointerup", releaseButton);
        button.addEventListener("pointercancel", releaseButton);
        button.addEventListener("lostpointercapture", () => {
            keys[key] = false;
        });
        button.addEventListener("contextmenu", event => {
            event.preventDefault();
        });
    });

    // ---------- INITIAL SCREEN ----------

    updateStats();
    updateCollection();
    drawScene();

    showOverlay(
        "🌸",
        "Welcome to Herbarium Periscope",
        "Explore the garden, collect beautiful flowers and complete all five levels!",
        "Start Adventure"
    );

}
