// ======================================================
// HERBARIUM PERISCOPE
// G0787
// FULL POLISHED VERSION
// ======================================================

const canvas =
    document.getElementById("gameCanvas");

const ctx =
    canvas.getContext("2d");


// ======================================================
// HUD ELEMENTS
// ======================================================

const levelText =
    document.getElementById("levelText");

const scoreText =
    document.getElementById("scoreText");

const livesText =
    document.getElementById("livesText");

const timeText =
    document.getElementById("timeText");

const objectiveText =
    document.getElementById("objectiveText");

const statusText =
    document.getElementById("statusText");


// ======================================================
// OVERLAYS
// ======================================================

const levelIntro =
    document.getElementById("levelIntro");

const resultOverlay =
    document.getElementById("resultOverlay");

const introIcon =
    document.getElementById("introIcon");

const introTitle =
    document.getElementById("introTitle");

const introDescription =
    document.getElementById("introDescription");

const resultIcon =
    document.getElementById("resultIcon");

const resultTitle =
    document.getElementById("resultTitle");

const resultMessage =
    document.getElementById("resultMessage");

const resultScore =
    document.getElementById("resultScore");

const resultLives =
    document.getElementById("resultLives");

const resultTime =
    document.getElementById("resultTime");


// ======================================================
// BUTTONS
// ======================================================

const startLevelBtn =
    document.getElementById("startLevelBtn");

const nextLevelBtn =
    document.getElementById("nextLevelBtn");

const restartBtn =
    document.getElementById("restartBtn");

const soundBtn =
    document.getElementById("soundBtn");

const leftBtn =
    document.getElementById("leftBtn");

const rightBtn =
    document.getElementById("rightBtn");

const forwardBtn =
    document.getElementById("forwardBtn");

const backBtn =
    document.getElementById("backBtn");


// ======================================================
// GAME STATE
// ======================================================

let currentLevel = 1;

const TOTAL_LEVELS = 5;

let score = 0;

let lives = 3;

let timeLeft = 35;

let levelRunning = false;

let timerInterval = null;

let soundEnabled = true;

let ambientEnabled = true;

let lastFrame =
    performance.now();


// ======================================================
// CRYSTAL STABILITY
// ======================================================

let crystalStability = 100;


// ======================================================
// MOVEMENT TRAIL
// ======================================================

let crystalTrail = [];


// ======================================================
// PARTICLES
// ======================================================

let particles = [];


// ======================================================
// AUDIO
// ======================================================

let audioContext = null;

let ambientOscillator = null;

let ambientGain = null;


function initAudio() {

    if (!audioContext) {

        try {

            audioContext =
                new (
                    window.AudioContext ||
                    window.webkitAudioContext
                )();

        } catch (error) {

            return;

        }

    }

}


// ======================================================
// SOUND EFFECT
// ======================================================

function playSound(
    type
) {

    if (!soundEnabled) {

        return;

    }


    initAudio();


    if (!audioContext) {

        return;

    }


    const oscillator =
        audioContext.createOscillator();

    const gain =
        audioContext.createGain();


    oscillator.connect(
        gain
    );

    gain.connect(
        audioContext.destination
    );


    let frequency = 400;

    let duration = 0.12;


    if (
        type === "click"
    ) {

        frequency = 520;

    }


    if (
        type === "move"
    ) {

        frequency = 300;

    }


    if (
        type === "warning"
    ) {

        frequency = 180;

        duration = 0.22;

    }


    if (
        type === "danger"
    ) {

        frequency = 100;

        duration = 0.35;

    }


    if (
        type === "success"
    ) {

        frequency = 780;

        duration = 0.35;

    }


    oscillator.frequency.value =
        frequency;


    oscillator.type =
        "sine";


    gain.gain.setValueAtTime(
        0.08,
        audioContext.currentTime
    );


    gain.gain.exponentialRampToValueAtTime(
        0.001,
        audioContext.currentTime +
        duration
    );


    oscillator.start();


    oscillator.stop(
        audioContext.currentTime +
        duration
    );

}


// ======================================================
// AMBIENT SOUND
// ======================================================

function toggleAmbient() {

    initAudio();


    if (
        !audioContext
    ) {

        return;

    }


    if (
        ambientEnabled
    ) {

        if (
            ambientOscillator
        ) {

            return;

        }


        ambientOscillator =
            audioContext.createOscillator();

        ambientGain =
            audioContext.createGain();


        ambientOscillator.type =
            "sine";


        ambientOscillator.frequency.value =
            110;


        ambientGain.gain.value =
            0.015;


        ambientOscillator.connect(
            ambientGain
        );


        ambientGain.connect(
            audioContext.destination
        );


        ambientOscillator.start();

    }

    else {

        if (
            ambientOscillator
        ) {

            try {

                ambientOscillator.stop();

            } catch (error) {}

            ambientOscillator = null;

        }

    }

}


// ======================================================
// LEVEL DATA
// ======================================================

