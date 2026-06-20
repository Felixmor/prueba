const game = document.getElementById("game");
const pulpis = document.getElementById("pulpis");
const leftBtn = document.getElementById("leftBtn");
const rightBtn = document.getElementById("rightBtn");
const scoreText = document.getElementById("score");

const messageLayer = document.getElementById("messageLayer");
const messageSprite = document.getElementById("messageSprite");

const restartLayer = document.getElementById("restartLayer");
const restartButton = document.getElementById("restartButton");

const startScreen = document.getElementById("startScreen");
const startButton = document.getElementById("startButton");
const btnCantar = document.getElementById("btnCantar");
const loadingText = document.getElementById("loadingText");

const SETTINGS = {
  gravity: 0.18,
  jumpForce: -7,

  horizontalLanes: 9,
  startLane: 4,
  laneSmoothness: 0.12,

  pulpisCollisionRadius: 120,

  maxBubbles: 7,
  bubbleSpawnRate: 1900,

  bubbleMinSize: 80,
  bubbleMaxSize: 145,

  bubbleMinSpeed: 2,
  bubbleMaxSpeed: 3.8,

  bubblePopFrames: 6,
  bubblePopSpeed: 3,

  maxBigBubbles: 1,
  bigBubbleSpawnRate: 5200,
  bigBubbleMinSize: 170,
  bigBubbleMaxSize: 220,
  bigBubbleMinSpeed: 1.4,
  bigBubbleMaxSpeed: 2.2,
  bigBubbleCollisionRadius: 120,
  bigBubblePenalty: 10,
  bigBubbleMinScore: 11,

  bigBubbleWobbleSpeed: 0.05,
  bigBubbleWobbleAmount: 12,

  boomFrames: 6,
  boomSpeed: 3,

  scaredFrames: 13,
  scaredSpeed: 3,
  scaredDuration: 900,

  messageFrames: 11,
  messageSpeed: 3,
  messageHoldFrames: 30,

  ouchDelay: 150,

  musicVolume: 0.3
};

let score = 0;
let gameStarted = false;
let gameEnded = false;
let bigBubbleUnlocked = false;

let currentLane = SETTINGS.startLane;
let pulpisX = 0;
let targetPulpisX = 0;
let pulpisY = window.innerHeight / 2;
let velocityY = 0;

let currentAnimation = "idle";
let animationFrame = 1;
let animationTimer = 0;
let scaredTimeout = null;
let restartTimeout = null;

let shownMilestones = {
  bien: false,
  genial: false,
  super: false,
  wooow: false,
  ganaste: false,
  ups: false
};

let currentMessage = null;

const pulpisAnimations = {
  idle: {
    path: "assets/pulpis/idle/idle_",
    frames: 19,
    speed: 4
  },

  laugh: {
    path: "assets/pulpis/laugh/laugh_",
    frames: 19,
    speed: 3
  },

  scared: {
    path: "assets/pulpis/scared/scared_",
    frames: SETTINGS.scaredFrames,
    speed: SETTINGS.scaredSpeed
  }
};

const bubbleAnimation = {
  path: "assets/bubbles/idle/bubble_idle_",
  frames: 5,
  speed: 9
};

const audio = {
  music: new Audio("assets/audio/music_main_loop.mp3"),
  pop: new Audio("assets/audio/bubble_pop_01.mp3"),
  boom: new Audio("assets/audio/bubble_boom_01.mp3"),
  ouch: new Audio("assets/audio/ouch_01.mp3"),
  milestone: new Audio("assets/audio/milestone_01.mp3"),
  win: new Audio("assets/audio/win_01.mp3"),

  yay: [
    new Audio("assets/audio/yay_01.mp3"),
    new Audio("assets/audio/yay_02.mp3"),
    new Audio("assets/audio/yay_03.mp3"),
    new Audio("assets/audio/yay_04.mp3")
  ]
};

audio.music.loop = true;
audio.music.volume = SETTINGS.musicVolume;

