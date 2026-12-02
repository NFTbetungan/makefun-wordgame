// The word bank: 60 everyday English words, each with a category the
// player sees as a clue. Every word has at least two vowels, so the thief
// always has something to steal. Nothing here is copied from another game.
export const WORDS = [
  // Animals
  { word: 'ELEPHANT', category: 'Animals' },
  { word: 'DOLPHIN', category: 'Animals' },
  { word: 'PENGUIN', category: 'Animals' },
  { word: 'GIRAFFE', category: 'Animals' },
  { word: 'OCTOPUS', category: 'Animals' },
  { word: 'LEOPARD', category: 'Animals' },
  { word: 'BUFFALO', category: 'Animals' },
  { word: 'SPARROW', category: 'Animals' },
  { word: 'TURTLE', category: 'Animals' },
  { word: 'JAGUAR', category: 'Animals' },
  // Food
  { word: 'CHOCOLATE', category: 'Food' },
  { word: 'SPAGHETTI', category: 'Food' },
  { word: 'PINEAPPLE', category: 'Food' },
  { word: 'SANDWICH', category: 'Food' },
  { word: 'POPCORN', category: 'Food' },
  { word: 'PANCAKE', category: 'Food' },
  { word: 'AVOCADO', category: 'Food' },
  { word: 'CINNAMON', category: 'Food' },
  { word: 'NOODLE', category: 'Food' },
  { word: 'BANANA', category: 'Food' },
  // Machines
  { word: 'COMPUTER', category: 'Machines' },
  { word: 'KEYBOARD', category: 'Machines' },
  { word: 'ROBOT', category: 'Machines' },
  { word: 'ROCKET', category: 'Machines' },
  { word: 'ENGINE', category: 'Machines' },
  { word: 'CAMERA', category: 'Machines' },
  { word: 'PRINTER', category: 'Machines' },
  { word: 'BATTERY', category: 'Machines' },
  { word: 'SCREEN', category: 'Machines' },
  { word: 'LAPTOP', category: 'Machines' },
  // Nature
  { word: 'MOUNTAIN', category: 'Nature' },
  { word: 'VOLCANO', category: 'Nature' },
  { word: 'RAINBOW', category: 'Nature' },
  { word: 'THUNDER', category: 'Nature' },
  { word: 'FOREST', category: 'Nature' },
  { word: 'DESERT', category: 'Nature' },
  { word: 'ISLAND', category: 'Nature' },
  { word: 'RIVER', category: 'Nature' },
  { word: 'OCEAN', category: 'Nature' },
  { word: 'MEADOW', category: 'Nature' },
  // Places
  { word: 'CASTLE', category: 'Places' },
  { word: 'BRIDGE', category: 'Places' },
  { word: 'MARKET', category: 'Places' },
  { word: 'SCHOOL', category: 'Places' },
  { word: 'LIBRARY', category: 'Places' },
  { word: 'MUSEUM', category: 'Places' },
  { word: 'GARDEN', category: 'Places' },
  { word: 'TOWER', category: 'Places' },
  { word: 'VILLAGE', category: 'Places' },
  { word: 'HARBOUR', category: 'Places' },
  // Music & space
  { word: 'GUITAR', category: 'Music' },
  { word: 'TRUMPET', category: 'Music' },
  { word: 'VIOLIN', category: 'Music' },
  { word: 'PLANET', category: 'Space' },
  { word: 'COMET', category: 'Space' },
  { word: 'GALAXY', category: 'Space' },
  { word: 'ORBIT', category: 'Space' },
  { word: 'NEBULA', category: 'Space' },
  { word: 'ASTEROID', category: 'Space' },
  { word: 'ECLIPSE', category: 'Space' },
];

export const VOWELS = ['A', 'E', 'I', 'O', 'U'];

export function isVowel(letter) {
  return VOWELS.includes(letter);
}
