/* =============================================
   WordQuest — script.js
   A beginner-friendly "Guess the Word" game.
   
   Flow:
   1. pickWord()       — randomly select a word + category
   2. renderTiles()    — draw blank tiles in the word display
   3. buildKeyboard()  — create A–Z letter buttons
   4. handleGuess(letter) — process each click
   5. checkWin() / checkLoss() — evaluate game state
   6. showResult()     — display overlay message
   7. restartGame()    — reset everything
============================================= */

// ── WORD BANK ──────────────────────────────
// Each entry: { word, category, hint }
const WORD_BANK = [
  // Animals
  { word: "ELEPHANT",  category: "Animals",  hint: "Largest land animal 🐘" },
  { word: "DOLPHIN",   category: "Animals",  hint: "Friendly ocean swimmer 🐬" },
  { word: "PENGUIN",   category: "Animals",  hint: "A tuxedo-wearing bird 🐧" },
  { word: "GIRAFFE",   category: "Animals",  hint: "Has a very long neck 🦒" },
  { word: "CHEETAH",   category: "Animals",  hint: "World's fastest land animal 🐆" },
  { word: "OCTOPUS",   category: "Animals",  hint: "Eight-armed sea creature 🐙" },
  // Fruits
  { word: "PINEAPPLE", category: "Fruits",   hint: "Tropical and spiky on the outside 🍍" },
  { word: "MANGO",     category: "Fruits",   hint: "King of fruits 🥭" },
  { word: "BLUEBERRY", category: "Fruits",   hint: "Tiny, round, and blue 🫐" },
  { word: "COCONUT",   category: "Fruits",   hint: "Has milk inside 🥥" },
  { word: "AVOCADO",   category: "Fruits",   hint: "Great on toast 🥑" },
  { word: "STRAWBERRY",category: "Fruits",   hint: "Red, small, and sweet 🍓" },
  // Space
  { word: "PLANET",    category: "Space",    hint: "Orbits a star 🪐" },
  { word: "COMET",     category: "Space",    hint: "Has a glowing tail in the sky ☄️" },
  { word: "GALAXY",    category: "Space",    hint: "Billions of stars together 🌌" },
  { word: "ASTRONAUT", category: "Space",    hint: "Travels beyond Earth 👨‍🚀" },
  { word: "NEBULA",    category: "Space",    hint: "A cloud of gas in space ✨" },
  { word: "SATURN",    category: "Space",    hint: "Famous for its rings 🪐" },
  // Food
  { word: "PIZZA",     category: "Food",     hint: "Round, cheesy, and delicious 🍕" },
  { word: "SPAGHETTI", category: "Food",     hint: "Long pasta noodles 🍝" },
  { word: "PANCAKE",   category: "Food",     hint: "Flat and often served with syrup 🥞" },
  { word: "WAFFLE",    category: "Food",     hint: "Grid-patterned breakfast treat 🧇" },
  { word: "BURRITO",   category: "Food",     hint: "Wrapped in a tortilla 🌯" },
  { word: "SUSHI",     category: "Food",     hint: "Japanese rice rolls 🍣" },
  // Nature
  { word: "VOLCANO",   category: "Nature",   hint: "Erupts with lava 🌋" },
  { word: "RAINBOW",   category: "Nature",   hint: "Appears after rain 🌈" },
  { word: "GLACIER",   category: "Nature",   hint: "A slow-moving river of ice ❄️" },
  { word: "THUNDER",   category: "Nature",   hint: "The sound after lightning ⛈️" },
  { word: "JUNGLE",    category: "Nature",   hint: "Dense tropical forest 🌿" },
];

// ── GAME STATE ─────────────────────────────
const MAX_ATTEMPTS = 6; // number of hearts

let currentWord     = "";   // the word to guess (uppercase)
let currentCategory = "";   // shown as hint
let currentHint     = "";
let guessedLetters  = [];   // letters the player has tried
let attemptsLeft    = MAX_ATTEMPTS;
let gameOver        = false;

