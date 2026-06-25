const lobbyScreen = document.getElementById("lobbyScreen");
const reactionScreen = document.getElementById("reactionScreen");
const catchScreen = document.getElementById("catchScreen");
const jumpScreen = document.getElementById("jumpScreen");
const resultScreen = document.getElementById("resultScreen");

const lobbyBgm = document.getElementById("lobbyBgm");
const hitSound = document.getElementById("hitSound");
const slashSound = document.getElementById("slashSound");

const startButton = document.getElementById("startButton");
const musicButton = document.getElementById("musicButton");
const howToButton = document.getElementById("howToButton");
const howToModal = document.getElementById("howToModal");
const howToCloseButton = document.getElementById("howToCloseButton");
const gameSelectButton = document.getElementById("gameSelectButton");
const gameSelectModal = document.getElementById("gameSelectModal");
const gameSelectCloseButton = document.getElementById("gameSelectCloseButton");
const selectPlayButtons = document.querySelectorAll(".select-play-button");

const backToLobbyButton = document.getElementById("backToLobbyButton");
const reactionRetryButton = document.getElementById("reactionRetryButton");
const nextCatchButton = document.getElementById("nextCatchButton");

const reactionStage = document.getElementById("reactionStage");
const reactionNinja = document.getElementById("reactionNinja");
const reactionMessage = document.getElementById("reactionMessage");
const reactionTime = document.getElementById("reactionTime");
const reactionScore = document.getElementById("reactionScore");

const catchStage = document.getElementById("catchStage");
const catchNinja = document.getElementById("catchNinja");
const catchMessage = document.getElementById("catchMessage");
const catchTime = document.getElementById("catchTime");
const catchCount = document.getElementById("catchCount");
const catchScore = document.getElementById("catchScore");
const catchRetryButton = document.getElementById("catchRetryButton");
const nextJumpButton = document.getElementById("nextJumpButton");
const catchBackButton = document.getElementById("catchBackButton");

const jumpStage = document.getElementById("jumpStage");
const runnerNinja = document.getElementById("runnerNinja");
const kunai = document.getElementById("kunai");
const jumpMessage = document.getElementById("jumpMessage");
const jumpTime = document.getElementById("jumpTime");
const jumpScore = document.getElementById("jumpScore");
const jumpStartButton = document.getElementById("jumpStartButton");
const jumpRetryButton = document.getElementById("jumpRetryButton");
const jumpBackButton = document.getElementById("jumpBackButton");
const finalRank = document.getElementById("finalRank");
const resultMessage = document.getElementById("resultMessage");
const finalReactionScore = document.getElementById("finalReactionScore");
const finalCatchScore = document.getElementById("finalCatchScore");
const finalJumpScore = document.getElementById("finalJumpScore");
const finalTotalScore = document.getElementById("finalTotalScore");
const resultLobbyButton = document.getElementById("resultLobbyButton");

const CATCH_LIMIT_SECONDS = 20;
const MAX_GAME_SCORE = 100;
const CATCH_SCORE_PER_HIT = 5;
const GRAVITY = 0.72;
const JUMP_POWER = 15.5;
const BASE_OBSTACLE_SPEED = 8.5;
const MAX_OBSTACLE_SPEED = 26;
const OBSTACLE_SPEED_GROWTH = 1.05;
const JUMP_SCORE_PER_SECOND = 2;

let fullGameMode = false;

let reactionTimer = null;
let reactionStartTime = 0;
let reactionState = "idle";
let reactionScoreValue = 0;

let catchTimer = null;
let catchMoveTimer = null;
let catchState = "idle";
let catchLeftTime = CATCH_LIMIT_SECONDS;
let catchCountValue = 0;
let catchScoreValue = 0;

let jumpAnimation = null;
let jumpState = "idle";
let jumpStartTime = 0;
let ninjaY = 0;
let ninjaVelocity = 0;
let obstacles = [];
let obstacleSpeed = BASE_OBSTACLE_SPEED;
let jumpScoreValue = 0;
let kunaiWaveCount = 1;

musicButton.addEventListener("click", (event) => {
  event.stopPropagation();

  if (lobbyBgm.paused) {
    lobbyBgm.volume = 0.45;
    lobbyBgm.play();
    musicButton.textContent = "노래재생중";
    musicButton.classList.add("is-playing");
  } else {
    lobbyBgm.pause();
    musicButton.textContent = "노래재생";
    musicButton.classList.remove("is-playing");
  }
});

howToButton.addEventListener("click", () => {
  howToModal.classList.add("is-open");
  howToModal.setAttribute("aria-hidden", "false");
});

