const words = [
  "inside", "rhino", "near", "drink", "pink", "bag", "then", "rug", "wishcat", "dolphin",
  "plate", "silly", "whale", "cook", "train", "plant", "socksock", "wave", "moon", "house",
  "battery", "bacon", "lamp", "cheese", "cloud", "student", "fan", "jacket", "paint", "forest",
  "ticket", "chair", "football", "violet", "tape", "fan", "close", "alert", "story", "rugby",
  "store", "surfing", "jump", "trout", "captain", "night", "lobster", "neither", "serious", "brave",
  "bathroom", "olive", "elephant", "mother", "speaker", "grass", "one", "pull", "old", "csv",
  "push", "ferry", "hopeful", "no", "stand", "violet", "tape", "fan", "alert", "story", "dog",
  "cat", "banana", "orange", "melon", "grape", "lion", "tiger", "school", "college", "library",
  "garden", "river", "mountain", "ocean", "sand", "stone", "branch", "leaf", "flower", "season",
  "happy", "sad", "angry", "excited", "proud", "kind", "brave", "calm", "silly", "funny",
  "light", "dark", "bright", "quiet", "loud", "cold", "hot", "warm", "cool", "fast",
  "slow", "small", "big", "short", "long", "young", "old", "new", "ancient", "modern",
  "yes", "no", "ok", "maybe", "hello", "bye", "thanks", "please", "sorry", "welcome",
  "first", "last", "next", "previous", "up", "down", "left", "right", "near", "far",
  "before", "after", "again", "soon", "later", "always", "never", "now", "then", "while",
  "school", "teacher", "student", "book", "pen", "paper", "pencil", "marker", "eraser", "desk",
  "chair", "table", "room", "window", "door", "wall", "roof", "floor", "lamp", "clock",
  "phone", "tablet", "computer", "mouse", "keyboard", "screen", "server", "cloud", "internet", "html",
  "css", "javascript", "python", "java", "ruby", "sql", "json", "xml", "csv", "linux",
  "windows", "android", "ios", "git", "github", "npm", "api", "vue", "react", "node",
  "bottle", "cup", "mug", "plate", "spoon", "fork", "knife", "pan", "pot", "bowl",
  "shirt", "pants", "jacket", "shoe", "sock", "glove", "hat", "cap", "belt", "scarf",
  "bag", "wallet", "ring", "necklace", "bracelet", "key", "ticket", "map", "compass", "passport"
];
const wordsCount = words.length;
const gameTime = 30 * 1000;
window.timer = null;
window.gameStart = null;
window.pauseTime = 0;

function addClass(el, name) {
  el.className += ' ' + name;
}
function removeClass(el, name) {
  el.className = el.className.replace(name, '');
}

function randomWord() {
  const randomIndex = Math.ceil(Math.random() * wordsCount);
  return words[randomIndex - 1];
}

function formatWord(word) {
  return `<div class="word"><span class="letter">${word.split('').join('</span><span class="letter">')}</span></div>`;
}

function newGame() {
  const game = document.getElementById('game');
  game.classList.remove('over');  // reset state

  document.getElementById('words').innerHTML = '';
  for (let i = 0; i < 200; i++) {
    document.getElementById('words').innerHTML += formatWord(randomWord());
  }

  addClass(document.querySelector('.word'), 'current');
  addClass(document.querySelector('.letter'), 'current');
  document.getElementById('info').innerHTML = (gameTime / 1000) + '';
  window.timer = null;
  window.gameStart = null;

  // 🔥 Reset cursor position to first letter
  const firstLetter = document.querySelector('.letter.current');
  const cursor = document.getElementById('cursor');
  cursor.style.top = firstLetter.getBoundingClientRect().top + 2 + 'px';
  cursor.style.left = firstLetter.getBoundingClientRect().left + 'px';

  // Focus game so blinking works
  game.focus();
}

const gameDiv = document.getElementById('game');
const newGameBtn = document.getElementById('newGameBtn');

gameDiv.addEventListener('keydown', (e) => {
  if (e.key === 'Tab') {
    e.preventDefault();      // prevent default tabbing
    newGameBtn.focus();      // move focus to New Game button
  }
});


function getWpm() {
  const words = [...document.querySelectorAll('.word')];
  const lastTypedWord = document.querySelector('.word.current');
  const lastTypedWordIndex = words.indexOf(lastTypedWord) + 1;
  const typedWords = words.slice(0, lastTypedWordIndex);
  const correctWords = typedWords.filter(word => {
    const letters = [...word.children];
    const incorrectLetters = letters.filter(letter => letter.className.includes('incorrect'));
    const correctLetters = letters.filter(letter => letter.className.includes('correct'));
    return incorrectLetters.length === 0 && correctLetters.length === letters.length;
  });
  return correctWords.length / gameTime * 60000;
}

function gameOver() {
  clearInterval(window.timer);
  addClass(document.getElementById('game'), 'over');
  const result = getWpm();
  document.getElementById('info').innerHTML = `WPM: ${result}`;
}

