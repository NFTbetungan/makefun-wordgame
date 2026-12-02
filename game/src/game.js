// The Vowel Thief — the game itself: state, words, scoring, hearts, the
// clock. Rendering lives in render.js; this file only decides what happens.
import { WORDS, VOWELS, isVowel } from './words.js';
import { mulberry32, shuffled } from './rng.js';

export const WORDS_PER_GAME = 10;
export const MAX_HEARTS = 3;
export const HINTS_PER_GAME = 3;
export const HINT_COST = 50;
export const GAME_SEED = 20261203;

export const SCREENS = ['title', 'playing', 'over'];

// How many vowels the thief steals, and how long a word lasts, by level.
export function levelFor(solvedCount) {
  return Math.min(4, Math.floor(solvedCount / 3) + 1);
}

export function timeForLevel(level) {
  return 25 - (level - 1) * 2;
}

export function stealCountFor(level, vowelCount) {
  return Math.min(vowelCount, level + 1);
}

// Word length bands the thief prefers as the game gets bolder.
function lengthBand(level) {
  if (level === 1) return [5, 6];
  if (level === 2) return [6, 7];
  if (level === 3) return [7, 8];
  return [8, 9];
}

// Pick the game's 10 words: one band per level, shuffled with the seed.
export function dealWords(seed) {
  const rand = mulberry32(seed);
  const picked = [];
  const used = new Set();
  for (let level = 1; level <= 4; level++) {
    const [lo, hi] = lengthBand(level);
    const pool = shuffled(
      WORDS.filter((w) => w.word.length >= lo && w.word.length <= hi && !used.has(w.word)),
      rand,
    );
    const take = level === 4 ? 1 : 3;
    for (const entry of pool.slice(0, take)) {
      used.add(entry.word);
      picked.push(entry);
    }
  }
  // Fill any gap (a band with too few words) from the rest of the bank.
  const rest = shuffled(WORDS.filter((w) => !used.has(w.word)), rand);
  while (picked.length < WORDS_PER_GAME) picked.push(rest[picked.length - 9] || rest[0]);
  return picked.slice(0, WORDS_PER_GAME);
}

export function newGame(seed = GAME_SEED) {
  return {
    screen: 'title',
    words: dealWords(seed),
    wordIndex: 0,
    score: 0,
    hearts: MAX_HEARTS,
    hintsLeft: HINTS_PER_GAME,
    streak: 0,
    bestStreak: 0,
    solved: 0,
    wrong: 0,
    current: null, // { entry, stolen, filled, timeLeft, timeMax }
    lastGain: 0,
    message: '',
    messageKind: '',
    overReason: '',
  };
}

// Hide the stolen vowels of a word: stolen[i] is true where the vowel was taken.
export function stealVowels(entry, level) {
  const letters = entry.word.split('');
  const vowelSpots = letters.map((ch, i) => (isVowel(ch) ? i : -1)).filter((i) => i >= 0);
  const count = stealCountFor(level, vowelSpots.length);
  const stolen = letters.map(() => false);
  // The thief takes the vowels from the end first, so early letters stay readable.
  for (const spot of vowelSpots.slice(-count)) stolen[spot] = true;
  return stolen;
}

export function startWord(game) {
  const entry = game.words[game.wordIndex];
  const level = levelFor(game.solved);
  const timeMax = timeForLevel(level);
  game.current = {
    entry,
    level,
    stolen: stealVowels(entry, level),
    filled: entry.word.split('').map(() => ''),
    timeLeft: timeMax,
    timeMax,
    hinted: 0,
  };
  game.message = 'The thief is watching…';
  game.messageKind = '';
}

export function nextBlank(game) {
  const cur = game.current;
  if (!cur) return -1;
  return cur.stolen.findIndex((taken, i) => taken && cur.filled[i] === '');
}