const levels = {

    1: {

        title:
            "Level 1 — Periscope Alignment",

        icon:
            "🌸",

        description:
            "Rotate the periscope and align it with the glowing target flower.",

        objective:
            "Align the periscope with the glowing flower.",

        time:
            35

    },


    2: {

        title:
            "Level 2 — Crystal Balance",

        icon:
            "💎",

        description:
            "Tilt the beam and guide the fragile crystal into the safe botanical corridor.",

        objective:
            "Tilt the beam and move the crystal into the green safe corridor.",

        time:
            40

    },


    3: {

        title:
            "Level 3 — Beam Control",

        icon:
            "⚡",

        description:
            "Control the crystal through a moving energy-beam corridor and reach the EXIT.",

        objective:
            "Dodge the moving beams and reach the EXIT.",

        time:
            40

    },


    4: {

        title:
            "Level 4 — Spore Security",

        icon:
            "🌿",

        description:
            "Navigate the conservatory while avoiding patrolling sentries and drifting spores.",

        objective:
            "Reach the EXIT while avoiding sentries and contaminated spore zones.",

        time:
            40

    },


    5: {

        title:
            "Level 5 — Crystal Escape",

        icon:
            "💎",

        description:
            "Use all your skills to transport the fragile crystal through the final conservatory corridor.",

        objective:
            "Move the crystal to the EXIT while avoiding obstacles and contamination.",

        time:
            45

    }

};


// ======================================================
// LEVEL 1 VARIABLES
// ======================================================

let scopeAngle = 0;

let targetAngle = 28;


// ======================================================
// LEVEL 2 VARIABLES
// ======================================================

let beamAngle = 0;

let crystalX = 450;

let crystalY = 300;

let sentryX = 350;

let sentryDirection = 1;


// ======================================================
// LEVEL 3 VARIABLES
// ======================================================

let beamPlayerX = 120;

let beamPlayerY = 250;

let energyBeams = [];

let beamSpawnTimer = 0;

let beamSpeed = 3.2;

let nextBeamWarning = 0;

let beamWarningLane = null;


// ======================================================
// LEVEL 4 VARIABLES
// ======================================================

let securityPlayerX = 100;

let securityPlayerY = 250;

let securitySentries = [];

let spores = [];


// ======================================================
// LEVEL 5 VARIABLES
// ======================================================

let crystal = {

    x: 120,

    y: 250,

    size: 18

};


let obstacles = [];


// ======================================================
// START LEVEL
// ======================================================

function startLevel(
    level
) {

    currentLevel =
        level;


    levelRunning =
        false;


    clearInterval(
        timerInterval
    );


    timeLeft =
        levels[level].time;


    crystalStability =
        100;


    crystalTrail =
        [];


    particles =
        [];


    updateHUD();


    levelIntro.classList.remove(
        "hidden"
    );


    resultOverlay.classList.add(
        "hidden"
    );


    introIcon.textContent =
        levels[level].icon;


    introTitle.textContent =
        levels[level].title;


    introDescription.textContent =
        levels[level].description;


    objectiveText.textContent =
        levels[level].objective;


    setStatus(
        "READY",
        "normal"
    );


    // LEVEL 1

    if (
        level === 1
    ) {

        scopeAngle = 0;

        targetAngle = 28;

    }


    // LEVEL 2

    if (
        level === 2
    ) {

        beamAngle = 0;

        crystalX = 450;

        crystalY = 300;

        sentryX = 350;

        sentryDirection = 1;

    }


    // LEVEL 3

    if (
        level === 3
    ) {

        beamPlayerX = 120;

        beamPlayerY = 250;

        energyBeams = [];

        beamSpawnTimer = 0;

        beamSpeed = 3.2;

        nextBeamWarning = 0;

        beamWarningLane = null;


        createInitialBeams();

    }


    // LEVEL 4

    if (
        level === 4
    ) {

        securityPlayerX = 100;

        securityPlayerY = 250;

        createSecuritySentries();

        createSpores();

    }


    // LEVEL 5

    if (
        level === 5
    ) {

        crystal.x = 120;

        crystal.y = 250;

        createObstacles();

        createSpores();

    }

}


// ======================================================
// START BUTTON
// ======================================================

startLevelBtn.addEventListener(
    "click",
    function () {

        levelIntro.classList.add(
            "hidden"
        );


        levelRunning =
            true;


        timeLeft =
            levels[currentLevel].time;


        updateHUD();


        startTimer();


        playSound(
            "click"
        );


        toggleAmbient();


        setStatus(
            "GO!",
            "active"
        );

    }
);


// ======================================================
// TIMER
// ======================================================

function startTimer() {

    clearInterval(
        timerInterval
    );


    timerInterval =
        setInterval(
            function () {

                if (
                    !levelRunning
                ) {

                    return;

                }


                timeLeft--;


                updateHUD();


                if (
                    timeLeft <= 5
                ) {

                    setStatus(
                        "⚠️ TIME RUNNING OUT!",
                        "warning"
                    );

                    playSound(
                        "warning"
                    );

                }


                if (
                    timeLeft <= 0
                ) {

                    clearInterval(
                        timerInterval
                    );


                    levelRunning =
                        false;


                    playSound(
                        "danger"
                    );


                    showLose(
                        "Time ran out. Try the level again."
                    );

                }

            },
            1000
        );

}


// ======================================================
// HUD
// ======================================================

function updateHUD() {

    levelText.textContent =
        currentLevel +
        " / " +
        TOTAL_LEVELS;


    scoreText.textContent =
        score;


    livesText.textContent =
        lives +
        " ❤️";


    timeText.textContent =
        timeLeft;

}


// ======================================================
// STATUS
// ======================================================

function setStatus(
    message,
    type = "normal"
) {

    statusText.textContent =
        message;


    statusText.className =
        "status " +
        type;

}


// ======================================================
// COMPLETE LEVEL
// ======================================================

