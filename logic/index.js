const maze = document.getElementById("maze");
const timerEl = document.getElementById("timer");

const startEl = document.querySelector(".start");
const finishEl = document.querySelector(".finish");
const walls = document.querySelectorAll(".wall");
const traps = document.querySelectorAll(".trap");

const SIZE = 400;
const MIN_LEN = 80;
const MAX_LEN = 200;

let isPlaying = false;
let isLocked = false;
let startTime = 0;
let timer = 0;
let interval;

// ===== TIMER =====
function startTimer() {
  clearInterval(interval);
  timer = 0;

  interval = setInterval(() => {
    timer++;
    let m = String(Math.floor(timer / 60)).padStart(2, "0");
    let s = String(timer % 60).padStart(2, "0");
    timerEl.textContent = `${m}:${s}`;
  }, 1000);
}

function stopTimer() {
  clearInterval(interval);
}

// ===== RANDOM EDGE =====
function randomEdgePos(el) {
  let side = Math.floor(Math.random() * 4);
  let x, y;

  const size = 50;

  if (side === 0) {
    x = 0;
    y = Math.random() * (SIZE - size);
  }
  if (side === 1) {
    x = SIZE - size;
    y = Math.random() * (SIZE - size);
  }
  if (side === 2) {
    x = Math.random() * (SIZE - size);
    y = 0;
  }
  if (side === 3) {
    x = Math.random() * (SIZE - size);
    y = SIZE - size;
  }

  el.style.left = x + "px";
  el.style.top = y + "px";
}
// ===== CHECK NEAR =====
function isNear(a, b, dist = 80) {
  return Math.abs(a.x - b.x) < dist && Math.abs(a.y - b.y) < dist;
}

// ===== RANDOM LINE =====
function randomLine(el, isTrap = false) {
  let tries = 0;

  while (tries < 50) {
    let length = Math.random() * (MAX_LEN - MIN_LEN) + MIN_LEN;

    let angles = [0, 90, 45, -45];
    let angle = angles[Math.floor(Math.random() * angles.length)];

    let maxX = SIZE - length;
    let maxY = SIZE - length;

    let x = Math.random() * maxX;
    let y = Math.random() * maxY;

    let pos = { x, y };

    let startPos = {
      x: parseFloat(startEl.style.left),
      y: parseFloat(startEl.style.top),
    };

    let finishPos = {
      x: parseFloat(finishEl.style.left),
      y: parseFloat(finishEl.style.top),
    };

    if (isNear(pos, startPos) || isNear(pos, finishPos)) {
      tries++;
      continue;
    }

    let overlap = false;
    document.querySelectorAll(".wall, .trap").forEach((other) => {
      if (other === el) return;

      let ox = parseFloat(other.style.left) || 0;
      let oy = parseFloat(other.style.top) || 0;

      if (Math.abs(ox - x) < 50 && Math.abs(oy - y) < 50) {
        overlap = true;
      }
    });

    if (overlap) {
      tries++;
      continue;
    }

    el.style.left = x + "px";
    el.style.top = y + "px";
    el.style.width = length + "px";
    el.style.height = "10px";
    el.style.transform = `rotate(${angle}deg)`;

    el.style.backgroundColor = isTrap ? "orange" : "black";

    let rect = el.getBoundingClientRect();
    let mazeRect = maze.getBoundingClientRect();

    if (
      rect.left < mazeRect.left ||
      rect.right > mazeRect.right ||
      rect.top < mazeRect.top ||
      rect.bottom > mazeRect.bottom
    ) {
      tries++;
      continue;
    }

    return;
  }

  el.style.left = "20px";
  el.style.top = "20px";
}

// ===== BLOCK KHI QUÁ GẦN =====
function blockIfTooClose() {
  let sx = parseFloat(startEl.style.left);
  let sy = parseFloat(startEl.style.top);

  let fx = parseFloat(finishEl.style.left);
  let fy = parseFloat(finishEl.style.top);

  let dist = Math.hypot(sx - fx, sy - fy);

  if (dist < 250) {
    let midX = (sx + fx) / 2;
    let midY = (sy + fy) / 2;

    let angle = (Math.atan2(fy - sy, fx - sx) * 180) / Math.PI;

    for (let i = 0; i < 2; i++) {
      let blocker = walls[i];

      blocker.style.left = midX + "px";
      blocker.style.top = midY + "px";
      blocker.style.width = "220px";
      blocker.style.height = "10px";

      blocker.style.transform = `rotate(${angle + 90 + i * 30}deg)`;
    }
  }
}

// ===== RESET PLAYER =====
function resetPlayer() {
  isPlaying = false;
  isLocked = true;
  startTime = 0;
  stopTimer();
}

// ===== RESET GAME =====
function resetGame() {
  let tries = 0;

  do {
    randomEdgePos(startEl);
    randomEdgePos(finishEl);

    let sx = parseFloat(startEl.style.left);
    let sy = parseFloat(startEl.style.top);
    let fx = parseFloat(finishEl.style.left);
    let fy = parseFloat(finishEl.style.top);

    var dist = Math.hypot(sx - fx, sy - fy);
    tries++;
  } while (dist < 250 && tries < 50);

  walls.forEach((w) => {
    randomLine(w, false);
  });

  traps.forEach((t) => {
    randomLine(t, true);
  });

  blockIfTooClose();

  isLocked = false;
  resetPlayer();
  timerEl.textContent = "00:00";
}

// ===== EVENTS =====
startEl.addEventListener("mouseenter", () => {
  if (isLocked) {
    isLocked = false;
    timerEl.textContent = "00:00";
  }

  if (!isPlaying) {
    isPlaying = true;
    startTime = Date.now();
    startTimer();
  }
});

walls.forEach((w) => {
  w.addEventListener("mouseenter", () => {
    if (isPlaying && !isLocked) {
      alert("Thua cuộc!");
      resetPlayer();
    }
  });
});

traps.forEach((t) => {
  t.addEventListener("mouseenter", () => {
    if (isPlaying && !isLocked) {
      alert("Thua cuộc!");
      resetPlayer();
    }
  });
});

finishEl.addEventListener("mouseenter", () => {
  if (isLocked) return;

  if (!isPlaying) {
    alert("Thua cuộc!");
    resetPlayer();
    return;
  }

  let t = Date.now() - startTime;

  if (t < 1000) {
    alert("Thua cuộc!");
    resetPlayer();
  } else {
    alert("Thành công!");
    resetGame();
  }
});

maze.addEventListener("mouseleave", () => {
  if (isPlaying && !isLocked) {
    alert("Thua cuộc!");
    resetPlayer();
  }
});

// INIT
resetGame();