function startAudio(){
  audio.music.pause();
  audio.music.currentTime = 0;
  audio.music.play().catch(() => {});
}

function stopMusic(){
  audio.music.pause();
  audio.music.currentTime = 0;
}

function playRandomYay(){
  audio.yay.forEach(sound => {
    sound.pause();
    sound.currentTime = 0;
  });

  const randomYay =
    audio.yay[Math.floor(Math.random() * audio.yay.length)];

  randomYay.play().catch(() => {});
}

function playPop(){
  audio.pop.pause();
  audio.pop.currentTime = 0;
  audio.pop.play().catch(() => {});
}

function playBoom(){
  audio.boom.pause();
  audio.boom.currentTime = 0;
  audio.boom.play().catch(() => {});
}

function playOuch(){
  audio.ouch.pause();
  audio.ouch.currentTime = 0;
  audio.ouch.play().catch(() => {});
}

function playMilestone(){
  audio.milestone.pause();
  audio.milestone.currentTime = 0;
  audio.milestone.play().catch(() => {});
}

function playWin(){
  audio.win.pause();
  audio.win.currentTime = 0;
  audio.win.play().catch(() => {});
}

function padNumber(num){
  return String(num).padStart(4, "0");
}


// =========================
// PRELOAD
// =========================

const preloadedImages = [];

function preloadImage(src){
  return new Promise(resolve => {
    const img = new Image();

    img.onload = () => resolve();
    img.onerror = () => resolve();

    img.src = src;
    preloadedImages.push(img);
  });
}

function preloadAudio(sound){
  return new Promise(resolve => {
    sound.load();
    resolve();
  });
}

function getPreloadImages(){
  const images = [];

  images.push("assets/backgrounds/bg_ocean.png");

  images.push("assets/ui/arrow_left.png");
  images.push("assets/ui/arrow_right.png");

  images.push("assets/ui/start/btn_cantar.png");

  images.push("assets/ui/messages/otra_vez/otra_vez.png");

  for(let i = 0; i <= 9; i++){
    images.push(`assets/ui/numbers/${i}.png`);
  }

  for(let i = 1; i <= 19; i++){
    images.push(`assets/pulpis/idle/idle_${padNumber(i)}.png`);
    images.push(`assets/pulpis/laugh/laugh_${padNumber(i)}.png`);
  }

  for(let i = 1; i <= SETTINGS.scaredFrames; i++){
    images.push(`assets/pulpis/scared/scared_${padNumber(i)}.png`);
  }

  for(let i = 1; i <= bubbleAnimation.frames; i++){
    images.push(`assets/bubbles/idle/bubble_idle_${padNumber(i)}.png`);
  }

  for(let i = 1; i <= SETTINGS.bubblePopFrames; i++){
    images.push(`assets/bubbles/pop/bubble_pop_${padNumber(i)}.png`);
  }

  images.push("assets/big_bubble/idle/bubble_big_0001.png");

  for(let i = 1; i <= SETTINGS.boomFrames; i++){
    images.push(`assets/boom/boom_${padNumber(i)}.png`);
  }

  const messages = [
    "bien",
    "genial",
    "super",
    "wooow",
    "ganaste",
    "ups"
  ];

  messages.forEach(message => {
    for(let i = 1; i <= SETTINGS.messageFrames; i++){
      images.push(
        `assets/ui/messages/${message}/${message}_${padNumber(i)}.png`
      );
    }
  });

  return images;
}

function preloadAssets(){
  const imagePromises = getPreloadImages().map(src => preloadImage(src));

  const audioPromises = [
    preloadAudio(audio.music),
    preloadAudio(audio.pop),
    preloadAudio(audio.boom),
    preloadAudio(audio.ouch),
    preloadAudio(audio.milestone),
    preloadAudio(audio.win),
    ...audio.yay.map(sound => preloadAudio(sound))
  ];

  return Promise.all([...imagePromises, ...audioPromises]);
}