function completeLevel(
    message
) {

    if (
        !levelRunning
    ) {

        return;

    }


    levelRunning =
        false;


    clearInterval(
        timerInterval
    );


    const timeBonus =
        timeLeft * 5;


    const lifeBonus =
        lives * 20;


    score +=
        100 +
        timeBonus +
        lifeBonus;


    createBurst(
        currentLevel === 3
            ? beamPlayerX
            : crystalX,
        currentLevel === 3
            ? beamPlayerY
            : crystalY
    );


    updateHUD();


    playSound(
        "success"
    );


    resultOverlay.classList.remove(
        "hidden"
    );


    resultIcon.textContent =
        "🎉";


    resultTitle.textContent =
        "Level Complete!";


    resultMessage.textContent =
        message;


    resultScore.textContent =
        score;


    resultLives.textContent =
        lives;


    resultTime.textContent =
        timeLeft;


    if (
        currentLevel <
        TOTAL_LEVELS
    ) {

        nextLevelBtn.textContent =
            "NEXT LEVEL →";

    }

    else {

        nextLevelBtn.textContent =
            "PLAY AGAIN ↻";

    }

}


// ======================================================
// LOSE LIFE
// ======================================================

function loseLife(
    message
) {

    if (
        !levelRunning
    ) {

        return;

    }


    lives--;


    updateHUD();


    playSound(
        "danger"
    );


    setStatus(
        message,
        "danger"
    );


    if (
        lives <= 0
    ) {

        levelRunning =
            false;


        clearInterval(
            timerInterval
        );


        showLose(
            "All lives lost. Restart the level and try again."
        );


        return;

    }


    crystalStability =
        100;

}


// ======================================================
// LOSE SCREEN
// ======================================================

function showLose(
    message
) {

    levelRunning =
        false;


    clearInterval(
        timerInterval
    );


    resultOverlay.classList.remove(
        "hidden"
    );


    resultIcon.textContent =
        "💥";


    resultTitle.textContent =
        "TRY AGAIN";


    resultMessage.textContent =
        message;


    resultScore.textContent =
        score;


    resultLives.textContent =
        lives;


    resultTime.textContent =
        timeLeft;


    nextLevelBtn.textContent =
        "RESTART LEVEL ↻";

}


// ======================================================
// NEXT LEVEL
// ======================================================

nextLevelBtn.addEventListener(
    "click",
    function () {

        resultOverlay.classList.add(
            "hidden"
        );


        if (
            resultTitle.textContent ===
            "TRY AGAIN"
        ) {

            startLevel(
                currentLevel
            );


            return;

        }


        if (
            currentLevel <
            TOTAL_LEVELS
        ) {

            startLevel(
                currentLevel + 1
            );

        }

        else {

            score = 0;

            lives = 3;

            startLevel(1);

        }

    }
);


// ======================================================
// RESTART
// ======================================================

restartBtn.addEventListener(
    "click",
    function () {

        score = 0;

        lives = 3;


        clearInterval(
            timerInterval
        );


        resultOverlay.classList.add(
            "hidden"
        );


        startLevel(1);


        playSound(
            "click"
        );

    }
);


// ======================================================
// SOUND BUTTON
// ======================================================

soundBtn.addEventListener(
    "click",
    function () {

        soundEnabled =
            !soundEnabled;


        if (
            soundEnabled
        ) {

            soundBtn.textContent =
                "🔊 Sound ON";


            playSound(
                "click"
            );

        }

        else {

            soundBtn.textContent =
                "🔇 Sound OFF";

        }

    }
);


// ======================================================
// LEVEL 1
// ======================================================

function drawLevel1() {

    drawBackground();


    drawText(
        "🌸 PERISCOPE ALIGNMENT",
        450,
        38,
        22,
        "#dffff2"
    );


    const targetX = 700;

    const targetY = 250;


    const pulse =
        1 +
        Math.sin(
            performance.now() / 160
        ) * 0.1;


    drawGlow(
        targetX,
        targetY,
        90 * pulse,
        "#ff65c9"
    );


    ctx.font =
        "58px Arial";


    ctx.textAlign =
        "center";


    ctx.textBaseline =
        "middle";


    ctx.fillText(
        "🌸",
        targetX,
        targetY
    );


    drawText(
        "TARGET",
        targetX,
        330,
        14,
        "#ff9bdd"
    );


    const centerX = 450;

    const centerY = 250;

    const length = 180;


    const angle =
        (scopeAngle - 90) *
        Math.PI /
        180;


    const endX =
        centerX +
        Math.cos(angle) *
        length;


    const endY =
        centerY +
        Math.sin(angle) *
        length;


    ctx.save();


    ctx.setLineDash(
        [10, 10]
    );


    ctx.strokeStyle =
        Math.abs(
            scopeAngle -
            targetAngle
        ) <= 3
            ? "#68ffb2"
            : "#ffe36d";


    ctx.lineWidth = 4;


    ctx.beginPath();


    ctx.moveTo(
        centerX,
        centerY
    );


    ctx.lineTo(
        endX,
        endY
    );


    ctx.stroke();


    ctx.restore();


    ctx.save();


    ctx.translate(
        centerX,
        centerY
    );


    ctx.rotate(
        scopeAngle *
        Math.PI /
        180
    );


    ctx.fillStyle =
        "#d6e9e2";


    ctx.fillRect(
        -80,
        -18,
        160,
        36
    );


    ctx.fillStyle =
        "#43806b";


    ctx.fillRect(
        -30,
        -25,
        60,
        50
    );


    ctx.restore();


    if (
        Math.abs(
            scopeAngle -
            targetAngle
        ) <= 3
    ) {

        setStatus(
            "TARGET LOCKED ✓",
            "active"
        );


        completeLevel(
            "Perfect! You found the safe botanical corridor."
        );

    }

    else {

        setStatus(
            "ROTATE TO ALIGN WITH FLOWER",
            "normal"
        );

    }

}


// ======================================================
// LEVEL 1 CONTROL
// ======================================================

