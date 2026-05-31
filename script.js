const loadingScreen = document.getElementById("loadingScreen");
const openSurpriseButton = document.getElementById("openSurprise");
const blowCandlesButton = document.getElementById("blowCandles");
const finalSurpriseButton = document.getElementById("finalSurprise");
const birthdaySong = document.getElementById("birthdaySong");
const firecrackerAudio = document.getElementById("firecrackerSound");
const celebration = document.getElementById("celebration");
const birthdayCake = document.getElementById("birthdayCake");
const wishResult = document.getElementById("wishResult");
const wishText = document.getElementById("wishText");
const wishDots = document.getElementById("wishDots");
const finalMessage = document.getElementById("finalMessage");
const risingBalloons = document.getElementById("risingBalloons");
const ambient = document.getElementById("ambient");

const wishes = [
  "May your smile always shine.",
  "May your dreams come true.",
  "May happiness follow you everywhere.",
  "Wishing you a wonderful year ahead."
];

const confettiCanvas = document.getElementById("confettiCanvas");
const confettiContext = confettiCanvas.getContext("2d");
const fireworksCanvas = document.getElementById("fireworksCanvas");
const fireworksContext = fireworksCanvas.getContext("2d");

let confettiPieces = [];
let fireworks = [];
let wishIndex = 0;
let charIndex = 0;
let typingTimer;
let fireworksAnimation;
let audioContext;
let audioMaster;
let birthdayMusicStarted = false;

const colors = ["#ffd36a", "#ff7cb6", "#ffffff", "#d8b4fe", "#8b5cf6"];

// Keep both effect canvases sharp on high-DPI screens.
function resizeCanvases() {
  const ratio = window.devicePixelRatio || 1;
  [confettiCanvas, fireworksCanvas].forEach((canvas) => {
    canvas.width = window.innerWidth * ratio;
    canvas.height = window.innerHeight * ratio;
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
    canvas.getContext("2d").setTransform(ratio, 0, 0, ratio, 0, 0);
  });
}

function randomBetween(min, max) {
  return Math.random() * (max - min) + min;
}

// Web Audio effects make button interactions audible without extra sound files.
function getAudioContext() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;

  if (!AudioContextClass) {
    return null;
  }

  if (!audioContext) {
    audioContext = new AudioContextClass();
    audioMaster = audioContext.createGain();
    audioMaster.gain.setValueAtTime(1.55, audioContext.currentTime);
    audioMaster.connect(audioContext.destination);
  }

  if (audioContext.state === "suspended") {
    audioContext.resume();
  }

  return audioContext;
}

function playTone({ frequency, startTime, duration, type = "sine", gain = 0.12 }) {
  const context = getAudioContext();

  if (!context) {
    return;
  }

  const oscillator = context.createOscillator();
  const volume = context.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, startTime);
  volume.gain.setValueAtTime(0.0001, startTime);
  volume.gain.exponentialRampToValueAtTime(gain, startTime + 0.025);
  volume.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  oscillator.connect(volume);
  volume.connect(audioMaster || context.destination);
  oscillator.start(startTime);
  oscillator.stop(startTime + duration + 0.03);
}

function playSparkleSound() {
  const context = getAudioContext();

  if (!context) {
    return;
  }

  const now = context.currentTime;
  [659.25, 987.77, 1318.51].forEach((frequency, index) => {
    playTone({
      frequency,
      startTime: now + index * 0.06,
      duration: 0.24,
      type: "triangle",
      gain: 0.1
    });
  });
}

function playCandleSound() {
  const context = getAudioContext();

  if (!context) {
    return;
  }

  const now = context.currentTime;
  playTone({ frequency: 392, startTime: now, duration: 0.16, type: "sine", gain: 0.09 });
  playTone({ frequency: 523.25, startTime: now + 0.08, duration: 0.22, type: "triangle", gain: 0.1 });

  // Gentle breath-like noise for blowing out the candles.
  const bufferSize = context.sampleRate * 0.28;
  const buffer = context.createBuffer(1, bufferSize, context.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i += 1) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  }

  const noise = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const volume = context.createGain();

  filter.type = "lowpass";
  filter.frequency.setValueAtTime(900, now);
  volume.gain.setValueAtTime(0.05, now);
  volume.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
  noise.buffer = buffer;
  noise.connect(filter);
  filter.connect(volume);
  volume.connect(context.destination);
  noise.start(now);
  noise.stop(now + 0.3);
}

function playNoiseBurst(startTime, duration, gainValue, filterFrequency) {
  const context = getAudioContext();

  if (!context) {
    return;
  }

  const bufferSize = context.sampleRate * duration;
  const buffer = context.createBuffer(1, bufferSize, context.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i += 1) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  }

  const noise = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const volume = context.createGain();

  filter.type = "bandpass";
  filter.frequency.setValueAtTime(filterFrequency, startTime);
  filter.Q.setValueAtTime(1.4, startTime);
  volume.gain.setValueAtTime(0.0001, startTime);
  volume.gain.exponentialRampToValueAtTime(gainValue, startTime + 0.01);
  volume.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  noise.buffer = buffer;
  noise.connect(filter);
  filter.connect(volume);
  volume.connect(audioMaster || context.destination);
  noise.start(startTime);
  noise.stop(startTime + duration + 0.02);
}

