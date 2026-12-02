// The Vowel Thief — bootstrap: wires the keyboard and the buttons to the
// game, runs the clock, and re-renders when the state changes. The rules
// live in game.js; this file only listens and paints.
import { newGame, startPlaying, typeVowel, undoVowel, useHint, tick, advanceWord } from './game.js';
import { render } from './render.js';
import { shotFromUrl, applyShot } from './shots.js';
import { VOWELS } from './words.js';

const game = newGame();
let lastTime = performance.now();
let solvePauseUntil = 0;
let wrongSlot = null;

function paint() {
  game.wrongSlot = wrongSlot;
  render(game);
}

function start() {
  startPlaying(game);
  solvePauseUntil = 0;
  paint();
}

function onVowel(vowel) {
  if (game.screen !== 'playing') return;
  const before = game.current;
  const result = typeVowel(game, vowel);
  if (result === 'wrong') {
    // Find the slot the player was aiming at, so it can shake.
    const cur = game.current;
    if (cur) {
      const slot = cur.stolen.findIndex((taken, i) => taken && cur.filled[i] === '');
      wrongSlot = slot >= 0 ? slot : null;
      setTimeout(() => { wrongSlot = null; paint(); }, 350);
    }
  }
  if (result === 'solved') {
    solvePauseUntil = performance.now() + 1400;
  }
  if (game.screen === 'over') {
    // The last heart went on a wrong vowel: the game ended mid-word.
    paint();
    return;
  }
  paint();
}

function frame(now) {
  const dt = Math.min(0.1, (now - lastTime) / 1000);
  lastTime = now;
  if (game.screen === 'playing' && game.current && !game.current.solvedNow) {
    const timedOut = tick(game, dt);
    if (timedOut && game.screen === 'playing') paint();
    else if (game.current) paintTimerOnly();
  } else if (game.screen === 'playing' && game.current && game.current.solvedNow && now >= solvePauseUntil) {
    advanceWord(game);
    paint();
  }
  requestAnimationFrame(frame);
}

// The clock ticks every frame; repainting the timer bar is cheap, the
// tiles only rebuild when their key changes (see render.js).
function paintTimerOnly() {
  const cur = game.current;
  if (!cur) return;
  const secs = Math.ceil(cur.timeLeft);
  const timer = document.getElementById('hud-timer');
  if (timer) timer.textContent = `${secs}s left`;
  const fill = document.getElementById('timerfill');
  if (fill) {
    fill.style.width = `${(cur.timeLeft / cur.timeMax) * 100}%`;
    fill.classList.toggle('low', cur.timeLeft <= 6);
  }
}

document.querySelectorAll('.vowel').forEach((btn) => {
  btn.addEventListener('click', () => onVowel(btn.dataset.vowel));
});
document.getElementById('hint').addEventListener('click', () => {
  if (game.screen !== 'playing') return;
  const before = game.current;
  if (useHint(game)) {
    if (game.current && game.current.solvedNow) solvePauseUntil = performance.now() + 1400;
    paint();
  }
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toUpperCase();
  if (key === 'ENTER') {
    if (game.screen === 'title' || game.screen === 'over') start();
    return;
  }
  if (game.screen !== 'playing') return;
  if (VOWELS.includes(key)) onVowel(key);
  else if (key === 'BACKSPACE') { undoVowel(game); paint(); }
  else if (key === 'H') {
    if (useHint(game)) {
      if (game.current && game.current.solvedNow) solvePauseUntil = performance.now() + 1400;
      paint();
    }
  } else if (key === 'R') start();
});

// A staged screenshot scene (?shot=...) parks the game and signals when
// the frame is ready; otherwise the title screen waits for the player.
const shot = shotFromUrl();
if (shot) {
  applyShot(game, shot);
} else {
  paint();
  requestAnimationFrame(frame);
}