function moveLevel1(
    direction
) {

    if (
        !levelRunning ||
        currentLevel !== 1
    ) {

        return;

    }


    if (
        direction === "left"
    ) {

        scopeAngle -= 2;

    }


    if (
        direction === "right"
    ) {

        scopeAngle += 2;

    }


    scopeAngle =
        Math.max(
            -60,
            Math.min(
                60,
                scopeAngle
            )
        );


    playSound(
        "move"
    );

}


// ======================================================
// LEVEL 2
// ======================================================

function drawLevel2() {

    drawBackground();


    drawText(
        "💎 CRYSTAL BALANCE",
        450,
        38,
        22,
        "#dffff2"
    );


    // SAFE CORRIDOR

    ctx.fillStyle =
        "rgba(70,255,170,0.12)";


    ctx.fillRect(
        650,
        100,
        150,
        300
    );


    ctx.strokeStyle =
        "#65ffad";


    ctx.lineWidth = 4;


    ctx.setLineDash(
        [10, 8]
    );


    ctx.strokeRect(
        650,
        100,
        150,
        300
    );


    ctx.setLineDash([]);


    drawText(
        "SAFE CORRIDOR",
        725,
        125,
        15,
        "#72ffb8"
    );


    // BEAM

    ctx.save();


    ctx.translate(
        450,
        300
    );


    ctx.rotate(
        beamAngle *
        Math.PI /
        180
    );


    ctx.fillStyle =
        "#b8dcd1";


    ctx.fillRect(
        -260,
        -10,
        520,
        20
    );


    ctx.fillStyle =
        "#5dd3a5";


    ctx.fillRect(
        -65,
        -15,
        130,
        30
    );


    ctx.restore();


    // CRYSTAL

    crystalX =
        450 +
        beamAngle * 25;


    crystalY =
        300;


    addTrail(
        crystalX,
        crystalY
    );


    drawTrail();


    drawCrystal(
        crystalX,
        crystalY
    );


    // SENTRY

    drawSentry(
        sentryX,
        200
    );


    sentryX +=
        sentryDirection *
        1.5;


    if (
        sentryX > 580 ||
        sentryX < 250
    ) {

        sentryDirection *=
            -1;

    }


    if (
        Math.hypot(
            crystalX -
            sentryX,
            crystalY -
            200
        ) < 42
    ) {

        loseLife(
            "Sentry detected the fragile crystal!"
        );


        beamAngle = 0;

    }


    drawStabilityBar(
        350,
        440
    );


    if (
        crystalX >= 650 &&
        crystalX <= 800 &&
        Math.abs(
            beamAngle
        ) <= 10
    ) {

        completeLevel(
            "Excellent! The crystal reached the safe corridor."
        );

    }

    else {

        setStatus(
            "TILT THE BEAM → GUIDE CRYSTAL",
            "active"
        );

    }

}


// ======================================================
// LEVEL 2 CONTROL
// ======================================================

function moveLevel2(
    direction
) {

    if (
        !levelRunning ||
        currentLevel !== 2
    ) {

        return;

    }


    if (
        direction === "left"
    ) {

        beamAngle -= 0.5;

    }


    if (
        direction === "right"
    ) {

        beamAngle += 0.5;

    }


    beamAngle =
        Math.max(
            -12,
            Math.min(
                12,
                beamAngle
            )
        );


    playSound(
        "move"
    );

}


// ======================================================
// LEVEL 3
// ======================================================

function createInitialBeams() {

    energyBeams = [

        {
            x: 850,
            y: 150,
            width: 150,
            height: 18,
            speed: 3
        },

        {
            x: 1100,
            y: 250,
            width: 180,
            height: 18,
            speed: 3.4
        },

        {
            x: 1350,
            y: 350,
            width: 140,
            height: 18,
            speed: 3.8
        }

    ];

}


function spawnBeam() {

    const lanes = [
        130,
        200,
        270,
        340,
        410
    ];


    const lane =
        lanes[
            Math.floor(
                Math.random() *
                lanes.length
            )
        ];


    energyBeams.push({

        x: 900,

        y: lane,

        width:
            110 +
            Math.random() *
            100,

        height: 18,

        speed:
            beamSpeed +
            Math.random() * 1.2

    });

}


// ======================================================
// LEVEL 3 DRAW
// ======================================================