howToCloseButton.addEventListener("click", closeHowToModal);

howToModal.addEventListener("click", (event) => {
  if (event.target === howToModal) {
    closeHowToModal();
  }
});

gameSelectButton.addEventListener("click", () => {
  gameSelectModal.classList.add("is-open");
  gameSelectModal.setAttribute("aria-hidden", "false");
});

gameSelectCloseButton.addEventListener("click", closeGameSelectModal);

gameSelectModal.addEventListener("click", (event) => {
  if (event.target === gameSelectModal) {
    closeGameSelectModal();
  }
});

selectPlayButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const gameName = button.dataset.game;

    fullGameMode = false;
    closeGameSelectModal();

    if (gameName === "reaction") {
      showReactionGame();
    }

    if (gameName === "catch") {
      showCatchGame();
    }

    if (gameName === "jump") {
      showJumpGame();
    }
  });
});

startButton.addEventListener("click", () => {
  fullGameMode = true;
  showReactionGame();
});

backToLobbyButton.addEventListener("click", showLobby);
reactionRetryButton.addEventListener("click", startReactionRound);
nextCatchButton.addEventListener("click", showCatchGame);

reactionStage.addEventListener("click", handleReactionAction);

catchNinja.addEventListener("click", (event) => {
  event.stopPropagation();
  catchEnemyNinja();
});
catchRetryButton.addEventListener("click", startCatchGame);
nextJumpButton.addEventListener("click", showJumpGame);
catchBackButton.addEventListener("click", showLobby);

jumpStage.addEventListener("click", handleJumpInput);
jumpStartButton.addEventListener("click", startJumpGame);
jumpRetryButton.addEventListener("click", startJumpGame);
jumpBackButton.addEventListener("click", showLobby);
resultLobbyButton.addEventListener("click", showLobby);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && howToModal.classList.contains("is-open")) {
    closeHowToModal();
    return;
  }

  if (event.key === "Escape" && gameSelectModal.classList.contains("is-open")) {
    closeGameSelectModal();
    return;
  }

  if (event.code !== "Space" || event.repeat) {
    return;
  }

  if (reactionScreen.classList.contains("active")) {
    event.preventDefault();
    handleReactionAction();
  }

  if (jumpScreen.classList.contains("active")) {
    event.preventDefault();
    handleJumpInput();
  }
});

function closeHowToModal() {
  howToModal.classList.remove("is-open");
  howToModal.setAttribute("aria-hidden", "true");
}

function closeGameSelectModal() {
  gameSelectModal.classList.remove("is-open");
  gameSelectModal.setAttribute("aria-hidden", "true");
}

function handleReactionAction() {
  if (reactionState === "waiting") {
    clearTimeout(reactionTimer);
    reactionMessage.textContent = "너무 빨랐습니다! 다시 집중하세요.";
    reactionState = "idle";
    reactionRetryButton.classList.add("is-visible");
    nextCatchButton.classList.remove("is-visible");
    return;
  }

  if (reactionState !== "appeared") {
    return;
  }

  const reactionMs = Math.round(performance.now() - reactionStartTime);
  const score = getReactionScore(reactionMs);

  hitSound.currentTime = 0;
  hitSound.play();

  reactionState = "result";
  reactionScoreValue = score;
  reactionNinja.classList.remove("is-visible");
  reactionTime.textContent = `${reactionMs}ms`;
  reactionScore.textContent = `${score}점`;
  reactionMessage.textContent = fullGameMode
    ? "성공! 다음시험 버튼을 눌러 닌자잡기 시험으로 이동하세요."
    : "성공! 닌자의 움직임을 읽었습니다.";

  if (fullGameMode) {
    reactionRetryButton.classList.remove("is-visible");
    nextCatchButton.classList.add("is-visible");
  } else {
    reactionRetryButton.classList.add("is-visible");
    nextCatchButton.classList.remove("is-visible");
  }
}

function showLobby() {
  clearTimeout(reactionTimer);
  clearInterval(catchTimer);
  clearTimeout(catchMoveTimer);
  cancelAnimationFrame(jumpAnimation);

  reactionState = "idle";
  catchState = "idle";
  jumpState = "idle";
  fullGameMode = false;

  reactionScreen.classList.remove("active");
  catchScreen.classList.remove("active");
  jumpScreen.classList.remove("active");
  resultScreen.classList.remove("active");
  lobbyScreen.classList.add("active");
}

function showReactionGame() {
  lobbyScreen.classList.remove("active");
  catchScreen.classList.remove("active");
  jumpScreen.classList.remove("active");
  resultScreen.classList.remove("active");
  reactionScreen.classList.add("active");
  startReactionRound();
}

