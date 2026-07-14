let current = 0;
let score = 0;
let timer;
let timeLeft = 15;
let quizSet = [];
let superUsed = false;

const questionEl = document.getElementById("question-image");
const optionsEl = document.getElementById("options");
const timerEl = document.getElementById("timer");
const scoreEl = document.getElementById("score-display");
const fillEl = document.getElementById("progress-fill");

const correctSound = document.getElementById("correct-sound");
const wrongSound = document.getElementById("wrong-sound");
const tickSound = document.getElementById("tick-sound");
const confettiSound = document.getElementById("confetti-sound");

const feedbackBubble = document.createElement("div");
feedbackBubble.id = "feedback-bubble";
document.body.appendChild(feedbackBubble);
feedbackBubble.style.display = "none";

document.getElementById("start-btn").addEventListener("click", startQuiz);
document.getElementById("superpower-btn").addEventListener("click", useSuperpower);

function startQuiz() {
  const name = document.getElementById("playerNameInput").value.trim();
  const avatar = document.getElementById("avatarSelect").value;
  const mode = document.getElementById("userMode").value;

  if (!name || !avatar || !mode) {
    alert("Please fill out all fields before starting the quizz❗");
    return;
  }

  current = 0;
  score = 0;
  superUsed = false;

  quizSet = (mode === "standard") ? standardQuestions : kidsQuestions;
  document.body.classList.toggle("elderly-mode", mode === "elderly");

  document.getElementById("setup-section").style.display = "none";
  document.getElementById("game-section").style.display = "block";
  updateProgressBar();
  showQuestion();
}

function showQuestion() {
  clearInterval(timer);
  timeLeft = 15;
  updateProgressBar();
  startTimer();

  const q = quizSet[current];
  questionEl.textContent = q.image;
  optionsEl.innerHTML = "";

  shuffle([...q.options]).forEach(opt => {
    const li = document.createElement("li");
    li.textContent = opt;
    li.onclick = () => checkAnswer(opt, li);
    optionsEl.appendChild(li);
  });
}

function checkAnswer(selected, li) {
  clearInterval(timer);
  tickSound.pause();
  tickSound.currentTime = 0;

  const currentQ = quizSet[current];
  const correct = currentQ.answer;
  const meaning = currentQ.meaning;
  const mode = document.getElementById("userMode").value;

  if (selected === correct) {
    score += 10;
    scoreEl.textContent = `Score: ${score}`;
    li.classList.add("correct");
    correctSound.play();
    flashBackground("green");

    if (mode === "kids") showFeedback("🎉 Great job! You're right!");
  } else {
    li.classList.add("wrong");
    wrongSound.play();
    flashBackground("red");
    document.querySelectorAll("#options li").forEach(el => {
      if (el.textContent === correct) el.classList.add("correct");
    });

    if (mode === "kids") showFeedback("😅 It's okay! Try again next time!");
  }

  const meaningEl = document.createElement("div");
  meaningEl.innerHTML = `<p><strong>💡 Meaning:</strong> ${meaning}</p>`;
  meaningEl.style.marginTop = "10px";
  meaningEl.style.fontStyle = "italic";
  optionsEl.appendChild(meaningEl);

  document.querySelectorAll("#options li").forEach(el => el.style.pointerEvents = "none");

  current++;
  setTimeout(() => {
    hideFeedback();
    if (current < quizSet.length) {
      showQuestion();
    } else {
      endQuiz();
    }
  }, 2500);
}

function startTimer() {
  timerEl.textContent = `⏰ Time: ${timeLeft}s`;
  timer = setInterval(() => {
    timeLeft--;
    tickSound.currentTime = 0;
    tickSound.play();
    timerEl.textContent = `⏰ Time: ${timeLeft}s`;

    if (timeLeft <= 0) {
      clearInterval(timer);
      wrongSound.play();
      current++;
      if (current < quizSet.length) showQuestion();
      else endQuiz();
    }
  }, 1000);
}

function updateProgressBar() {
  const percent = (current / quizSet.length) * 100;
  fillEl.style.width = `${percent}%`;
}

function endQuiz() {
  clearInterval(timer);
  tickSound.pause();
  tickSound.currentTime = 0;

  document.getElementById("game-section").style.display = "none";
  document.getElementById("result").style.display = "block";

  const name = document.getElementById("playerNameInput").value || "Player";
  const avatar = document.getElementById("avatarSelect").value;
  document.getElementById("result-name").textContent = `🎖 Name: ${name}`;
  document.getElementById("result-score").textContent = `🏅 Final Score: ${score}`;
  document.getElementById("result-avatar").textContent = `Avatar: ${avatar}`;
  updateLeaderboard(name, score);
  confettiSound.play();
}