function drawLevel3() {

    drawBackground();


    drawText(
        "⚡ BEAM CONTROL CORRIDOR",
        450,
        35,
        22,
        "#eaffff"
    );


    // SAFE CORRIDOR

    ctx.fillStyle =
        "rgba(80,255,180,0.06)";


    ctx.fillRect(
        60,
        90,
        800,
        340
    );


    ctx.strokeStyle =
        "rgba(90,255,190,0.35)";


    ctx.strokeRect(
        60,
        90,
        800,
        340
    );


    // EXIT

    drawGlow(
        835,
        250,
        55,
        "#55ffad"
    );


    ctx.fillStyle =
        "#64ffb0";


    ctx.fillRect(
        820,
        150,
        30,
        200
    );


    drawText(
        "EXIT",
        835,
        125,
        15,
        "#72ffb8"
    );


    // BEAM WARNING

    beamSpawnTimer++;


    if (
        beamSpawnTimer >
        80
    ) {

        spawnBeam();


        beamSpawnTimer = 0;


        beamSpeed +=
            0.02;

    }


    // DRAW BEAMS

    for (
        let i =
            energyBeams.length - 1;

        i >= 0;

        i--
    ) {

        const beam =
            energyBeams[i];


        beam.x -=
            beam.speed;


        drawEnergyBeam(
            beam
        );


        // collision

        if (
            rectangleCollision(
                beamPlayerX - 15,
                beamPlayerY - 15,
                30,
                30,
                beam.x,
                beam.y,
                beam.width,
                beam.height
            )
        ) {

            crystalStability -=
                35;


            createBurst(
                beamPlayerX,
                beamPlayerY
            );


            playSound(
                "danger"
            );


            energyBeams.splice(
                i,
                1
            );


            beamPlayerX =
                120;


            beamPlayerY =
                250;


            if (
                crystalStability <= 0
            ) {

                loseLife(
                    "The beam damaged the crystal!"
                );


                crystalStability =
                    100;

            }


            continue;

        }


        if (
            beam.x +
            beam.width <
            40
        ) {

            energyBeams.splice(
                i,
                1
            );

        }

    }


    // CRYSTAL TRAIL

    addTrail(
        beamPlayerX,
        beamPlayerY
    );


    drawTrail();


    drawCrystal(
        beamPlayerX,
        beamPlayerY
    );


    drawStabilityBar(
        350,
        445
    );


    drawText(
        "↑ ↓ DODGE",
        450,
        475,
        14,
        "#c2e8dc"
    );


    if (
        beamPlayerX >= 790
    ) {

        completeLevel(
            "Amazing! You controlled the crystal through the beam corridor."
        );


        return;

    }


    setStatus(
        "DODGE BEAMS → REACH EXIT",
        "active"
    );

}


// ======================================================
// LEVEL 3 CONTROLS
// ======================================================

function moveLevel3(
    direction
) {

    if (
        !levelRunning ||
        currentLevel !== 3
    ) {

        return;

    }


    const speed = 10;


    if (
        direction === "left"
    ) {

        beamPlayerX -=
            speed;

    }


    if (
        direction === "right"
    ) {

        beamPlayerX +=
            speed;

    }


    if (
        direction === "forward"
    ) {

        beamPlayerY -=
            speed;

    }


    if (
        direction === "backward"
    ) {

        beamPlayerY +=
            speed;

    }


    beamPlayerX =
        Math.max(
            80,
            Math.min(
                820,
                beamPlayerX
            )
        );


    beamPlayerY =
        Math.max(
            110,
            Math.min(
                410,
                beamPlayerY
            )
        );


    playSound(
        "move"
    );

}


// ======================================================
// ENERGY BEAM
// ======================================================

function drawEnergyBeam(
    beam
) {

    ctx.save();


    ctx.shadowBlur =
        25;


    ctx.shadowColor =
        "#ff416c";


    const gradient =
        ctx.createLinearGradient(
            beam.x,
            beam.y,
            beam.x +
            beam.width,
            beam.y
        );


    gradient.addColorStop(
        0,
        "#ff1744"
    );


    gradient.addColorStop(
        0.5,
        "#ffffff"
    );


    gradient.addColorStop(
        1,
        "#ff1744"
    );


    ctx.fillStyle =
        gradient;


    ctx.fillRect(
        beam.x,
        beam.y,
        beam.width,
        beam.height
    );


    ctx.fillStyle =
        "#ffffff";


    ctx.fillRect(
        beam.x,
        beam.y + 5,
        beam.width,
        5
    );


    ctx.restore();

}


// ======================================================
// LEVEL 4
// ======================================================

function createSecuritySentries() {

    securitySentries = [

        {
            x: 300,
            y: 180,
            speed: 1.2,
            direction: 1
        },

        {
            x: 500,
            y: 320,
            speed: 1.5,
            direction: -1
        },

        {
            x: 650,
            y: 200,
            speed: 1,
            direction: 1
        }

    ];

}


// ======================================================
// SPORES
// ======================================================

function createSpores() {

    spores = [];


    for (
        let i = 0;
        i < 18;
        i++
    ) {

        spores.push({

            x:
                100 +
                Math.random() * 700,

            y:
                100 +
                Math.random() * 300,

            radius:
                3 +
                Math.random() * 4,

            speed:
                0.3 +
                Math.random() * 0.7,

            phase:
                Math.random() *
                Math.PI * 2

        });

    }

}


function drawSpores() {

    for (
        let i = 0;
        i < spores.length;
        i++
    ) {

        const spore =
            spores[i];


        spore.x -=
            spore.speed;


        spore.y +=
            Math.sin(
                performance.now() /
                500 +
                spore.phase
            ) *
            0.25;


        if (
            spore.x < 50
        ) {

            spore.x = 850;

        }


        ctx.save();


        ctx.shadowBlur =
            15;


        ctx.shadowColor =
            "#a8ff70";


        ctx.fillStyle =
            "rgba(170,255,110,0.75)";


        ctx.beginPath();


        ctx.arc(
            spore.x,
            spore.y,
            spore.radius,
            0,
            Math.PI * 2
        );


        ctx.fill();


        ctx.restore();

    }

}


// ======================================================
// LEVEL 4 DRAW
// ======================================================

