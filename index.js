(() => {
  const colors = ["green", "red", "yellow", "blue"];
  const title = document.querySelector("#level-title");
  const highScoreDisplay = document.querySelector("#high-score");
  const scoreDisplay = document.querySelector("#current-score");
  const strictButton = document.querySelector("#strict-btn");
  const sounds = Object.fromEntries([...colors, "wrong"].map((name) => {
    const audio = new Audio(`./sounds/${name}.mp3`);
    audio.preload = "auto";
    return [name, audio];
  }));

  let pattern = [];
  let userStep = 0;
  let level = 0;
  let score = 0;
  let active = false;
  let acceptingInput = false;
  let strict = false;
  let sequenceTimer;
  let highScore = Number(localStorage.getItem("simonHighScore")) || 0;
  highScoreDisplay.textContent = highScore;

  function sound(name) {
    const audio = sounds[name];
    if (!audio) return;
    audio.currentTime = 0;
    audio.play().catch(() => {});
  }

  function flash(color, userAction = false) {
    const button = document.getElementById(color);
    if (!button) return;
    sound(color);
    button.classList.add("pressed");
    if (userAction) button.style.opacity = "0.55";
    window.setTimeout(() => {
      button.classList.remove("pressed");
      button.style.opacity = "";
    }, 220);
  }

  function reset() {
    window.clearTimeout(sequenceTimer);
    pattern = [];
    userStep = 0;
    level = 0;
    score = 0;
    active = false;
    acceptingInput = false;
    scoreDisplay.textContent = "0";
    title.textContent = "Press Any Key to Start";
  }

  function begin() {
    if (active) return;
    window.clearTimeout(sequenceTimer);
    pattern = [];
    level = 0;
    score = 0;
    active = true;
    nextRound();
  }

  function nextRound() {
    level += 1;
    userStep = 0;
    pattern.push(Math.floor(Math.random() * colors.length));
    title.textContent = `Level ${level}`;
    acceptingInput = false;
    let index = 0;
    const showNext = () => {
      if (index >= pattern.length) {
        acceptingInput = true;
        return;
      }
      flash(colors[pattern[index++]]);
      sequenceTimer = window.setTimeout(showNext, 750);
    };
    sequenceTimer = window.setTimeout(showNext, 350);
  }

  function gameOver() {
    acceptingInput = false;
    document.body.classList.add("game-over");
    sound("wrong");
    window.setTimeout(() => document.body.classList.remove("game-over"), 250);
    if (strict) {
      active = false;
      title.textContent = "Game Over! Press Any Key to Restart";
      score = 0;
      scoreDisplay.textContent = "0";
    } else {
      title.textContent = "Wrong! Watch the sequence again";
      userStep = 0;
      sequenceTimer = window.setTimeout(() => {
        title.textContent = `Level ${level}`;
        let index = 0;
        const showNext = () => {
          if (index >= pattern.length) {
            acceptingInput = true;
            return;
          }
          flash(colors[pattern[index++]]);
          sequenceTimer = window.setTimeout(showNext, 750);
        };
        showNext();
      }, 900);
    }
  }

  document.querySelectorAll(".btn").forEach((button) => {
    button.addEventListener("click", () => {
      if (!active) { begin(); return; }
      if (!acceptingInput) return;
      const choice = colors.indexOf(button.id);
      flash(button.id, true);
      if (choice !== pattern[userStep]) { gameOver(); return; }
      userStep += 1;
      if (userStep === pattern.length) {
        acceptingInput = false;
        score += level * 10;
        scoreDisplay.textContent = score;
        if (score > highScore) {
          highScore = score;
          highScoreDisplay.textContent = highScore;
          localStorage.setItem("simonHighScore", String(highScore));
        }
        sequenceTimer = window.setTimeout(nextRound, 900);
      }
    });
  });

  strictButton.addEventListener("click", () => {
    strict = !strict;
    strictButton.classList.toggle("strict-on", strict);
    strictButton.textContent = `Strict Mode: ${strict ? "ON" : "OFF"}`;
  });
  document.querySelector("#restart-btn").addEventListener("click", reset);
  document.addEventListener("keydown", (event) => {
    if (!active && !["BUTTON", "DIV"].includes(event.target.tagName)) begin();
  });
})();