startButton.addEventListener("click", async function(){
  startButton.style.display = "none";
  btnCantar.style.display = "none";
  loadingText.style.display = "block";

  await preloadAssets();

  startScreen.style.display = "none";
  gameStarted = true;
  startAudio();
});

btnCantar.addEventListener("click", function(){
  window.open("https://www.youtube.com/watch?v=0zFxVcWYN90", "_blank");
});


// =========================
// ARRAYS
// =========================

const bubbles = [];
const bigBubbles = [];
const booms = [];


// =========================
// RESET
// =========================

function resetGame(){
  score = 0;
  gameEnded = false;
  bigBubbleUnlocked = false;

  currentLane = SETTINGS.startLane;
  pulpisY = window.innerHeight / 2;
  velocityY = 0;

  updatePulpisLane();
  pulpisX = targetPulpisX;

  currentAnimation = "idle";
  animationFrame = 1;
  animationTimer = 0;
  pulpis.src = "assets/pulpis/idle/idle_0001.png";

  shownMilestones = {
    bien: false,
    genial: false,
    super: false,
    wooow: false,
    ganaste: false,
    ups: false
  };

  currentMessage = null;
  messageLayer.style.display = "none";
  restartLayer.style.display = "none";

  leftBtn.style.display = "block";
  rightBtn.style.display = "block";

  if(scaredTimeout){
    clearTimeout(scaredTimeout);
    scaredTimeout = null;
  }

  if(restartTimeout){
    clearTimeout(restartTimeout);
    restartTimeout = null;
  }

  bubbles.forEach(bubble => bubble.element.remove());
  bigBubbles.forEach(bigBubble => bigBubble.element.remove());
  booms.forEach(boom => boom.element.remove());

  bubbles.length = 0;
  bigBubbles.length = 0;
  booms.length = 0;

  updateScoreDisplay();
  startAudio();
}

restartButton.addEventListener("click", function(){
  resetGame();
});


// =========================
// SCORE / MOVEMENT
// =========================

function updateScoreDisplay(){
  scoreText.innerHTML = "";

  const scoreString = String(score);

  for(let i = 0; i < scoreString.length; i++){
    const digit = scoreString[i];

    const img = document.createElement("img");
    img.classList.add("score-number");
    img.src = `assets/ui/numbers/${digit}.png`;

    scoreText.appendChild(img);
  }
}

function updatePulpisLane(){
  const laneWidth = window.innerWidth / SETTINGS.horizontalLanes;
  targetPulpisX = laneWidth * currentLane + laneWidth / 2;
}

function setPulpisAnimation(name){
  if(currentAnimation !== name){
    currentAnimation = name;
    animationFrame = 1;
    animationTimer = 0;
  }
}

function animatePulpis(){
  const anim = pulpisAnimations[currentAnimation];

  animationTimer++;

  if(animationTimer >= anim.speed){
    animationTimer = 0;
    animationFrame++;

    if(animationFrame > anim.frames){
      animationFrame = 1;
    }

    pulpis.src = `${anim.path}${padNumber(animationFrame)}.png`;
  }
}

function updatePulpisPosition(){
  pulpisX += (targetPulpisX - pulpisX) * SETTINGS.laneSmoothness;

  velocityY += SETTINGS.gravity;
  pulpisY += velocityY;

  if(pulpisY > window.innerHeight - 140){
    pulpisY = window.innerHeight - 140;
    velocityY = 0;
  }

  if(pulpisY < 140){
    pulpisY = 140;
    velocityY = 0;
  }

  pulpis.style.left = pulpisX + "px";
  pulpis.style.top = pulpisY + "px";
}

function moveLeft(){
  if(!gameStarted || gameEnded) return;

  currentLane--;

  if(currentLane < 0){
    currentLane = 0;
  }

  updatePulpisLane();
  velocityY = SETTINGS.jumpForce;
}

function moveRight(){
  if(!gameStarted || gameEnded) return;

  currentLane++;

  if(currentLane > SETTINGS.horizontalLanes - 1){
    currentLane = SETTINGS.horizontalLanes - 1;
  }

  updatePulpisLane();
  velocityY = SETTINGS.jumpForce;
}