function drawLevel4() {

    drawBackground();


    drawText(
        "🌿 SPORE SECURITY",
        450,
        35,
        22,
        "#dffff2"
    );


    drawSpores();


    // EXIT

    drawGlow(
        820,
        250,
        55,
        "#5cffad"
    );


    ctx.fillStyle =
        "#62ffae";


    ctx.fillRect(
        805,
        160,
        30,
        180
    );


    drawText(
        "EXIT",
        820,
        135,
        15,
        "#73ffb8"
    );


    // SENTRIES

    for (
        let i = 0;
        i < securitySentries.length;
        i++
    ) {

        const s =
            securitySentries[i];


        s.x +=
            s.speed *
            s.direction;


        if (
            s.x > 760 ||
            s.x < 220
        ) {

            s.direction *=
                -1;

        }


        drawSentry(
            s.x,
            s.y
        );


        if (
            Math.hypot(
                securityPlayerX -
                s.x,
                securityPlayerY -
                s.y
            ) < 35
        ) {

            loseLife(
                "A patrolling sentry detected you!"
            );


            securityPlayerX =
                100;


            securityPlayerY =
                250;

        }

    }


    drawPeriscopePlayer(
        securityPlayerX,
        securityPlayerY
    );


    if (
        securityPlayerX >= 770
    ) {

        completeLevel(
            "Excellent! You navigated safely through the spore-filled conservatory."
        );


        return;

    }


    setStatus(
        "AVOID SENTRIES + SPORES",
        "active"
    );

}


// ======================================================
// LEVEL 4 CONTROLS
// ======================================================

function moveLevel4(
    direction
) {

    if (
        !levelRunning ||
        currentLevel !== 4
    ) {

        return;

    }


    const speed = 9;


    if (
        direction === "left"
    ) {

        securityPlayerX -=
            speed;

    }


    if (
        direction === "right"
    ) {

        securityPlayerX +=
            speed;

    }


    if (
        direction === "forward"
    ) {

        securityPlayerY -=
            speed;

    }


    if (
        direction === "backward"
    ) {

        securityPlayerY +=
            speed;

    }


    securityPlayerX =
        Math.max(
            60,
            Math.min(
                850,
                securityPlayerX
            )
        );


    securityPlayerY =
        Math.max(
            80,
            Math.min(
                430,
                securityPlayerY
            )
        );


    playSound(
        "move"
    );

}


// ======================================================
// LEVEL 5
// ======================================================

function createObstacles() {

    obstacles = [

        {
            x: 260,
            y: 160,
            w: 120,
            h: 45
        },

        {
            x: 450,
            y: 300,
            w: 120,
            h: 45
        },

        {
            x: 620,
            y: 160,
            w: 100,
            h: 45
        },

        {
            x: 700,
            y: 350,
            w: 90,
            h: 45
        }

    ];

}


// ======================================================
// LEVEL 5 DRAW
// ======================================================

function drawLevel5() {

    drawBackground();


    drawText(
        "💎 CRYSTAL ESCAPE",
        450,
        35,
        22,
        "#dffff2"
    );


    drawSpores();


    // EXIT

    drawGlow(
        840,
        250,
        60,
        "#55ffad"
    );


    ctx.fillStyle =
        "#65ffad";


    ctx.fillRect(
        820,
        150,
        40,
        200
    );


    drawText(
        "EXIT",
        840,
        125,
        15,
        "#73ffb8"
    );


    // OBSTACLES

    for (
        let i = 0;
        i < obstacles.length;
        i++
    ) {

        const o =
            obstacles[i];


        ctx.fillStyle =
            "#402f48";


        ctx.fillRect(
            o.x,
            o.y,
            o.w,
            o.h
        );


        ctx.strokeStyle =
            "#b17dc1";


        ctx.lineWidth = 2;


        ctx.strokeRect(
            o.x,
            o.y,
            o.w,
            o.h
        );


        drawText(
            "🌿",
            o.x +
            o.w / 2,
            o.y +
            o.h / 2,
            22,
            "#dca8eb"
        );

    }


    addTrail(
        crystal.x,
        crystal.y
    );


    drawTrail();


    drawCrystal(
        crystal.x,
        crystal.y
    );


    drawStabilityBar(
        350,
        445
    );


    // COLLISION

    for (
        let i = 0;
        i < obstacles.length;
        i++
    ) {

        if (
            circleRectCollision(
                crystal.x,
                crystal.y,
                crystal.size,
                obstacles[i]
            )
        ) {

            crystalStability -=
                20;


            createBurst(
                crystal.x,
                crystal.y
            );


            crystal.x = 120;

            crystal.y = 250;


            playSound(
                "danger"
            );


            if (
                crystalStability <= 0
            ) {

                loseLife(
                    "The crystal hit too many obstacles."
                );


                crystalStability =
                    100;

            }


            break;

        }

    }


    if (
        crystal.x > 800
    ) {

        completeLevel(
            "Amazing! You safely transported the fragile crystal to the EXIT."
        );


        return;

    }


    setStatus(
        "MOVE CRYSTAL → EXIT",
        "active"
    );

}


// ======================================================
// LEVEL 5 CONTROL
// ======================================================

function moveLevel5(
    direction
) {

    if (
        !levelRunning ||
        currentLevel !== 5
    ) {

        return;

    }


    const speed = 9;


    if (
        direction === "left"
    ) {

        crystal.x -=
            speed;

    }


    if (
        direction === "right"
    ) {

        crystal.x +=
            speed;

    }


    if (
        direction === "forward"
    ) {

        crystal.y -=
            speed;

    }


    if (
        direction === "backward"
    ) {

        crystal.y +=
            speed;

    }


    crystal.x =
        Math.max(
            50,
            Math.min(
                870,
                crystal.x
            )
        );


    crystal.y =
        Math.max(
            70,
            Math.min(
                450,
                crystal.y
            )
        );


    playSound(
        "move"
    );

}


// ======================================================
// CONTROL BUTTONS
// ======================================================

leftBtn.addEventListener(
    "click",
    () => {

        handleMovement(
            "left"
        );

    }
);


rightBtn.addEventListener(
    "click",
    () => {

        handleMovement(
            "right"
        );

    }
);


forwardBtn.addEventListener(
    "click",
    () => {

        handleMovement(
            "forward"
        );

    }
);