// ── DOM REFERENCES ─────────────────────────
const wordDisplay     = document.getElementById("word-display");
const keyboardEl      = document.getElementById("keyboard");
const heartsEl        = document.getElementById("hearts");
const attemptsLeftEl  = document.getElementById("attempts-left");
const guessedEl       = document.getElementById("guessed-letters");
const categoryLabel   = document.getElementById("category-label");
const resultOverlay   = document.getElementById("result-overlay");
const resultEmoji     = document.getElementById("result-emoji");
const resultTitle     = document.getElementById("result-title");
const resultSub       = document.getElementById("result-sub");

// ── INIT ────────────────────────────────────
// Start the game as soon as the page loads
window.addEventListener("DOMContentLoaded", startGame);

// Also allow keyboard typing as input
window.addEventListener("keydown", (e) => {
  const letter = e.key.toUpperCase();
  if (/^[A-Z]$/.test(letter) && !gameOver) {
    handleGuess(letter);
  }
});

/* ──────────────────────────────────────────
   startGame()
   Picks a word and sets up the UI from scratch.
────────────────────────────────────────── */
function startGame() {
  // Pick a random word entry
  const entry = WORD_BANK[Math.floor(Math.random() * WORD_BANK.length)];
  currentWord     = entry.word;
  currentCategory = entry.category;
  currentHint     = entry.hint;

  // Reset state
  guessedLetters = [];
  attemptsLeft   = MAX_ATTEMPTS;
  gameOver       = false;

  // Update UI elements
  categoryLabel.textContent = `Category: ${currentCategory} · ${currentHint}`;
  attemptsLeftEl.textContent = attemptsLeft;
  guessedEl.textContent = "—";

  // Hide result overlay
  resultOverlay.classList.add("hidden");

  // Draw blank tiles and the keyboard
  renderTiles();
  buildHearts();
  buildKeyboard();
}

/* ──────────────────────────────────────────
   renderTiles()
   Draws one tile per letter (blank or revealed).
────────────────────────────────────────── */
function renderTiles() {
  wordDisplay.innerHTML = ""; // clear old tiles

  for (const letter of currentWord) {
    if (letter === " ") {
      // Multi-word gap
      const spacer = document.createElement("div");
      spacer.classList.add("tile", "spacer");
      wordDisplay.appendChild(spacer);
    } else {
      const tile = document.createElement("div");
      tile.classList.add("tile");
      tile.dataset.letter = letter;          // store the letter for later reveal
      tile.setAttribute("aria-label", "blank"); // accessibility

      if (guessedLetters.includes(letter)) {
        // Already guessed → show the letter
        tile.textContent = letter;
        tile.classList.add("revealed");
        tile.setAttribute("aria-label", letter);
      } else {
        // Not yet guessed → show underscore
        tile.textContent = "_";
        tile.classList.add("hidden-tile");
      }

      wordDisplay.appendChild(tile);
    }
  }
}

/* ──────────────────────────────────────────
   buildHearts()
   Renders heart icons for remaining attempts.
────────────────────────────────────────── */
function buildHearts() {
  heartsEl.innerHTML = "";
  for (let i = 0; i < MAX_ATTEMPTS; i++) {
    const heart = document.createElement("span");
    heart.classList.add("heart");
    heart.textContent = "❤️";
    if (i >= attemptsLeft) {
      // This heart is "lost"
      heart.classList.add("lost");
      heart.textContent = "🖤";
    }
    heartsEl.appendChild(heart);
  }
}

/* ──────────────────────────────────────────
   buildKeyboard()
   Creates A–Z buttons and attaches click handlers.
────────────────────────────────────────── */
function buildKeyboard() {
  keyboardEl.innerHTML = ""; // clear old buttons

  for (let code = 65; code <= 90; code++) {  // ASCII A=65 … Z=90
    const letter = String.fromCharCode(code);
    const btn    = document.createElement("button");

    btn.textContent = letter;
    btn.classList.add("key");
    btn.dataset.letter = letter;
    btn.setAttribute("aria-label", `Guess letter ${letter}`);

    // If already guessed, style + disable immediately
    if (guessedLetters.includes(letter)) {
      btn.disabled = true;
      btn.classList.add(currentWord.includes(letter) ? "correct" : "wrong");
    } else {
      btn.addEventListener("click", () => handleGuess(letter));
    }

    keyboardEl.appendChild(btn);
  }
}

