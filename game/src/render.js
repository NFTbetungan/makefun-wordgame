// The Vowel Thief — everything the player sees: the HUD, the letter
// tiles, the vowel buttons, the title screen and the results screen.
// It only draws the state game.js owns; it never decides a rule.
import { WORDS_PER_GAME, gradeFor } from './game.js';
import { VOWELS } from './words.js';

const $ = (id) => document.getElementById(id);

let tilesBuiltFor = '';

export function render(game) {
  const playing = game.screen === 'playing';
  const over = game.screen === 'over';

  $('title').classList.toggle('hidden', game.screen !== 'title');
  $('results').classList.toggle('hidden', !over);
  $('hud').classList.toggle('hidden', !playing);
  $('timerbar').classList.toggle('hidden', !playing);
  $('board').classList.toggle('hidden', !playing);
  $('vowels').classList.toggle('hidden', !playing);

  if (playing) renderPlaying(game);
  if (over) renderResults(game);
}

function renderPlaying(game) {
  const cur = game.current;
  $('hud-score').textContent = game.score;
  $('hud-streak').textContent = `Streak ${game.streak}`;
  $('hud-word').textContent = `${Math.min(game.wordIndex + 1, WORDS_PER_GAME)} / ${WORDS_PER_GAME}`;
  $('hud-level').textContent = `Level ${cur.level}`;
  $('hud-hearts').textContent = '♥ '.repeat(game.hearts).trim() + (game.hearts < 3 ? ' ' + '♡ '.repeat(3 - game.hearts).trim() : '');
  const secs = Math.ceil(cur.timeLeft);
  $('hud-timer').textContent = `${secs}s left`;
  const fill = $('timerfill');
  fill.style.width = `${(cur.timeLeft / cur.timeMax) * 100}%`;
  fill.classList.toggle('low', cur.timeLeft <= 6);

  $('category').textContent = `Category: ${cur.entry.category}`;

  // Rebuild the tiles when the word (or its fill state) changed.
  const key = `${cur.entry.word}|${cur.filled.join('')}|${cur.solvedNow ? 'solved' : ''}|${game.wrongSlot ?? ''}`;
  if (key !== tilesBuiltFor) {
    tilesBuiltFor = key;
    const tiles = $('tiles');
    tiles.innerHTML = '';
    cur.entry.word.split('').forEach((letter, i) => {
      const tile = document.createElement('div');
      tile.className = 'tile';
      if (!cur.stolen[i]) {
        tile.textContent = letter;
      } else if (cur.filled[i] !== '') {
        tile.textContent = cur.filled[i];
        tile.classList.add(cur.solvedNow ? 'solved' : 'filled');
      } else {
        tile.textContent = '?';
        tile.classList.add('blank');
      }
      if (game.wrongSlot === i) tile.classList.add('wrong');
      tiles.appendChild(tile);
    });
  }

  const feedback = $('feedback');
  feedback.textContent = game.message;
  feedback.className = game.messageKind === 'good' ? 'good' : game.messageKind === 'bad' ? 'bad' : '';

  const noBlanks = cur.stolen.every((taken, i) => !taken || cur.filled[i] !== '');
  document.querySelectorAll('.vowel').forEach((btn) => {
    btn.disabled = noBlanks || cur.solvedNow;
  });
  const hint = $('hint');
  hint.disabled = game.hintsLeft <= 0 || noBlanks || cur.solvedNow;
  $('hint-count').textContent = game.hintsLeft;
}

function renderResults(game) {
  const grade = gradeFor(game.score, game.solved);
  const closed = game.solved >= WORDS_PER_GAME;
  const box = $('results');
  box.innerHTML = `
    <div class="thief">${closed ? '🔍' : '🌙'}</div>
    <h1>${closed ? 'CASE CLOSED!' : 'THE THIEF ESCAPED'}</h1>
    <div class="grade">${grade}</div>
    <p class="result-note">${game.overReason}</p>
    <div class="stats">
      <div class="stat"><div class="num">${game.score}</div><div class="lbl">SCORE</div></div>
      <div class="stat"><div class="num">${game.solved} / ${WORDS_PER_GAME}</div><div class="lbl">WORDS SOLVED</div></div>
      <div class="stat"><div class="num">${game.bestStreak}</div><div class="lbl">BEST STREAK</div></div>
      <div class="stat"><div class="num">${game.wrong}</div><div class="lbl">WRONG VOWELS</div></div>
    </div>
    <p class="controls">Grades: S 1400+ with all 10 words &nbsp;•&nbsp; A 1100+ &nbsp;•&nbsp; B 750+ &nbsp;•&nbsp; C 400+</p>
    <p class="go">Press ENTER to play again</p>
  `;
}