backBtn.addEventListener(
    "click",
    () => {

        handleMovement(
            "backward"
        );

    }
);


// ======================================================
// MOVEMENT HANDLER
// ======================================================

function handleMovement(
    direction
) {

    if (
        currentLevel === 1
    ) {

        moveLevel1(
            direction
        );

    }


    else if (
        currentLevel === 2
    ) {

        moveLevel2(
            direction
        );

    }


    else if (
        currentLevel === 3
    ) {

        moveLevel3(
            direction
        );

    }


    else if (
        currentLevel === 4
    ) {

        moveLevel4(
            direction
        );

    }


    else if (
        currentLevel === 5
    ) {

        moveLevel5(
            direction
        );

    }

}


// ======================================================
// KEYBOARD
// ======================================================

document.addEventListener(
    "keydown",
    function (event) {

        let direction =
            null;


        if (
            event.key ===
            "ArrowLeft" ||
            event.key.toLowerCase() ===
            "a"
        ) {

            direction =
                "left";

        }


        if (
            event.key ===
            "ArrowRight" ||
            event.key.toLowerCase() ===
            "d"
        ) {

            direction =
                "right";

        }


        if (
            event.key ===
            "ArrowUp" ||
            event.key.toLowerCase() ===
            "w"
        ) {

            direction =
                "forward";

        }


        if (
            event.key ===
            "ArrowDown" ||
            event.key.toLowerCase() ===
            "s"
        ) {

            direction =
                "backward";

        }


        if (
            direction
        ) {

            event.preventDefault();


            handleMovement(
                direction
            );

        }

    }
);


// ======================================================
// CANVAS CLICK
// ======================================================

canvas.addEventListener(
    "click",
    function (event) {

        if (
            !levelRunning
        ) {

            return;

        }


        const rect =
            canvas.getBoundingClientRect();


        const mouseX =
            (event.clientX -
                rect.left) *
            canvas.width /
            rect.width;


        const mouseY =
            (event.clientY -
                rect.top) *
            canvas.height /
            rect.height;


        // LEVEL 1 TARGET CLICK

        if (
            currentLevel === 1
        ) {

            const distance =
                Math.hypot(
                    mouseX - 700,
                    mouseY - 250
                );


            if (
                distance < 80
            ) {

                scopeAngle =
                    targetAngle;


                playSound(
                    "success"
                );

            }

        }

    }
);


// ======================================================
// STABILITY BAR
// ======================================================

function drawStabilityBar(
    x,
    y
) {

    const width = 200;

    const height = 13;


    drawText(
        "CRYSTAL STABILITY",
        x + width / 2,
        y - 10,
        11,
        "#b9d8cd"
    );


    ctx.fillStyle =
        "rgba(255,255,255,0.12)";


    ctx.fillRect(
        x,
        y,
        width,
        height
    );


    let color =
        "#65ffad";


    if (
        crystalStability < 60
    ) {

        color =
            "#ffe36d";

    }


    if (
        crystalStability < 30
    ) {

        color =
            "#ff6577";

    }


    ctx.fillStyle =
        color;


    ctx.fillRect(
        x,
        y,
        width *
        (
            crystalStability /
            100
        ),
        height
    );


    ctx.strokeStyle =
        "#b8e7d8";


    ctx.strokeRect(
        x,
        y,
        width,
        height
    );

}


// ======================================================
// CRYSTAL
// ======================================================

function drawCrystal(
    x,
    y
) {

    ctx.save();


    ctx.translate(
        x,
        y
    );


    ctx.rotate(
        Math.PI / 4
    );


    ctx.shadowBlur =
        30;


    ctx.shadowColor =
        "#71eaff";


    const gradient =
        ctx.createLinearGradient(
            -20,
            -20,
            20,
            20
        );


    gradient.addColorStop(
        0,
        "#ffffff"
    );


    gradient.addColorStop(
        0.4,
        "#80eaff"
    );


    gradient.addColorStop(
        1,
        "#4b8dff"
    );


    ctx.fillStyle =
        gradient;


    ctx.fillRect(
        -16,
        -16,
        32,
        32
    );


    ctx.restore();

}


// ======================================================
// TRAIL
// ======================================================

function addTrail(
    x,
    y
) {

    crystalTrail.push({

        x: x,

        y: y,

        alpha: 0.45

    });


    if (
        crystalTrail.length >
        18
    ) {

        crystalTrail.shift();

    }

}


function drawTrail() {

    for (
        let i = 0;
        i < crystalTrail.length;
        i++
    ) {

        const point =
            crystalTrail[i];


        point.alpha -=
            0.018;


        if (
            point.alpha <= 0
        ) {

            continue;

        }


        const size =
            3 +
            i * 0.25;


        ctx.fillStyle =
            `rgba(100,220,255,${point.alpha})`;


        ctx.beginPath();


        ctx.arc(
            point.x,
            point.y,
            size,
            0,
            Math.PI * 2
        );


        ctx.fill();

    }

}


// ======================================================
// PARTICLE BURST
// ======================================================

function createBurst(
    x,
    y
) {

    for (
        let i = 0;
        i < 16;
        i++
    ) {

        const angle =
            Math.random() *
            Math.PI *
            2;


        const speed =
            1 +
            Math.random() *
            3;


        particles.push({

            x: x,

            y: y,

            vx:
                Math.cos(
                    angle
                ) *
                speed,

            vy:
                Math.sin(
                    angle
                ) *
                speed,

            life: 1

        });

    }

}


// ======================================================
// DRAW PARTICLES
// ======================================================