/* ──────────────────────────────────────────
   handleGuess(letter)
   Core logic: process a letter guess.
────────────────────────────────────────── */
function handleGuess(letter) {
  // Ignore if game is over or letter already guessed
  if (gameOver || guessedLetters.includes(letter)) return;

  // Record the guess
  guessedLetters.push(letter);

  // Find and update the keyboard button
  const btn = keyboardEl.querySelector(`[data-letter="${letter}"]`);
  if (btn) {
    btn.disabled = true;
  }

  if (currentWord.includes(letter)) {
    // ✅ CORRECT GUESS
    btn && btn.classList.add("correct");

    // Reveal matching tiles with a staggered animation
    const tiles = wordDisplay.querySelectorAll(".tile");
    tiles.forEach((tile, idx) => {
      if (tile.dataset.letter === letter) {
        // Small stagger per tile so reveals feel satisfying
        setTimeout(() => {
          tile.textContent = letter;
          tile.classList.remove("hidden-tile");
          tile.classList.add("revealed");
          tile.setAttribute("aria-label", letter);
        }, idx * 60);
      }
    });

    // Check for win after the last reveal animation
    setTimeout(() => checkWin(), (currentWord.length * 60) + 100);

  } else {
    // ❌ WRONG GUESS
    btn && btn.classList.add("wrong");
    attemptsLeft--;

    // Shake the hearts to give tactile feedback
    heartsEl.classList.add("shake");
    setTimeout(() => heartsEl.classList.remove("shake"), 450);

    // Update hearts display and counter
    buildHearts();
    attemptsLeftEl.textContent = attemptsLeft;

    // Check for loss
    if (attemptsLeft === 0) {
      setTimeout(checkLoss, 300);
    }
  }

  // Update the guessed letters readout
  updateGuessedDisplay();
}

/* ──────────────────────────────────────────
   updateGuessedDisplay()
   Shows all guessed letters (sorted), colour-coded.
────────────────────────────────────────── */
function updateGuessedDisplay() {
  if (guessedLetters.length === 0) {
    guessedEl.textContent = "—";
    return;
  }
  // Sort alphabetically for readability
  guessedEl.textContent = [...guessedLetters].sort().join("  ");
}

/* ──────────────────────────────────────────
   checkWin()
   Win if every letter in the word has been guessed.
────────────────────────────────────────── */
function checkWin() {
  const allRevealed = [...currentWord].every(
    (letter) => letter === " " || guessedLetters.includes(letter)
  );

  if (allRevealed) {
    gameOver = true;
    showResult("win");
  }
}

/* ──────────────────────────────────────────
   checkLoss()
   Loss when attemptsLeft hits zero.
────────────────────────────────────────── */
function checkLoss() {
  gameOver = true;

  // Reveal the word in the tiles (so the player sees it)
  const tiles = wordDisplay.querySelectorAll(".tile");
  tiles.forEach((tile) => {
    if (tile.dataset.letter && !guessedLetters.includes(tile.dataset.letter)) {
      tile.textContent = tile.dataset.letter;
      tile.style.color = "var(--coral)";  // red hint for missed letters
    }
  });

  showResult("loss");
}

/* ──────────────────────────────────────────
   showResult(type)
   Displays the win or loss overlay.
────────────────────────────────────────── */
function showResult(type) {
  resultOverlay.classList.remove("hidden");

  if (type === "win") {
    resultEmoji.textContent = "🎉";
    resultTitle.textContent = "You got it!";
    resultSub.textContent   = `The word was ${currentWord}. Brilliant!`;
  } else {
    resultEmoji.textContent = "😢";
    resultTitle.textContent = "Better luck next time!";
    resultSub.textContent   = `The word was "${currentWord}". Try again!`;
  }
}

/* ──────────────────────────────────────────
   restartGame()
   Called by both the overlay button and the inline button.
   Exported to global scope via window.
────────────────────────────────────────── */
function restartGame() {
  startGame();
}

// Make restartGame callable from onclick attributes in HTML
window.restartGame = restartGame;