// A vowel key (or button) press. Returns 'filled', 'wrong', 'solved' or 'ignored'.
export function typeVowel(game, vowel) {
  const cur = game.current;
  if (!cur || game.screen !== 'playing') return 'ignored';
  const slot = nextBlank(game);
  if (slot < 0) return 'ignored';
  const want = cur.entry.word[slot];
  if (vowel === want) {
    cur.filled[slot] = vowel;
    if (nextBlank(game) < 0) {
      solveWord(game);
      return 'solved';
    }
    game.message = `“${vowel}” fits! Keep going.`;
    game.messageKind = 'good';
    return 'filled';
  }
  game.hearts -= 1;
  game.wrong += 1;
  game.streak = 0;
  game.message = `“${vowel}” is wrong — the thief laughs! −1 heart.`;
  game.messageKind = 'bad';
  if (game.hearts <= 0) endGame(game, 'The thief got away with your hearts…');
  return 'wrong';
}

export function undoVowel(game) {
  const cur = game.current;
  if (!cur || game.screen !== 'playing') return;
  for (let i = cur.filled.length - 1; i >= 0; i--) {
    if (cur.stolen[i] && cur.filled[i] !== '') {
      cur.filled[i] = '';
      game.message = 'Undid that vowel.';
      game.messageKind = '';
      return;
    }
  }
}

export function useHint(game) {
  const cur = game.current;
  if (!cur || game.screen !== 'playing' || game.hintsLeft <= 0) return false;
  const slot = nextBlank(game);
  if (slot < 0) return false;
  cur.filled[slot] = cur.entry.word[slot];
  cur.hinted += 1;
  game.hintsLeft -= 1;
  game.score = Math.max(0, game.score - HINT_COST);
  game.message = `Hint: the next vowel is “${cur.entry.word[slot]}”. −${HINT_COST} points.`;
  game.messageKind = 'good';
  if (nextBlank(game) < 0) solveWord(game);
  return true;
}

function solveWord(game) {
  const cur = game.current;
  const timeBonus = Math.ceil(cur.timeLeft) * 5;
  const streakBonus = game.streak * 15;
  const gain = 100 + timeBonus + streakBonus;
  game.score += gain;
  game.lastGain = gain;
  game.solved += 1;
  game.streak += 1;
  game.bestStreak = Math.max(game.bestStreak, game.streak);
  game.message = `Word cracked! +${gain} points (${timeBonus} time bonus).`;
  game.messageKind = 'good';
  game.current.solvedNow = true;
}

export function advanceWord(game) {
  game.wordIndex += 1;
  if (game.wordIndex >= game.words.length) {
    endGame(game, 'Case closed — every word restored!');
    return;
  }
  startWord(game);
}

// One tick of the clock (dt in seconds). Returns true when the word timed out.
export function tick(game, dt) {
  const cur = game.current;
  if (!cur || game.screen !== 'playing' || cur.solvedNow) return false;
  cur.timeLeft = Math.max(0, cur.timeLeft - dt);
  if (cur.timeLeft <= 0) {
    game.hearts -= 1;
    game.streak = 0;
    game.message = `Time ran out on “${cur.entry.word}”! −1 heart.`;
    game.messageKind = 'bad';
    if (game.hearts <= 0) {
      endGame(game, 'The thief got away with your hearts…');
      return true;
    }
    advanceWord(game);
    return true;
  }
  return false;
}

export function gradeFor(score, solved) {
  if (solved >= WORDS_PER_GAME && score >= 1400) return 'S';
  if (score >= 1100) return 'A';
  if (score >= 750) return 'B';
  if (score >= 400) return 'C';
  return 'D';
}

function endGame(game, reason) {
  game.screen = 'over';
  game.overReason = reason;
}

export function startPlaying(game) {
  game.screen = 'playing';
  game.wordIndex = 0;
  game.score = 0;
  game.hearts = MAX_HEARTS;
  game.hintsLeft = HINTS_PER_GAME;
  game.streak = 0;
  game.bestStreak = 0;
  game.solved = 0;
  game.wrong = 0;
  game.lastGain = 0;
  startWord(game);
}