document.getElementById('game').addEventListener('keyup', ev => {
  const key = ev.key;
  const currentWord = document.querySelector('.word.current');
  const currentLetter = document.querySelector('.letter.current');
  const expected = currentLetter?.innerHTML || ' ';
  const isLetter = key.length === 1 && key !== ' ';
  const isSpace = key === ' ';
  const isBackspace = key === 'Backspace';
  const isFirstLetter = currentLetter === currentWord.firstChild;

  if (document.querySelector('#game.over')) {
    return;
  }

  console.log({ key, expected });

  if (!window.timer && (isLetter || isSpace || isBackspace)) {

    window.timer = setInterval(() => {
      if (!window.gameStart) {
        window.gameStart = (new Date()).getTime();
      }
      const currentTime = (new Date()).getTime();
      const msPassed = currentTime - window.gameStart;
      const sPassed = Math.round(msPassed / 1000);
      const sLeft = Math.round((gameTime / 1000) - sPassed);
      if (sLeft <= 0) {
        gameOver();
        return;
      }
      document.getElementById('info').innerHTML = sLeft + '';
    }, 1000);
  }

  if (isLetter) {
    if (currentLetter) {
      addClass(currentLetter, key === expected ? 'correct' : 'incorrect');
      removeClass(currentLetter, 'current');
      if (currentLetter.nextSibling) {
        addClass(currentLetter.nextSibling, 'current');
      }
    } else {
      const incorrectLetter = document.createElement('span');
      incorrectLetter.innerHTML = key;
      incorrectLetter.className = 'letter incorrect extra';
      currentWord.appendChild(incorrectLetter);
    }
  }

if (isSpace) {
    if (currentLetter) {
        // Mark current letter as incorrect if it was wrong
        if (!currentLetter.className.includes('correct')) {
            addClass(currentLetter, 'incorrect');
        }
        removeClass(currentLetter, 'current');
    }

    // Find the first letter in current word that is not typed yet
    const nextLetter = [...currentWord.children].find(l => 
        !l.className.includes('correct') && !l.className.includes('incorrect')
    );

    if (nextLetter) {
        // If there is an untyped letter, set it as current
        addClass(nextLetter, 'current');
        const cursor = document.getElementById('cursor');
        const gameRect = document.getElementById('game').getBoundingClientRect();
        const letterRect = nextLetter.getBoundingClientRect();
        cursor.style.top = (letterRect.top - gameRect.top + 2) + 'px';
        cursor.style.left = (letterRect.left - gameRect.left) + 'px';
        return; // stop moving to next word yet
    }

    // Otherwise, move to next word
    removeClass(currentWord, 'current');
    const nextWord = currentWord.nextSibling;
    if (nextWord) {
        addClass(nextWord, 'current');
        addClass(nextWord.firstChild, 'current');

        const cursor = document.getElementById('cursor');
        const gameRect = document.getElementById('game').getBoundingClientRect();
        const firstLetter = nextWord.firstChild.getBoundingClientRect();
        cursor.style.top = (firstLetter.top - gameRect.top + 2) + 'px';
        cursor.style.left = (firstLetter.left - gameRect.left) + 'px';
    }
}



  if (isBackspace) {
    if (currentLetter && isFirstLetter) {
      // make prev word current, last letter current
      removeClass(currentWord, 'current');
      addClass(currentWord.previousSibling, 'current');
      removeClass(currentLetter, 'current');
      addClass(currentWord.previousSibling.lastChild, 'current');
      removeClass(currentWord.previousSibling.lastChild, 'incorrect');
      removeClass(currentWord.previousSibling.lastChild, 'correct');
    }
    else if (currentLetter && !isFirstLetter) {
      // move back one letter, invalidate letter
      removeClass(currentLetter, 'current');
      addClass(currentLetter.previousSibling, 'current');
      removeClass(currentLetter.previousSibling, 'incorrect');
      removeClass(currentLetter.previousSibling, 'correct');
    }
    else if (!currentLetter) {
      // If no current letter, set last one
      addClass(currentWord.lastChild, 'current');
      removeClass(currentWord.lastChild, 'incorrect');
      removeClass(currentWord.lastChild, 'correct');
    }

    // 🔥 Handle extra letters
    const extras = currentWord.querySelectorAll('.letter.extra');
    if (extras.length > 0) {
      extras[extras.length - 1].remove(); // remove last extra letter
    }
  }


  // move lines / words
  if (currentWord.getBoundingClientRect().top > 250) {
    const words = document.getElementById('words');
    const margin = parseInt(words.style.marginTop || '0px');
    words.style.marginTop = (margin - 35) + 'px';
  }

  // move cursor
  const nextLetter = document.querySelector('.letter.current');
  const nextWord = document.querySelector('.word.current');
  const cursor = document.getElementById('cursor');
  cursor.style.top = (nextLetter || nextWord).getBoundingClientRect().top + 2 + 'px';
  cursor.style.left = (nextLetter || nextWord).getBoundingClientRect()[nextLetter ? 'left' : 'right'] + 'px';
});

document.getElementById('newGameBtn').addEventListener('click', () => {
  newGame();
});

newGame();