function drawParticles() {

    for (
        let i =
            particles.length - 1;

        i >= 0;

        i--
    ) {

        const p =
            particles[i];


        p.x +=
            p.vx;


        p.y +=
            p.vy;


        p.life -=
            0.025;


        if (
            p.life <= 0
        ) {

            particles.splice(
                i,
                1
            );


            continue;

        }


        ctx.fillStyle =
            `rgba(120,240,255,${p.life})`;


        ctx.beginPath();


        ctx.arc(
            p.x,
            p.y,
            3,
            0,
            Math.PI * 2
        );


        ctx.fill();

    }

}


// ======================================================
// GLOW
// ======================================================

function drawGlow(
    x,
    y,
    radius,
    color
) {

    const gradient =
        ctx.createRadialGradient(
            x,
            y,
            5,
            x,
            y,
            radius
        );


    gradient.addColorStop(
        0,
        color
    );


    gradient.addColorStop(
        0.3,
        color
    );


    gradient.addColorStop(
        1,
        "rgba(0,0,0,0)"
    );


    ctx.fillStyle =
        gradient;


    ctx.beginPath();


    ctx.arc(
        x,
        y,
        radius,
        0,
        Math.PI * 2
    );


    ctx.fill();

}


// ======================================================
// SENTRY
// ======================================================

function drawSentry(
    x,
    y
) {

    ctx.save();


    ctx.translate(
        x,
        y
    );


    ctx.shadowBlur =
        20;


    ctx.shadowColor =
        "#ff5570";


    ctx.fillStyle =
        "#ff5268";


    ctx.beginPath();


    ctx.arc(
        0,
        0,
        20,
        0,
        Math.PI * 2
    );


    ctx.fill();


    ctx.fillStyle =
        "#260b10";


    ctx.beginPath();


    ctx.arc(
        0,
        0,
        8,
        0,
        Math.PI * 2
    );


    ctx.fill();


    ctx.restore();

}


// ======================================================
// PLAYER
// ======================================================

function drawPeriscopePlayer(
    x,
    y
) {

    ctx.save();


    ctx.translate(
        x,
        y
    );


    ctx.shadowBlur =
        15;


    ctx.shadowColor =
        "#67ffb3";


    ctx.fillStyle =
        "#d8eee6";


    ctx.fillRect(
        -15,
        -25,
        30,
        50
    );


    ctx.fillStyle =
        "#5c9b83";


    ctx.fillRect(
        -25,
        -12,
        50,
        24
    );


    ctx.fillStyle =
        "#75ffbf";


    ctx.beginPath();


    ctx.arc(
        0,
        -25,
        8,
        0,
        Math.PI * 2
    );


    ctx.fill();


    ctx.restore();

}


// ======================================================
// BACKGROUND
// ======================================================

function drawBackground() {

    const gradient =
        ctx.createLinearGradient(
            0,
            0,
            0,
            canvas.height
        );


    gradient.addColorStop(
        0,
        "#12382f"
    );


    gradient.addColorStop(
        1,
        "#061411"
    );


    ctx.fillStyle =
        gradient;


    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );


    // glass conservatory grid

    ctx.strokeStyle =
        "rgba(150,255,220,0.07)";


    ctx.lineWidth = 2;


    for (
        let x = 0;
        x < canvas.width;
        x += 90
    ) {

        ctx.beginPath();


        ctx.moveTo(
            x,
            0
        );


        ctx.lineTo(
            x,
            canvas.height
        );


        ctx.stroke();

    }


    for (
        let y = 0;
        y < canvas.height;
        y += 80
    ) {

        ctx.beginPath();


        ctx.moveTo(
            0,
            y
        );


        ctx.lineTo(
            canvas.width,
            y
        );


        ctx.stroke();

    }


    drawParticles();

}


// ======================================================
// TEXT
// ======================================================

function drawText(
    text,
    x,
    y,
    size,
    color
) {

    ctx.fillStyle =
        color;


    ctx.font =
        `${size}px Arial`;


    ctx.textAlign =
        "center";


    ctx.textBaseline =
        "middle";


    ctx.fillText(
        text,
        x,
        y
    );

}


// ======================================================
// COLLISION
// ======================================================

function rectangleCollision(
    x1,
    y1,
    w1,
    h1,
    x2,
    y2,
    w2,
    h2
) {

    return (
        x1 <
            x2 + w2 &&

        x1 + w1 >
            x2 &&

        y1 <
            y2 + h2 &&

        y1 + h1 >
            y2
    );

}


function circleRectCollision(
    cx,
    cy,
    radius,
    rect
) {

    const closestX =
        Math.max(
            rect.x,
            Math.min(
                cx,
                rect.x +
                rect.w
            )
        );


    const closestY =
        Math.max(
            rect.y,
            Math.min(
                cy,
                rect.y +
                rect.h
            )
        );


    const distance =
        Math.hypot(
            cx -
            closestX,
            cy -
            closestY
        );


    return (
        distance <
        radius
    );

}


// ======================================================
// GAME LOOP
// ======================================================

function gameLoop(
    timestamp
) {

    lastFrame =
        timestamp;


    if (
        currentLevel === 1
    ) {

        drawLevel1();

    }

    else if (
        currentLevel === 2
    ) {

        drawLevel2();

    }

    else if (
        currentLevel === 3
    ) {

        drawLevel3();

    }

    else if (
        currentLevel === 4
    ) {

        drawLevel4();

    }

    else if (
        currentLevel === 5
    ) {

        drawLevel5();

    }


    requestAnimationFrame(
        gameLoop
    );

}


// ======================================================
// INITIALIZE
// ======================================================

startLevel(1);

requestAnimationFrame(
    gameLoop
);