leftBtn.addEventListener("click", moveLeft);
rightBtn.addEventListener("click", moveRight);

leftBtn.addEventListener("touchstart", function(e){
  e.preventDefault();
  moveLeft();
});

rightBtn.addEventListener("touchstart", function(e){
  e.preventDefault();
  moveRight();
});


// =========================
// MESSAGES
// =========================

function showMessage(name, isFinal = false){
  currentMessage = {
    name: name,
    frame: 1,
    timer: 0,
    holdTimer: 0,
    holding: false,
    isFinal: isFinal
  };

  messageLayer.style.display = "flex";
  messageSprite.src = `assets/ui/messages/${name}/${name}_0001.png`;
}

function showRestartButton(){
  restartLayer.style.display = "flex";
}

function updateMessage(){
  if(!currentMessage) return;

  if(currentMessage.holding){
    currentMessage.holdTimer++;

    if(currentMessage.holdTimer >= SETTINGS.messageHoldFrames){
      if(currentMessage.isFinal){
        return;
      }

      messageLayer.style.display = "none";
      currentMessage = null;
    }

    return;
  }

  currentMessage.timer++;

  if(currentMessage.timer >= SETTINGS.messageSpeed){
    currentMessage.timer = 0;
    currentMessage.frame++;

    if(currentMessage.frame > SETTINGS.messageFrames){
      currentMessage.frame = SETTINGS.messageFrames;
      currentMessage.holding = true;
      messageSprite.src =
        `assets/ui/messages/${currentMessage.name}/${currentMessage.name}_${padNumber(SETTINGS.messageFrames)}.png`;
      return;
    }

    messageSprite.src =
      `assets/ui/messages/${currentMessage.name}/${currentMessage.name}_${padNumber(currentMessage.frame)}.png`;
  }
}

function checkMilestones(){
  if(score >= SETTINGS.bigBubbleMinScore){
    bigBubbleUnlocked = true;
  }

  if(score >= 20 && !shownMilestones.bien){
    shownMilestones.bien = true;
    showMessage("bien");
    playMilestone();
  }

  if(score >= 40 && !shownMilestones.genial){
    shownMilestones.genial = true;
    showMessage("genial");
    playMilestone();
  }

  if(score >= 60 && !shownMilestones.super){
    shownMilestones.super = true;
    showMessage("super");
    playMilestone();
  }

  if(score >= 80 && !shownMilestones.wooow){
    shownMilestones.wooow = true;
    showMessage("wooow");
    playMilestone();
  }

  if(score >= 100 && !shownMilestones.ganaste){
    shownMilestones.ganaste = true;
    score = 100;
    updateScoreDisplay();

    stopMusic();
    playWin();

    setPulpisAnimation("idle");
    gameEnded = true;

    leftBtn.style.display = "none";
    rightBtn.style.display = "none";

    showMessage("ganaste", true);

    restartTimeout = setTimeout(() => {
      showRestartButton();
    }, 1600);
  }
}

function triggerUps(){
  if(shownMilestones.ups) return;

  shownMilestones.ups = true;
  gameEnded = true;

  leftBtn.style.display = "none";
  rightBtn.style.display = "none";

  showMessage("ups", true);

  restartTimeout = setTimeout(() => {
    showRestartButton();
  }, 1600);
}


// =========================
// BUBBLES
// =========================