function startReactionRound() {
  clearTimeout(reactionTimer);

  reactionState = "waiting";
  reactionScoreValue = 0;
  reactionNinja.classList.remove("is-visible");
  reactionRetryButton.classList.remove("is-visible");
  nextCatchButton.classList.remove("is-visible");
  reactionTime.textContent = "-";
  reactionScore.textContent = "-";
  reactionMessage.textContent = "준비... 닌자가 나타나면 바로 클릭!";

  const delay = getRandomDelay(1500, 4000);

  reactionTimer = setTimeout(() => {
    reactionState = "appeared";
    reactionStartTime = performance.now();
    reactionMessage.textContent = "지금!";
    reactionNinja.classList.add("is-visible");
  }, delay);
}

function showCatchGame() {
  reactionScreen.classList.remove("active");
  lobbyScreen.classList.remove("active");
  jumpScreen.classList.remove("active");
  resultScreen.classList.remove("active");
  catchScreen.classList.add("active");
  startCatchGame();
}

function startCatchGame() {
  clearInterval(catchTimer);
  clearTimeout(catchMoveTimer);

  catchState = "playing";
  catchLeftTime = CATCH_LIMIT_SECONDS;
  catchCountValue = 0;
  catchScoreValue = 0;

  catchTime.textContent = catchLeftTime;
  catchCount.textContent = catchCountValue;
  catchScore.textContent = catchScoreValue;
  catchMessage.textContent = "적 닌자를 클릭하세요!";
  catchRetryButton.classList.remove("is-visible");
  nextJumpButton.classList.remove("is-visible");
  catchNinja.classList.add("is-visible");

  moveCatchNinja();
  scheduleCatchNinjaMove();

  catchTimer = setInterval(() => {
    catchLeftTime -= 1;
    catchTime.textContent = catchLeftTime;

    if (catchLeftTime <= 0) {
      finishCatchGame();
    }
  }, 1000);
}

function catchEnemyNinja() {
  if (catchState !== "playing") {
    return;
  }

  catchCountValue += 1;
  catchScoreValue = Math.min(catchCountValue * CATCH_SCORE_PER_HIT, MAX_GAME_SCORE);

  slashSound.currentTime = 0;
  slashSound.play();

  catchCount.textContent = catchCountValue;
  catchScore.textContent = catchScoreValue;
  catchMessage.textContent = "명중!";

  if (catchScoreValue >= MAX_GAME_SCORE) {
    finishCatchGame(true);
    return;
  }

  moveCatchNinja();
  scheduleCatchNinjaMove();
}

function scheduleCatchNinjaMove() {
  clearTimeout(catchMoveTimer);

  catchMoveTimer = setTimeout(() => {
    if (catchState !== "playing") {
      return;
    }

    catchMessage.textContent = "놓치지 마세요!";
    moveCatchNinja();
    scheduleCatchNinjaMove();
  }, getRandomDelay(700, 1300));
}

function moveCatchNinja() {
  const stageWidth = catchStage.clientWidth;
  const stageHeight = catchStage.clientHeight;
  const ninjaWidth = catchNinja.offsetWidth;
  const ninjaHeight = catchNinja.offsetHeight;

  const maxX = Math.max(stageWidth - ninjaWidth, 0);
  const maxY = Math.max(stageHeight - ninjaHeight, 0);
  const x = getRandomDelay(0, maxX);
  const y = getRandomDelay(0, maxY);

  catchNinja.style.left = `${x}px`;
  catchNinja.style.top = `${y}px`;
}

function finishCatchGame(isPerfect = false) {
  clearInterval(catchTimer);
  clearTimeout(catchMoveTimer);

  catchState = "result";
  catchNinja.classList.remove("is-visible");
  catchRetryButton.classList.add("is-visible");

  if (fullGameMode) {
    nextJumpButton.classList.add("is-visible");
    catchMessage.textContent = isPerfect
      ? "100점입니다! 다음시험 버튼을 눌러 쿠나이 피하기 시험으로 이동하세요."
      : "시험 종료! 다음시험 버튼을 눌러 쿠나이 피하기 시험으로 이동하세요.";
  } else {
    nextJumpButton.classList.remove("is-visible");
    catchMessage.textContent = isPerfect
      ? "100점입니다!"
      : `시험 종료! 닌자 ${catchCountValue}명을 잡았습니다.`;
  }
}

function showJumpGame() {
  catchScreen.classList.remove("active");
  reactionScreen.classList.remove("active");
  lobbyScreen.classList.remove("active");
  resultScreen.classList.remove("active");
  jumpScreen.classList.add("active");
  resetJumpGame();
}