function playFirecrackerSound() {
  firecrackerAudio.currentTime = 0;
  firecrackerAudio.volume = 1;
  firecrackerAudio.play().catch((error) => {
    console.info("Firecracker audio will use generated fallback.", error);
  });

  const context = getAudioContext();

  if (!context) {
    return;
  }

  const now = context.currentTime;
  playNoiseBurst(now, 0.18, 0.62, 160);
  playNoiseBurst(now + 0.18, 0.34, 0.46, 1500);

  for (let i = 0; i < 16; i += 1) {
    playNoiseBurst(now + 0.26 + i * 0.045, randomBetween(0.04, 0.09), randomBetween(0.11, 0.24), randomBetween(2200, 5600));
  }

  [261.63, 329.63, 392, 523.25, 783.99].forEach((frequency, index) => {
    playTone({
      frequency,
      startTime: now + index * 0.045,
      duration: 0.34,
      type: "sawtooth",
      gain: 0.16
    });
  });
}

// Ambient particles provide the constant subtle sparkle in the background.
function createAmbientParticles() {
  const fragment = document.createDocumentFragment();

  for (let i = 0; i < 70; i += 1) {
    const particle = document.createElement("span");
    particle.className = "particle";
    particle.style.left = `${Math.random() * 100}%`;
    particle.style.animationDuration = `${randomBetween(8, 18)}s`;
    particle.style.animationDelay = `${randomBetween(-18, 0)}s`;
    particle.style.color = colors[Math.floor(Math.random() * colors.length)];
    particle.style.opacity = randomBetween(0.28, 0.9);
    fragment.appendChild(particle);
  }

  ambient.appendChild(fragment);
}

// Creates progress dots for the rotating typewriter wishes.
function setupWishDots() {
  wishes.forEach((_, index) => {
    const dot = document.createElement("span");
    if (index === 0) {
      dot.classList.add("active");
    }
    wishDots.appendChild(dot);
  });
}

function updateWishDots() {
  [...wishDots.children].forEach((dot, index) => {
    dot.classList.toggle("active", index === wishIndex);
  });
}

// Loops through every birthday wish with a typewriter animation.
function typeWish() {
  clearTimeout(typingTimer);
  updateWishDots();

  if (charIndex <= wishes[wishIndex].length) {
    wishText.textContent = wishes[wishIndex].slice(0, charIndex);
    charIndex += 1;
    typingTimer = setTimeout(typeWish, 62);
    return;
  }

  typingTimer = setTimeout(() => {
    wishIndex = (wishIndex + 1) % wishes.length;
    charIndex = 0;
    typeWish();
  }, 1500);
}

// Canvas confetti is lightweight and can be triggered repeatedly.
function launchConfetti(amount = 170) {
  for (let i = 0; i < amount; i += 1) {
    confettiPieces.push({
      x: randomBetween(0, window.innerWidth),
      y: randomBetween(-80, -10),
      size: randomBetween(6, 13),
      color: colors[Math.floor(Math.random() * colors.length)],
      speed: randomBetween(2.4, 6.8),
      drift: randomBetween(-1.8, 1.8),
      rotation: randomBetween(0, Math.PI * 2),
      rotationSpeed: randomBetween(-0.16, 0.16),
      opacity: 1
    });
  }
}

function drawConfetti() {
  confettiContext.clearRect(0, 0, window.innerWidth, window.innerHeight);

  confettiPieces = confettiPieces.filter((piece) => piece.y < window.innerHeight + 40 && piece.opacity > 0);

  confettiPieces.forEach((piece) => {
    piece.y += piece.speed;
    piece.x += piece.drift;
    piece.rotation += piece.rotationSpeed;
    piece.opacity -= 0.0028;

    confettiContext.save();
    confettiContext.globalAlpha = Math.max(piece.opacity, 0);
    confettiContext.translate(piece.x, piece.y);
    confettiContext.rotate(piece.rotation);
    confettiContext.fillStyle = piece.color;
    confettiContext.fillRect(-piece.size / 2, -piece.size / 2, piece.size, piece.size * 0.58);
    confettiContext.restore();
  });

  requestAnimationFrame(drawConfetti);
}

// Heart bursts are DOM-based so they can originate from the exact click point.
function burstHearts(x, y) {
  for (let i = 0; i < 18; i += 1) {
    const heart = document.createElement("span");
    heart.className = "heart-pop";
    heart.textContent = "♥";
    heart.style.left = `${x}px`;
    heart.style.top = `${y}px`;
    heart.style.setProperty("--x", `${randomBetween(-140, 140)}px`);
    heart.style.setProperty("--y", `${randomBetween(-150, 80)}px`);
    document.body.appendChild(heart);
    heart.addEventListener("animationend", () => heart.remove());
  }
}

