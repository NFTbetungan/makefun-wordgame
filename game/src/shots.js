// Staged screenshot scenes, picked with ?shot=howto|play|solve|end.
// Each scene parks the real game at one decisive moment — the how-to
// screen, a word half-restored, a word just cracked, the final grade —
// then raises window.__shotReady so the screenshot tool knows the frame
// is complete. Nothing here is faked: the scene is the real game, frozen.
import { newGame, startPlaying, stealVowels, typeVowel } from './game.js';
import { render } from './render.js';

export const SHOT_SCENES = ['howto', 'play', 'solve', 'end'];

export function shotFromUrl() {
  const q = new URLSearchParams(window.location.search);
  const shot = q.get('shot');
  return SHOT_SCENES.includes(shot) ? shot : null;
}

function parkWord(game, word, category, level, filledSpots, timeLeft, score, streak, wordIndex, hearts) {
  const entry = { word, category };
  game.screen = 'playing';
  game.wordIndex = wordIndex;
  game.score = score;
  game.streak = streak;
  game.hearts = hearts;
  game.current = {
    entry,
    level,
    stolen: stealVowels(entry, level),
    filled: word.split('').map(() => ''),
    timeLeft,
    timeMax: 25 - (level - 1) * 2,
    hinted: 0,
  };
  for (const spot of filledSpots) {
    game.current.filled[spot] = word[spot];
  }
}

export function applyShot(game, scene) {
  if (scene === 'howto') {
    game.screen = 'title';
    render(game);
  } else if (scene === 'play') {
    // Word 4 of 10, level 2: COMPUTER with its O restored, U and E still stolen.
    startPlaying(game);
    parkWord(game, 'COMPUTER', 'Machines', 2, [1], 14.2, 340, 2, 3, 3);
    game.message = '“O” fits! Keep going.';
    game.messageKind = 'good';
    render(game);
  } else if (scene === 'solve') {
    // DOLPHIN one vowel from cracked: the real game finishes it, so the
    // gain and the message come from the game's own scoring.
    startPlaying(game);
    parkWord(game, 'DOLPHIN', 'Animals', 1, [1], 17.8, 340, 2, 1, 3);
    game.message = '“O” fits! Keep going.';
    game.messageKind = 'good';
    render(game);
    typeVowel(game, 'I');
    game.solved = 2;
    render(game);
  } else if (scene === 'end') {
    // All 10 words restored: grade A, the case closed.
    game.screen = 'over';
    game.score = 1240;
    game.solved = 10;
    game.bestStreak = 5;
    game.wrong = 3;
    game.overReason = 'Case closed — every word restored!';
    render(game);
  }
  // Two frames for pop/shake animations to settle, then signal readiness.
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      window.__shotReady = true;
    });
  });
}