function resetJumpGame() {
  cancelAnimationFrame(jumpAnimation);

  jumpState = "ready";
  ninjaY = getJumpGroundY();
  ninjaVelocity = 0;
  obstacleSpeed = BASE_OBSTACLE_SPEED;
  jumpScoreValue = 0;
  kunaiWaveCount = 1;

  setupKunaiObstacles();
  spawnKunaiWave(0);
  runnerNinja.style.bottom = `${ninjaY}px`;
  jumpTime.textContent = "0.0";
  jumpScore.textContent = "0";
  jumpMessage.textContent = "시작 버튼을 누른 뒤 스페이스바 또는 클릭으로 점프하세요.";
  jumpStartButton.classList.add("is-visible");
  jumpRetryButton.classList.remove("is-visible");
}

function startJumpGame() {
  cancelAnimationFrame(jumpAnimation);

  jumpState = "playing";
  jumpStartTime = performance.now();
  ninjaY = getJumpGroundY();
  ninjaVelocity = 0;
  obstacleSpeed = BASE_OBSTACLE_SPEED;
  kunaiWaveCount = 1;

  setupKunaiObstacles();
  spawnKunaiWave(0);
  runnerNinja.style.bottom = `${ninjaY}px`;
  jumpMessage.textContent = "쿠나이를 뛰어넘으세요!";
  jumpStartButton.classList.remove("is-visible");
  jumpRetryButton.classList.remove("is-visible");
  jumpAnimation = requestAnimationFrame(updateJumpGame);
}

function handleJumpInput() {
  if (jumpState === "ready") {
    startJumpGame();
    return;
  }

  const groundY = getJumpGroundY();

  if (jumpState !== "playing" || ninjaY > groundY) {
    return;
  }

  ninjaVelocity = JUMP_POWER;
}

function updateJumpGame() {
  if (jumpState !== "playing") {
    return;
  }

  ninjaVelocity -= GRAVITY;
  ninjaY += ninjaVelocity;

  const groundY = getJumpGroundY();

  if (ninjaY <= groundY) {
    ninjaY = groundY;
    ninjaVelocity = 0;
  }

  const elapsed = (performance.now() - jumpStartTime) / 1000;
  jumpScoreValue = Math.min(Math.floor(elapsed * JUMP_SCORE_PER_SECOND), MAX_GAME_SCORE);
  obstacleSpeed = Math.min(BASE_OBSTACLE_SPEED + elapsed * OBSTACLE_SPEED_GROWTH, MAX_OBSTACLE_SPEED);

  runnerNinja.style.bottom = `${ninjaY}px`;
  updateKunaiObstacles(elapsed);
  jumpTime.textContent = elapsed.toFixed(1);
  jumpScore.textContent = jumpScoreValue;

  if (jumpScoreValue >= MAX_GAME_SCORE) {
    finishJumpGame(true);
    return;
  }

  if (obstacles.some((obstacle) => obstacle.active && isJumpColliding(obstacle.element))) {
    finishJumpGame(false);
    return;
  }

  jumpAnimation = requestAnimationFrame(updateJumpGame);
}

function finishJumpGame(isPerfect = false) {
  jumpState = "result";
  cancelAnimationFrame(jumpAnimation);

  const totalScore = reactionScoreValue + catchScoreValue + jumpScoreValue;
  jumpMessage.textContent = fullGameMode
    ? isPerfect
      ? "100점입니다! 최종 결과 화면으로 이동합니다."
      : "시험 종료! 최종 결과 화면으로 이동합니다."
    : isPerfect
      ? "100점입니다!"
      : `시험 종료! ${jumpScoreValue}점을 기록했습니다.`;
  jumpStartButton.classList.remove("is-visible");
  jumpRetryButton.classList.add("is-visible");

  if (fullGameMode) {
    jumpRetryButton.classList.remove("is-visible");
    setTimeout(() => {
      showResultScreen(totalScore);
    }, 1200);
  }
}

function showResultScreen(totalScore) {
  const rankInfo = getRankInfo(totalScore);

  jumpScreen.classList.remove("active");
  resultScreen.classList.add("active");

  finalReactionScore.textContent = `${reactionScoreValue}점`;
  finalCatchScore.textContent = `${catchScoreValue}점`;
  finalJumpScore.textContent = `${jumpScoreValue}점`;
  finalTotalScore.textContent = `${totalScore}점`;
  finalRank.textContent = rankInfo.rank;
  finalRank.className = `rank-badge rank-${rankInfo.rank.toLowerCase()}`;
  resultMessage.textContent = rankInfo.message;
}