// Fireworks are particles radiating from a random point in the upper viewport.
function createFirework(x = randomBetween(80, window.innerWidth - 80), y = randomBetween(80, window.innerHeight * 0.52)) {
  const particleCount = 70;
  const hueColor = colors[Math.floor(Math.random() * colors.length)];

  for (let i = 0; i < particleCount; i += 1) {
    const angle = (Math.PI * 2 * i) / particleCount;
    const speed = randomBetween(1.6, 5.2);
    fireworks.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      gravity: 0.035,
      alpha: 1,
      color: hueColor,
      size: randomBetween(1.4, 3.2)
    });
  }
}

function drawFireworks() {
  fireworksContext.clearRect(0, 0, window.innerWidth, window.innerHeight);
  fireworks = fireworks.filter((spark) => spark.alpha > 0.02);

  fireworks.forEach((spark) => {
    spark.x += spark.vx;
    spark.y += spark.vy;
    spark.vy += spark.gravity;
    spark.alpha *= 0.974;

    fireworksContext.save();
    fireworksContext.globalAlpha = spark.alpha;
    fireworksContext.fillStyle = spark.color;
    fireworksContext.shadowBlur = 20;
    fireworksContext.shadowColor = spark.color;
    fireworksContext.beginPath();
    fireworksContext.arc(spark.x, spark.y, spark.size, 0, Math.PI * 2);
    fireworksContext.fill();
    fireworksContext.restore();
  });

  fireworksAnimation = requestAnimationFrame(drawFireworks);
}

function launchFireworksShow() {
  cancelAnimationFrame(fireworksAnimation);
  drawFireworks();

  for (let i = 0; i < 7; i += 1) {
    setTimeout(() => createFirework(), i * 360);
  }
}

// Final surprise adds upward balloons for a grand closing moment.
function launchRisingBalloons() {
  const fragment = document.createDocumentFragment();

  for (let i = 0; i < 18; i += 1) {
    const balloon = document.createElement("span");
    balloon.className = "rise-balloon";
    balloon.style.left = `${randomBetween(4, 94)}%`;
    balloon.style.animationDelay = `${randomBetween(0, 3)}s`;
    balloon.style.setProperty("--drift", `${randomBetween(-90, 90)}px`);
    balloon.style.background = `linear-gradient(135deg, #fff, ${colors[i % colors.length]}, #8b5cf6)`;
    fragment.appendChild(balloon);
  }

  risingBalloons.appendChild(fragment);
  setTimeout(() => {
    risingBalloons.innerHTML = "";
  }, 11000);
}

// Browsers may block autoplay, so the first click also retries the music.
async function playBirthdaySong({ restart = false } = {}) {
  getAudioContext();
  birthdaySong.volume = 0.86;
  birthdaySong.loop = true;

  if (restart) {
    birthdaySong.currentTime = 0;
  }

  try {
    await birthdaySong.play();
    birthdayMusicStarted = true;
  } catch (error) {
    birthdayMusicStarted = false;
    console.info("Birthday music will start after the first user interaction.", error);
  }
}

// First surprise: confetti, music, cake reveal, wishes, and smooth scroll.
function openBirthdaySurprise(event) {
  playFirecrackerSound();
  playSparkleSound();
  launchConfetti(220);
  burstHearts(event.clientX, event.clientY);
  if (!birthdayMusicStarted || birthdaySong.paused) {
    playBirthdaySong();
  }
  celebration.classList.add("visible");
  birthdayCake.classList.add("revealed");
  typeWish();
  document.getElementById("celebration").scrollIntoView({ behavior: "smooth" });
}

// Candle interaction: extinguish flames and confirm that the wish is traveling.
function blowCandles(event) {
  playFirecrackerSound();
  playCandleSound();
  if (!birthdayMusicStarted || birthdaySong.paused) {
    playBirthdaySong();
  }
  birthdayCake.classList.add("extinguished");
  wishResult.classList.add("visible");
  launchConfetti(150);
  burstHearts(event.clientX, event.clientY);
}

// Finale: fireworks, floating balloons, confetti, hearts, and the glowing message.
function finalSurprise(event) {
  playFirecrackerSound();
  if (!birthdayMusicStarted || birthdaySong.paused) {
    playBirthdaySong();
  }
  finalMessage.classList.add("visible");
  launchFireworksShow();
  launchRisingBalloons();
  launchConfetti(120);
  burstHearts(event.clientX, event.clientY);
}

window.addEventListener("load", () => {
  setTimeout(() => loadingScreen.classList.add("hidden"), 850);
  playBirthdaySong({ restart: true });
});

window.addEventListener("resize", resizeCanvases);
openSurpriseButton.addEventListener("click", openBirthdaySurprise);
blowCandlesButton.addEventListener("click", blowCandles);
finalSurpriseButton.addEventListener("click", finalSurprise);

resizeCanvases();
createAmbientParticles();
setupWishDots();
drawConfetti();
