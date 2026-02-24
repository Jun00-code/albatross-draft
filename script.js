const mission = document.getElementById("missionAudio");
const fanfare = document.getElementById("fanfareAudio");
const nameInput = document.getElementById("nameInput");
const celebrationText = document.getElementById("celebrationText");

const canvas = document.getElementById("fireworks");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let repeatInterval = null;
let animationId = null;
let particles = [];

// 음성 로딩 보장
window.speechSynthesis.onvoiceschanged = () => {
  window.speechSynthesis.getVoices();
};

// Enter 실행
nameInput.addEventListener("keydown", function (e) {
  if (e.key === "Enter") {
    celebrate();
  }
});

function celebrate() {
  const name = nameInput.value.trim();
  if (!name) return;

  document.querySelector(".container").style.display = "none";

  // 🎵 mission
  mission.currentTime = 0;
  mission.volume = 0.25;
  mission.loop = true;
  mission.play();

  // 🎺 빵빠레
  fanfare.currentTime = 0;
  fanfare.volume = 0.2;
  fanfare.play();

  // 🎉 텍스트
  celebrationText.innerText = `${name} 선수 입부 축하드립니다!`;
  celebrationText.style.opacity = 1;

  startFireworks();

  // 🔊 반복 TTS 함수
  function speakRepeat() {
    mission.volume = 0.1;

    const speech = new SpeechSynthesisUtterance(
      `${name} 선수 입부 축하드립니다!`
    );

    speech.lang = "ko-KR";
    speech.rate = 0.8;
    speech.pitch = 0.9;
    speech.volume = 1;

    const voices = window.speechSynthesis.getVoices();

    const maleVoice = voices.find(voice =>
      voice.lang === "ko-KR" &&
      (
        voice.name.includes("남성") ||
        voice.name.toLowerCase().includes("male") ||
        voice.name.toLowerCase().includes("google")
      )
    );

    if (maleVoice) {
      speech.voice = maleVoice;
    }

    speech.onend = () => {
      mission.volume = 0.25;
    };

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(speech);
  }

  // 🔥 바로 실행
  speakRepeat();

  // 🔥 4초마다 반복
  repeatInterval = setInterval(() => {
    speakRepeat();
  }, 4000);

  // 🔥 12초 후 종료
  setTimeout(() => {
    stopCelebration();
  }, 12000);
}

function stopCelebration() {
  clearInterval(repeatInterval);
  window.speechSynthesis.cancel();

  mission.pause();
  mission.currentTime = 0;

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
  createExplosion(canvas.width / 2, canvas.height / 2);
  animate();
}

function stopFireworks() {
  cancelAnimationFrame(animationId);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function createExplosion(x, y) {
  for (let i = 0; i < 80; i++) {
    const angle = Math.random() * 2 * Math.PI;
    const speed = Math.random() * 6 + 2;

    particles.push({
      x: x,
      y: y,
      dx: Math.cos(angle) * speed,
      dy: Math.sin(angle) * speed,
      life: 100,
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
    p.dy += 0.05;
    p.life--;

    if (p.life <= 0) {
      particles.splice(index, 1);
    }
  });

  if (particles.length > 0) {
    animationId = requestAnimationFrame(animate);
  }
}