function getRankInfo(totalScore) {
  if (totalScore >= 260) {
    return { rank: "S", message: "전설급 닌자입니다. 닌자 학교의 자랑입니다!" };
  }

  if (totalScore >= 220) {
    return { rank: "A", message: "상급 닌자입니다. 실전 감각이 아주 좋습니다." };
  }

  if (totalScore >= 170) {
    return { rank: "B", message: "훌륭한 닌자입니다. 조금만 더 수련하면 상급입니다." };
  }

  if (totalScore >= 120) {
    return { rank: "C", message: "기본기는 갖췄습니다. 더 빠르고 침착하게 움직여보세요." };
  }

  return { rank: "D", message: "수련이 더 필요합니다. 다시 도전해 닌자의 자질을 보여주세요!" };
}

function isColliding(firstElement, secondElement) {
  const first = firstElement.getBoundingClientRect();
  const second = secondElement.getBoundingClientRect();
  const padding = 18;

  return !(
    first.right - padding < second.left + padding ||
    first.left + padding > second.right - padding ||
    first.bottom - padding < second.top + padding ||
    first.top + padding > second.bottom - padding
  );
}

function isJumpColliding(obstacleElement) {
  const ninja = runnerNinja.getBoundingClientRect();
  const obstacle = obstacleElement.getBoundingClientRect();

  const ninjaHitBox = {
    left: ninja.left + ninja.width * 0.18,
    right: ninja.right - ninja.width * 0.16,
    top: ninja.top + ninja.height * 0.28,
    bottom: ninja.bottom - ninja.height * 0.08
  };

  const obstacleHitBox = {
    left: obstacle.left + obstacle.width * 0.08,
    right: obstacle.right - obstacle.width * 0.08,
    top: obstacle.top + obstacle.height * 0.12,
    bottom: obstacle.bottom - obstacle.height * 0.12
  };

  return !(
    ninjaHitBox.right < obstacleHitBox.left ||
    ninjaHitBox.left > obstacleHitBox.right ||
    ninjaHitBox.bottom < obstacleHitBox.top ||
    ninjaHitBox.top > obstacleHitBox.bottom
  );
}

function setupKunaiObstacles() {
  if (obstacles.length > 0) {
    return;
  }

  obstacles = [
    { element: kunai, x: 0, active: true },
    { element: kunai.cloneNode(true), x: 0, active: false },
    { element: kunai.cloneNode(true), x: 0, active: false }
  ];

  obstacles.slice(1).forEach((obstacle) => {
    obstacle.element.removeAttribute("id");
    jumpStage.appendChild(obstacle.element);
  });
}

function updateKunaiObstacles(elapsed) {
  obstacles.forEach((obstacle, index) => {
    if (!obstacle.active) {
      obstacle.element.classList.add("is-hidden");
      return;
    }

    obstacle.x -= obstacleSpeed;
    obstacle.element.classList.remove("is-hidden");
    obstacle.element.style.left = `${obstacle.x}px`;
  });

  const wavePassed = obstacles
    .filter((obstacle) => obstacle.active)
    .every((obstacle) => obstacle.x < -120);

  if (wavePassed) {
    spawnKunaiWave(elapsed);
  }
}

function spawnKunaiWave(elapsed) {
  const stageWidth = jumpStage.clientWidth;
  const startX = stageWidth + getRandomDelay(420, 760);
  const clusterGap = getRandomDelay(92, 116);

  kunaiWaveCount = chooseKunaiWaveCount(elapsed);

  obstacles.forEach((obstacle, index) => {
    obstacle.active = index < kunaiWaveCount;
    obstacle.x = startX + index * clusterGap;
    obstacle.element.style.left = `${obstacle.x}px`;
    obstacle.element.classList.toggle("is-hidden", !obstacle.active);
  });
}

function chooseKunaiWaveCount(elapsed) {
  if (elapsed >= 18) {
    return getRandomDelay(1, 3);
  }

  if (elapsed >= 8) {
    return getRandomDelay(1, 2);
  }

  return 1;
}

function getJumpGroundY() {
  const value = getComputedStyle(jumpStage).getPropertyValue("--jump-ground");
  return Number.parseFloat(value) || 0;
}

function getRandomDelay(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getReactionScore(ms) {
  if (ms <= 200) return 100;
  if (ms <= 300) return 90;
  if (ms <= 400) return 80;
  if (ms <= 500) return 70;
  if (ms <= 700) return 50;
  if (ms <= 1000) return 30;
  return 10;
}
