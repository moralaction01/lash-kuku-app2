const danSelect = document.getElementById("danSelect");
const patternSelect = document.getElementById("patternSelect");
const modeSelect = document.getElementById("modeSelect");
const speedSelect = document.getElementById("speedSelect");
const voiceEnabled = document.getElementById("voiceEnabled");
const startBtn = document.getElementById("startBtn");
const stopBtn = document.getElementById("stopBtn");
const nextBtn = document.getElementById("nextBtn");
const flashCard = document.getElementById("flashCard");
const metaDan = document.getElementById("metaDan");
const metaPattern = document.getElementById("metaPattern");
const metaMode = document.getElementById("metaMode");

let numbers = [];
let currentIndex = 0;
let showingQuestion = true;
let timerId = null;
let running = false;
const synth = window.speechSynthesis;
const kukuReadings = {
  1: ["いんいちがいち", "いんにがに", "いんさんがさん", "いんしがし", "いんごがご", "いんろくがろく", "いんしちがしち", "いんはちがはち", "いんくがく"],
  2: ["にいちがに", "ににんがし", "にさんがろく", "にしがはち", "にごじゅう", "にろくじゅうに", "にしちじゅうし", "にはちじゅうろく", "にくじゅうはち"],
  3: ["さんいちがさん", "さんにがろく", "さざんがく", "さんしじゅうに", "さんごじゅうご", "さぶろくじゅうはち", "さんしちにじゅういち", "さはちにじゅうし", "さんくにじゅうしち"],
  4: ["しいちがし", "しにがはち", "しさんじゅうに", "ししじゅうろく", "しごにじゅう", "しろくにじゅうし", "ししちにじゅうはち", "しはさんじゅうに", "しっくさんじゅうろく"],
  5: ["ごいちがご", "ごにじゅう", "ごさんじゅうご", "ごしにじゅう", "ごごにじゅうご", "ごろくさんじゅう", "ごしちさんじゅうご", "ごはしじゅう", "ごっくしじゅうご"],
  6: ["ろくいちがろく", "ろくにじゅうに", "ろくさんじゅうはち", "ろくしにじゅうし", "ろくごさんじゅう", "ろくろくさんじゅうろく", "ろくしちしじゅうに", "ろくはしじゅうはち", "ろっくごじゅうし"],
  7: ["しちいちがしち", "しちにじゅうし", "しちさんにじゅういち", "しちしにじゅうはち", "しちごさんじゅうご", "しちろくしじゅうに", "しちしちしじゅうく", "しちはごじゅうろく", "しちくろくじゅうさん"],
  8: ["はちいちがはち", "はちにじゅうろく", "はちさんにじゅうし", "はちしさんじゅうに", "はちごしじゅう", "はちろくしじゅうはち", "はちしちごじゅうろく", "はっぱろくじゅうし", "はっくしちじゅうに"],
  9: ["くいちがく", "くにじゅうはち", "くさんにじゅうしち", "くしさんじゅうろく", "くごしじゅうご", "くろくごじゅうし", "くしちろくじゅうさん", "くはしちじゅうに", "くくはちじゅういち"],
};

for (let i = 1; i <= 9; i += 1) {
  const option = document.createElement("option");
  option.value = String(i);
  option.textContent = `${i}の段`;
  danSelect.appendChild(option);
}

function buildPattern(pattern) {
  const base = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  if (pattern === "asc") {
    return base;
  }
  if (pattern === "desc") {
    return base.reverse();
  }
  return base.sort(() => Math.random() - 0.5);
}

function patternLabel(pattern) {
  if (pattern === "asc") {
    return "あがり";
  }
  if (pattern === "desc") {
    return "さがり";
  }
  return "ばらばら";
}

function modeLabel(mode) {
  return mode === "auto" ? "自動" : "手動";
}

function currentQuestion() {
  const dan = Number(danSelect.value);
  const n = numbers[currentIndex];
  return `${dan} × ${n}`;
}

function currentAnswer() {
  const dan = Number(danSelect.value);
  const n = numbers[currentIndex];
  return `${dan * n}`;
}

function currentKukuReading() {
  const dan = Number(danSelect.value);
  const n = numbers[currentIndex];
  const row = kukuReadings[dan];
  if (!row) {
    return currentQuestion();
  }
  return row[n - 1];
}

function updateMeta() {
  metaDan.textContent = `段: ${danSelect.value}`;
  metaPattern.textContent = `パターン: ${patternLabel(patternSelect.value)}`;
  metaMode.textContent = `モード: ${modeLabel(modeSelect.value)}`;
}

function speak(text) {
  if (!synth || voiceEnabled.value === "off") {
    return;
  }
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "ja-JP";
  synth.cancel();
  synth.speak(utterance);
}

function showQuestion() {
  flashCard.textContent = currentQuestion();
  speak(currentKukuReading());
  showingQuestion = true;
}

function showAnswer() {
  flashCard.textContent = currentAnswer();
  // 問題だけを音声で練習したいため、答え表示時は読み上げしない。
  showingQuestion = false;
}

function advanceIfNeeded() {
  if (showingQuestion) {
    showAnswer();
  } else {
    currentIndex = (currentIndex + 1) % numbers.length;
    showQuestion();
  }
}

function stop() {
  running = false;
  if (timerId) {
    clearInterval(timerId);
    timerId = null;
  }
  synth.cancel();
}

function start() {
  stop();
  numbers = buildPattern(patternSelect.value);
  currentIndex = 0;
  showingQuestion = true;
  running = true;
  updateMeta();
  showQuestion();

  if (modeSelect.value === "auto") {
    const speed = Number(speedSelect.value);
    timerId = setInterval(() => {
      if (!running) {
        return;
      }
      advanceIfNeeded();
    }, speed);
  }
}

function nextManual() {
  if (!running) {
    return;
  }
  if (modeSelect.value !== "manual") {
    return;
  }
  advanceIfNeeded();
}

startBtn.addEventListener("click", start);
stopBtn.addEventListener("click", stop);
nextBtn.addEventListener("click", nextManual);

patternSelect.addEventListener("change", () => {
  updateMeta();
  if (running) {
    numbers = buildPattern(patternSelect.value);
    currentIndex = 0;
    showQuestion();
  }
});

modeSelect.addEventListener("change", () => {
  updateMeta();
  if (running) {
    start();
  }
});

speedSelect.addEventListener("change", () => {
  if (running && modeSelect.value === "auto") {
    start();
  }
});

danSelect.addEventListener("change", () => {
  updateMeta();
  if (running) {
    currentIndex = 0;
    showQuestion();
  }
});

voiceEnabled.addEventListener("change", () => {
  if (voiceEnabled.value === "off") {
    synth.cancel();
  }
});

updateMeta();
