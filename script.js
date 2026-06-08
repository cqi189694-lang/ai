const canvas = document.querySelector(".heart-field");
const ctx = canvas.getContext("2d");
const revealItems = document.querySelectorAll("[data-reveal]");
const confettiButton = document.querySelector("[data-confetti]");
const yesButton = document.querySelector("[data-yes]");
const shyButton = document.querySelector("[data-shy]");
const answer = document.querySelector("[data-answer]");
const days = document.querySelector("[data-days]");
const music = document.querySelector("#bg-music");
const musicToggle = document.querySelector("[data-music-toggle]");
const musicText = document.querySelector("[data-music-text]");

const MUSIC_SRC = "assets/love.mp3";
let hearts = [];
let width = 0;
let height = 0;
let burst = 0;

const resize = () => {
  const ratio = window.devicePixelRatio || 1;
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
};

const makeHeart = (force = false) => ({
  x: Math.random() * width,
  y: force ? height + Math.random() * 80 : Math.random() * height,
  size: 12 + Math.random() * 22 + (force ? 10 : 0),
  speed: 0.35 + Math.random() * 0.9 + (force ? 1.2 : 0),
  drift: -0.55 + Math.random() * 1.1,
  alpha: 0.22 + Math.random() * 0.44,
  rotate: Math.random() * Math.PI,
  color: Math.random() > 0.5 ? "#f06f91" : "#f2c76f"
});

const drawHeart = (heart) => {
  ctx.save();
  ctx.translate(heart.x, heart.y);
  ctx.rotate(heart.rotate);
  ctx.scale(heart.size / 28, heart.size / 28);
  ctx.globalAlpha = heart.alpha;
  ctx.fillStyle = heart.color;
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.bezierCurveTo(-22, -8, -10, -24, 0, -10);
  ctx.bezierCurveTo(10, -24, 22, -8, 0, 8);
  ctx.fill();
  ctx.restore();
};

const animate = () => {
  ctx.clearRect(0, 0, width, height);

  if (hearts.length < 46 || burst > 0) {
    hearts.push(makeHeart(burst > 0));
    burst = Math.max(0, burst - 1);
  }

  hearts = hearts.filter((heart) => {
    heart.y -= heart.speed;
    heart.x += heart.drift;
    heart.rotate += 0.006;
    heart.alpha *= 0.997;
    drawHeart(heart);
    return heart.y > -80 && heart.alpha > 0.04;
  });

  requestAnimationFrame(animate);
};

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.16, rootMargin: "0px 0px -10% 0px" }
);

revealItems.forEach((item, index) => {
  item.style.transitionDelay = `${Math.min(index * 70, 360)}ms`;
  revealObserver.observe(item);
});

confettiButton.addEventListener("click", () => {
  burst = 36;
});

yesButton.addEventListener("click", () => {
  burst = 64;
  answer.textContent = "那就说好了：以后每一页，都一起写。";
});

shyButton.addEventListener("click", () => {
  burst = 18;
  answer.textContent = "好呀，我会慢慢靠近，也会一直认真。";
});

days.textContent = "1380";

if (music && musicToggle && musicText) {
  music.src = MUSIC_SRC;
  music.volume = 0.48;

  const setMusicState = (isPlaying) => {
    musicToggle.classList.toggle("is-playing", isPlaying);
    musicToggle.classList.remove("needs-tap");
    musicToggle.setAttribute("aria-pressed", String(isPlaying));
    musicToggle.setAttribute("aria-label", isPlaying ? "暂停背景音乐" : "播放背景音乐");
    musicText.textContent = isPlaying ? "播放中" : "音乐";
  };

  const playMusic = async () => {
    try {
      await music.play();
      setMusicState(true);
    } catch {
      musicToggle.classList.add("needs-tap");
      musicText.textContent = "点我播放";
    }
  };

  music.addEventListener("play", () => setMusicState(true));
  music.addEventListener("pause", () => setMusicState(false));
  music.addEventListener("error", () => {
    musicToggle.classList.add("needs-tap");
    musicText.textContent = "放入音乐";
  });

  musicToggle.addEventListener("click", () => {
    if (music.paused) {
      playMusic();
    } else {
      music.pause();
    }
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", playMusic, { once: true });
  } else {
    playMusic();
  }
}

resize();
window.addEventListener("resize", resize);
animate();
