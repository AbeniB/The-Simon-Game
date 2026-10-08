// Game state management
const gameState = {
  pattern: [],
  userPattern: [],
  level: 0,
  isPlaying: false,
  strictMode: false,
  highScore: 0,
  currentScore: 0,
  canClick: false
};

const soundPaths = {
  green: "./sounds/green.mp3",
  red: "./sounds/red.mp3",
  yellow: "./sounds/yellow.mp3",
  blue: "./sounds/blue.mp3",
  wrong: "./sounds/wrong.mp3"
};

const sounds = {};

function createSound(key) {
  try {
    const audio = new Audio(soundPaths[key]);
    audio.preload = "auto";
    return audio;
  } catch (error) {
    console.warn(`Could not create ${key} sound:`, error);
    return null;
  }
}

function initSounds() {
  Object.keys(soundPaths).forEach((key) => {
    sounds[key] = createSound(key);
  });
}

const elements = {
  levelTitle: $("#level-title"),
  highScore: $("#high-score"),
  currentScore: $("#current-score"),
  strictBtn: $("#strict-btn"),
  restartBtn: $("#restart-btn")
};

function initGame() {
  gameState.pattern = [];
  gameState.userPattern = [];
  gameState.level = 0;
  gameState.isPlaying = false;
  gameState.canClick = false;
  gameState.currentScore = 0;
  updateScores();
  elements.levelTitle.text("Press Any Key to Start");
}

function startGame() {
  if (gameState.isPlaying) return;

  gameState.pattern = [];
  gameState.userPattern = [];
  gameState.level = 1;
  gameState.isPlaying = true;
  gameState.currentScore = 0;
  updateScores();

  addSequence();
  playSequence();
}

function addSequence() {
  const randomNum = Math.floor(Math.random() * 4) + 1;
  gameState.pattern.push(randomNum);
}

function playSequence() {
  gameState.canClick = false;
  elements.levelTitle.text(`Level ${gameState.level}`);

  let i = 0;
  const interval = setInterval(() => {
    const color = getColorFromNumber(gameState.pattern[i]);
    animateButton(color, false);

    i++;
    if (i >= gameState.pattern.length) {
      clearInterval(interval);
      setTimeout(() => {
        gameState.userPattern = [];
        gameState.canClick = true;
      }, 500);
    }
  }, 800);
}

$(".btn").on("click", function () {
  if (!gameState.canClick || !gameState.isPlaying) return;

  const color = $(this).attr("id");
  const number = parseInt($(this).data("key"), 10);

  animateButton(color, true);
  gameState.userPattern.push(number);

  checkUserInput();
});

function checkUserInput() {
  const currentIndex = gameState.userPattern.length - 1;

  if (gameState.userPattern[currentIndex] !== gameState.pattern[currentIndex]) {
    gameOver();
    return;
  }

  if (gameState.userPattern.length === gameState.pattern.length) {
    gameState.level += 1;
    gameState.currentScore += 10 * gameState.level;
    updateScores();

    gameState.canClick = false;
    setTimeout(() => {
      addSequence();
      playSequence();
    }, 1000);
  }
}

function gameOver() {
  playSound("wrong");
  $("body").addClass("game-over");
  gameState.canClick = false;
  gameState.isPlaying = false;

  setTimeout(() => {
    $("body").removeClass("game-over");
  }, 300);

  if (gameState.strictMode) {
    elements.levelTitle.text("Game Over! Press Any Key to Restart");
    gameState.currentScore = 0;
  } else {
    elements.levelTitle.text("Wrong! Try Again");
    setTimeout(() => {
      gameState.userPattern = [];
      gameState.canClick = true;
      playSequence();
    }, 1500);
  }

  updateScores();
}

function updateScores() {
  elements.currentScore.text(gameState.currentScore);

  if (gameState.currentScore > gameState.highScore) {
    gameState.highScore = gameState.currentScore;
    elements.highScore.text(gameState.highScore);
  }
}

// Toggle strict mode
$("#strict-btn").on("click", function () {
  gameState.strictMode = !gameState.strictMode;
  $(this).toggleClass("strict-on");
  $(this).text(`Strict Mode: ${gameState.strictMode ? "ON" : "OFF"}`);
});

// Restart game
$("#restart-btn").on("click", function () {
  initGame();
});

function startKeyHandler(event) {
  const key = event.key;
  const isPrintableKey = /^[a-z0-9]$/i.test(key) || key === " " || key === "Enter";

  if (!isPrintableKey && !(key === "ArrowUp" || key === "ArrowDown" || key === "ArrowLeft" || key === "ArrowRight")) {
    return;
  }

  if (event.target && ["BUTTON", "DIV"].includes(event.target.tagName)) {
    return;
  }

  event.preventDefault();
  startGame();
}

$(document).on("keydown", startKeyHandler);

function getColorFromNumber(num) {
  switch (num) {
    case 1:
      return "green";
    case 2:
      return "red";
    case 3:
      return "yellow";
    case 4:
      return "blue";
    default:
      return "";
  }
}

function playSound(color) {
  const sound = sounds[color];
  if (!sound) return;

  try {
    sound.currentTime = 0;
    const playPromise = sound.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {});
    }
  } catch (error) {
    console.warn(`Could not play ${color} sound:`, error);
  }
}

function animateButton(color, isUserClick) {
  const button = $(`#${color}`);
  if (!button.length) return;

  playSound(color);

  if (isUserClick) {
    button.addClass("pressed");
    setTimeout(() => {
      button.removeClass("pressed");
    }, 200);
  } else {
    button.animate({ opacity: 0.3 }, 200).animate({ opacity: 1 }, 200);
  }
}

// Initialize game on load
$(document).ready(function () {
  initSounds();
  initGame();
});