function restartQuiz() {
  document.getElementById("result").style.display = "none";
  current = 0;
  score = 0;
  superUsed = false;

  const mode = document.getElementById("userMode").value;
  quizSet = (mode === "standard") ? standardQuestions : kidsQuestions;
  document.body.classList.toggle("elderly-mode", mode === "elderly");

  scoreEl.textContent = `Score: 0`;
  document.getElementById("game-section").style.display = "block";
  updateProgressBar();
  showQuestion();
}

function useSuperpower() {
  if (superUsed) return;
  superUsed = true;
  const correct = quizSet[current].answer;
  const allOptions = Array.from(document.querySelectorAll("#options li"));
  const wrong = allOptions.filter(li => li.textContent !== correct);
  shuffle(wrong).slice(0, 2).forEach(li => li.style.display = "none");
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function flashBackground(type) {
  const body = document.body;
  body.classList.remove("flash-green", "flash-red");
  void body.offsetWidth;
  body.classList.add(`flash-${type}`);
  setTimeout(() => {
    body.classList.remove(`flash-${type}`);
  }, 400);
}

function showFeedback(message) {
  feedbackBubble.textContent = message;
  feedbackBubble.style.display = "block";
}

function hideFeedback() {
  feedbackBubble.style.display = "none";
}

function updateLeaderboard(name, score) {
  let data = JSON.parse(localStorage.getItem("leaderboard")) || [];

  // Check if name already exists
  const existing = data.find(entry => entry.name === name);

  if (existing) {
    // Update score only if it's higher
    if (score > existing.score) {
      existing.score = score;
    }
  } else {
    data.push({ name, score });
  }

  // Sort from highest to lowest score, keep only top 5
  data.sort((a, b) => b.score - a.score);
  localStorage.setItem("leaderboard", JSON.stringify(data.slice(0, 5)));
}


const standardQuestions = [
  {
    image: "🎯📚✨",
    answer: "Practice makes perfect",
    options: ["Try and retry", "A clean book tells no tale", "Practice makes perfect", "Fall seven times, stand up eight"],
    meaning: "Doing something repeatedly makes you better at it."
  },
  {
    image: "🗣️❌✍️",
    answer: "Actions speak louder than words",
    options: ["Do, don’t talk", "Big door, big noise", "Actions speak louder than words", "Words echo forever"],
    meaning: "What you do is more important than what you say."
  },
  {
    image: "⚠️✅",
    answer: "It’s better to be safe than sorry",
    options: ["Measure twice, cut once", "Worry never wins", "Safe now, smile later", "It’s better to be safe than sorry"],
    meaning: "Being cautious is wiser than being regretful."
  },
  {
    image: "🎭😄➕😭",
    answer: "Laugh now, cry later",
    options: ["Joker in disguise", "Mixed moods", "Smile mask", "Laugh now, cry later"],
    meaning: "Enjoy now but be aware of consequences later."
  },
  {
    image: "🕊️💀🪨",
    answer: "Killing two birds with one stone",
    options: ["Hit and hope", "Smart strike", "One try, double win", "Killing two birds with one stone"],
    meaning: "Accomplish two tasks with a single action."
  },
];

const kidsQuestions = [
  {
    image: "😖💪➡️🏆",
    answer: "No pain, no gain",
    options: ["No pain, no gain", "Work hard, cry harder", "Muscles cry too", "Hard days build heroes"],
    meaning: "You need to work hard to succeed."
  },
  {
    image: "🌧️🐱🐶",
    answer: "Raining cats and dogs",
    options: ["Animal weather", "Cloud zoo", "Raining cats and dogs", "Wet paws sky"],
    meaning: "Raining very heavily."
  },
  {
    image: "💅🔥😖",
    answer: "Beauty is pain",
    options: ["Style over smiles", "Pretty hurts", "Mirror battle", "Beauty is pain"],
    meaning: "Looking good sometimes hurts."
  },
  {
    image: "⏰🚶‍♀️➡️✅",
    answer: "Better late than never",
    options: ["Late is great", "Don’t rush, hush", "Not now, not never", "Better late than never"],
    meaning: "It’s better to do something late than not at all."
  },
  {
    image: "🐦👬🪶",
    answer: "Birds of a feather flock together",
    options: ["Feathery friends unite", "Fly high, stick tight", "Same wings, same sky", "Birds of a feather flock together"],
    meaning: "People with similar interests stay together."
  },
];