function createBubble(){
  if(!gameStarted || gameEnded) return;

  if(bubbles.length >= SETTINGS.maxBubbles){
    return;
  }

  const bubble = document.createElement("img");
  bubble.classList.add("bubble");
  bubble.src = "assets/bubbles/idle/bubble_idle_0001.png";

  const size =
    SETTINGS.bubbleMinSize +
    Math.random() * (SETTINGS.bubbleMaxSize - SETTINGS.bubbleMinSize);

  bubble.style.width = size + "px";
  bubble.style.height = size + "px";

  const x = Math.random() * (window.innerWidth - size);

  const bubbleData = {
    element: bubble,
    x: x,
    y: window.innerHeight + size,
    size: size,

    speed:
      SETTINGS.bubbleMinSpeed +
      Math.random() * (SETTINGS.bubbleMaxSpeed - SETTINGS.bubbleMinSpeed),

    frame: 1,
    timer: 0,

    popping: false,
    popFrame: 1,
    popTimer: 0
  };

  bubble.style.left = bubbleData.x + "px";
  bubble.style.top = bubbleData.y + "px";

  game.appendChild(bubble);
  bubbles.push(bubbleData);
}

function animateBubble(bubble){
  bubble.timer++;

  if(bubble.timer >= bubbleAnimation.speed){
    bubble.timer = 0;
    bubble.frame++;

    if(bubble.frame > bubbleAnimation.frames){
      bubble.frame = 1;
    }

    bubble.element.src =
      `${bubbleAnimation.path}${padNumber(bubble.frame)}.png`;
  }
}

function popBubble(bubble){
  bubble.popping = true;
  bubble.popFrame = 1;
  bubble.popTimer = 0;

  playPop();
  playRandomYay();
}

function animateBubblePop(bubble, index){
  bubble.popTimer++;

  if(bubble.popTimer >= SETTINGS.bubblePopSpeed){
    bubble.popTimer = 0;

    bubble.element.src =
      `assets/bubbles/pop/bubble_pop_${padNumber(bubble.popFrame)}.png`;

    bubble.popFrame++;

    if(bubble.popFrame > SETTINGS.bubblePopFrames){
      bubble.element.remove();
      bubbles.splice(index, 1);
    }
  }
}

function updateBubbles(){
  for(let i = bubbles.length - 1; i >= 0; i--){
    const bubble = bubbles[i];

    if(bubble.popping){
      animateBubblePop(bubble, i);
      continue;
    }

    bubble.y -= bubble.speed;
    animateBubble(bubble);

    bubble.element.style.left = bubble.x + "px";
    bubble.element.style.top = bubble.y + "px";

    if(checkCollision(bubble)){
      score++;

      if(score > 100){
        score = 100;
      }

      updateScoreDisplay();

      setPulpisAnimation("laugh");
      popBubble(bubble);
      checkMilestones();

      setTimeout(() => {
        if(currentAnimation === "laugh" && !gameEnded){
          setPulpisAnimation("idle");
        }
      }, 700);
    }

    if(bubble.y < -150){
      bubble.element.remove();
      bubbles.splice(i, 1);
    }
  }
}

function checkCollision(bubble){
  const dx = pulpisX - (bubble.x + bubble.size / 2);
  const dy = pulpisY - (bubble.y + bubble.size / 2);

  const distance = Math.sqrt(dx * dx + dy * dy);

  return distance < SETTINGS.pulpisCollisionRadius;
}


// =========================
// BIG BUBBLE + BOOM
// =========================

function createBigBubble(){
  if(!gameStarted || gameEnded) return;

  if(!bigBubbleUnlocked){
    return;
  }

  if(bigBubbles.length >= SETTINGS.maxBigBubbles){
    return;
  }

  const bigBubble = document.createElement("img");
  bigBubble.classList.add("bubble");
  bigBubble.src = "assets/big_bubble/idle/bubble_big_0001.png";

  const size =
    SETTINGS.bigBubbleMinSize +
    Math.random() * (SETTINGS.bigBubbleMaxSize - SETTINGS.bigBubbleMinSize);

  bigBubble.style.width = size + "px";
  bigBubble.style.height = size + "px";

  const x = Math.random() * (window.innerWidth - size);

  const bigBubbleData = {
    element: bigBubble,
    x: x,
    y: window.innerHeight + size,
    size: size,

    visualX: x,
    wobble: Math.random() * Math.PI * 2,

    speed:
      SETTINGS.bigBubbleMinSpeed +
      Math.random() * (SETTINGS.bigBubbleMaxSpeed - SETTINGS.bigBubbleMinSpeed)
  };

  bigBubble.style.left = bigBubbleData.visualX + "px";
  bigBubble.style.top = bigBubbleData.y + "px";

  game.appendChild(bigBubble);
  bigBubbles.push(bigBubbleData);
}

