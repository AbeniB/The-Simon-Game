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
  
  const sounds = {
    green: new Audio("./sounds/green.mp3"),
    red: new Audio("./sounds/red.mp3"),
    yellow: new Audio("./sounds/yellow.mp3"),
    blue: new Audio("./sounds/blue.mp3"),
    wrong: new Audio("./sounds/wrong.mp3")
  };
  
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
  
  $('.btn').click(function() {
    if (!gameState.canClick || !gameState.isPlaying) return;
    
    const color = $(this).attr('id');
    const number = parseInt($(this).data('key'));
    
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
    
    // Correct input - check if sequence complete
    if (gameState.userPattern.length === gameState.pattern.length) {
      gameState.level++;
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
    sounds.wrong.play();
    $("body").addClass('game-over');
    gameState.canClick = false;
    gameState.isPlaying = false;
    
    setTimeout(() => {
      $("body").removeClass('game-over');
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
  elements.strictBtn.click(function() {
    gameState.strictMode = !gameState.strictMode;
    $(this).toggleClass('strict-on');
    $(this).text(`Strict Mode: ${gameState.strictMode ? 'ON' : 'OFF'}`);
  });
  
  // Restart game
  elements.restartBtn.click(initGame);
  
  $(document).keypress(startGame);
  
  function getColorFromNumber(num) {
    switch(num) {
      case 1: return 'green';
      case 2: return 'red';
      case 3: return 'yellow';
      case 4: return 'blue';
      default: return '';
    }
  }
  
  function animateButton(color, isUserClick) {
    const button = $(`#${color}`);
    sounds[color].currentTime = 0;
    sounds[color].play();
    
    if (isUserClick) {
      button.addClass('pressed');
      setTimeout(() => {
        button.removeClass('pressed');
      }, 200);
    } else {
      button.animate({opacity: 0.3}, 200).animate({opacity: 1}, 200);
    }
  }
  
  // Initialize game on load
  $(document).ready(initGame);