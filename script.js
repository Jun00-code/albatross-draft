const mission = document.getElementById("missionAudio");
const fanfare = document.getElementById("fanfareAudio");
const nameInput = document.getElementById("nameInput");
const celebrationText = document.getElementById("celebrationText");

const canvas = document.getElementById("fireworks");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let repeatInterval = null;
let fireworkInterval = null;
let animationId = null;
let particles = [];


//////////////////////////////////////////////////////
// 🎉 실행
//////////////////////////////////////////////////////

nameInput.addEventListener("keydown", function (e) {
  if (e.key === "Enter") {
    celebrate();
  }
});

function celebrate() {
  const name = nameInput.value.trim();
  if (!name) return;

  document.querySelector(".container").style.display = "none";

  celebrationText.innerText = `${name} 선수 입부 축하드립니다!`;
  celebrationText.style.opacity = 1;

  startFireworks();

  // 🎺 1️⃣ 빵빠레 먼저
  fanfare.currentTime = 0;
  fanfare.volume = 1;
  fanfare.play().catch(e => console.log(e));

  // 🎵 2️⃣ 빵빠레 끝나면 mission 시작
  fanfare.onended = () => {
    mission.currentTime = 0;
    mission.volume = 0.3;
    mission.loop = true;
    mission.play().catch(e => console.log(e));

    startSpeechLoop(name);
  };

  // 🔥 15초 후 전체 종료
  setTimeout(() => {
    stopCelebration();
  }, 40000);
}

//////////////////////////////////////////////////////
// 🔊 TTS 반복 루프 (안정 버전)
//////////////////////////////////////////////////////

function startSpeechLoop(name) {

  function speak() {

    const speech = new SpeechSynthesisUtterance(
      `${name} 선수 입부 축하드립니다!`
    );

    speech.lang = "ko-KR";
    speech.rate = 0.85;
    speech.pitch = 0.8;
    speech.volume = 1;

    const voices = window.speechSynthesis.getVoices();
    const koreanVoice = voices.find(v => v.lang === "ko-KR");

    if (koreanVoice) speech.voice = koreanVoice;

    // 🔥 음성 나올 때 배경음 줄임
    mission.volume = 0.1;

    speech.onend = () => {
      mission.volume = 0.3;
    };

    window.speechSynthesis.speak(speech);
  }

  // 🔥 즉시 1번 실행
  speak();

  // 🔥 5초마다 계속 반복
  repeatInterval = setInterval(() => {
    speak();
  }, 5000);
}

//////////////////////////////////////////////////////
// 🛑 종료
//////////////////////////////////////////////////////

function stopCelebration() {
  clearInterval(repeatInterval);
  window.speechSynthesis.cancel();

  mission.pause();
  mission.currentTime = 0;

  fanfare.pause();
  fanfare.currentTime = 0;

  celebrationText.style.opacity = 0;

  stopFireworks();

  setTimeout(() => {
    document.querySelector(".container").style.display = "block";
    nameInput.value = "";
  }, 1000);
}

//////////////////////////////////////////////////////
// 🎆 불꽃 애니메이션
//////////////////////////////////////////////////////
function startFireworks() {
  particles = [];

  fireworkInterval = setInterval(() => {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height * 0.6;
    createExplosion(x, y);
  }, 700);

  animate(); // 계속 돌게
}

function stopFireworks() {
  cancelAnimationFrame(animationId);
  clearInterval(fireworkInterval);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function createExplosion(x, y) {
  for (let i = 0; i < 120; i++) {
    const angle = Math.random() * 2 * Math.PI;
    const speed = Math.random() * 7 + 3;

    particles.push({
      x,
      y,
      dx: Math.cos(angle) * speed,
      dy: Math.sin(angle) * speed,
      life: 120,
      color: `hsl(${Math.random() * 360},100%,50%)`
    });
  }
}

function animate() {
  ctx.fillStyle = "rgba(0,0,0,0.2)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  particles.forEach((p, index) => {
    ctx.beginPath();
    ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();

    p.x += p.dx;
    p.y += p.dy;
    p.dy += 0.06;
    p.life--;

    if (p.life <= 0) {
      particles.splice(index, 1);
    }
  });

  // 🔥 무조건 계속 돌림 (핵심)
  animationId = requestAnimationFrame(animate);
}