function updateBigBubbles(){
  for(let i = bigBubbles.length - 1; i >= 0; i--){
    const bigBubble = bigBubbles[i];

    bigBubble.y -= bigBubble.speed;

    bigBubble.wobble += SETTINGS.bigBubbleWobbleSpeed;

    bigBubble.visualX =
      bigBubble.x +
      Math.sin(bigBubble.wobble) *
      SETTINGS.bigBubbleWobbleAmount;

    bigBubble.element.style.left = bigBubble.visualX + "px";
    bigBubble.element.style.top = bigBubble.y + "px";

    if(checkBigBubbleCollision(bigBubble)){
      score -= SETTINGS.bigBubblePenalty;

      if(score < 0){
        score = 0;
      }

      updateScoreDisplay();

      triggerScaredPulpis();

      createBoom(
        bigBubble.visualX + bigBubble.size / 2,
        bigBubble.y + bigBubble.size / 2
      );

      playBoom();

      setTimeout(() => {
        playOuch();
      }, SETTINGS.ouchDelay);

      bigBubble.element.remove();
      bigBubbles.splice(i, 1);

      if(score === 0){
        triggerUps();
      }
    }

    if(bigBubble.y < -250){
      bigBubble.element.remove();
      bigBubbles.splice(i, 1);
    }
  }
}

function checkBigBubbleCollision(bigBubble){
  const dx = pulpisX - (bigBubble.visualX + bigBubble.size / 2);
  const dy = pulpisY - (bigBubble.y + bigBubble.size / 2);

  const distance = Math.sqrt(dx * dx + dy * dy);

  return distance < SETTINGS.bigBubbleCollisionRadius;
}

function triggerScaredPulpis(){
  setPulpisAnimation("scared");

  if(scaredTimeout){
    clearTimeout(scaredTimeout);
  }

  scaredTimeout = setTimeout(() => {
    if(!gameEnded){
      setPulpisAnimation("idle");
    }
  }, SETTINGS.scaredDuration);
}

function createBoom(x, y){
  const boom = document.createElement("img");
  boom.classList.add("bubble");
  boom.src = "assets/boom/boom_0001.png";

  const size = 230;

  boom.style.width = size + "px";
  boom.style.height = size + "px";
  boom.style.zIndex = 20;

  const boomData = {
    element: boom,
    x: x - size / 2,
    y: y - size / 2,
    frame: 1,
    timer: 0
  };

  boom.style.left = boomData.x + "px";
  boom.style.top = boomData.y + "px";

  game.appendChild(boom);
  booms.push(boomData);
}

function updateBooms(){
  for(let i = booms.length - 1; i >= 0; i--){
    const boom = booms[i];

    boom.timer++;

    if(boom.timer >= SETTINGS.boomSpeed){
      boom.timer = 0;
      boom.frame++;

      if(boom.frame > SETTINGS.boomFrames){
        boom.element.remove();
        booms.splice(i, 1);
        continue;
      }

      boom.element.src =
        `assets/boom/boom_${padNumber(boom.frame)}.png`;
    }
  }
}


// =========================
// START
// =========================

window.addEventListener("resize", function(){
  updatePulpisLane();
});

updatePulpisLane();
pulpisX = targetPulpisX;

updateScoreDisplay();

setInterval(createBubble, SETTINGS.bubbleSpawnRate);
setInterval(createBigBubble, SETTINGS.bigBubbleSpawnRate);

function gameLoop(){
  animatePulpis();
  updatePulpisPosition();

  if(gameStarted && !gameEnded){
    updateBubbles();
    updateBigBubbles();
  }

  updateBooms();
  updateMessage();

  requestAnimationFrame(gameLoop);
}

gameLoop();