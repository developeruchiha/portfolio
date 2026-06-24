// ---------- ambient particle background ----------
const bgCanvas = document.getElementById('bgCanvas');
const bctx = bgCanvas.getContext('2d');
let W, H, particles = [];

function resizeBg() {
  W = bgCanvas.width = window.innerWidth;
  H = bgCanvas.height = window.innerHeight;
}
resizeBg();
window.addEventListener('resize', resizeBg);

function initParticles() {
  particles = [];
  const count = Math.min(70, Math.floor(W / 18));
  for (let i = 0; i < count; i++) {
    particles.push({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.15,
      vy: (Math.random() - 0.5) * 0.15,
      r: Math.random() * 1.4 + 0.4
    });
  }
}
initParticles();
window.addEventListener('resize', initParticles);

let mouseX = W / 2, mouseY = H / 2;
window.addEventListener('mousemove', e => { mouseX = e.clientX; mouseY = e.clientY; });

function drawBg() {
  bctx.clearRect(0, 0, W, H);
  bctx.fillStyle = 'rgba(127,119,221,0.55)';
  for (const p of particles) {
    p.x += p.vx; p.y += p.vy;
    const dx = mouseX - p.x, dy = mouseY - p.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 140) {
      p.x -= dx * 0.0025;
      p.y -= dy * 0.0025;
    }
    if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
    if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
    bctx.beginPath();
    bctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    bctx.fill();
  }
  bctx.strokeStyle = 'rgba(127,119,221,0.08)';
  bctx.lineWidth = 0.6;
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const a = particles[i], b = particles[j];
      const dx = a.x - b.x, dy = a.y - b.y;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d < 110) {
        bctx.beginPath();
        bctx.moveTo(a.x, a.y);
        bctx.lineTo(b.x, b.y);
        bctx.stroke();
      }
    }
  }
  requestAnimationFrame(drawBg);
}
drawBg();

// ---------- voice intro playback ----------
const audioEl = document.getElementById('voiceAudio');
const playBtn = document.getElementById('playBtn');
const playIcon = document.getElementById('playIcon');
const pauseIcon = document.getElementById('pauseIcon');
const glowRing = document.getElementById('glowRing');

playBtn.addEventListener('click', () => {
  if (audioEl.paused) {
    audioEl.play().catch(() => {});
  } else {
    audioEl.pause();
  }
});
audioEl.addEventListener('play', () => {
  playIcon.style.display = 'none';
  pauseIcon.style.display = 'block';
  glowRing.classList.add('speaking');
});
audioEl.addEventListener('pause', () => {
  playIcon.style.display = 'block';
  pauseIcon.style.display = 'none';
  glowRing.classList.remove('speaking');
});
audioEl.addEventListener('ended', () => {
  playIcon.style.display = 'block';
  pauseIcon.style.display = 'none';
  glowRing.classList.remove('speaking');
});

// ---------- typed tagline + bio ----------
const taglineEl = document.getElementById('typedTagline');
const bioEl = document.getElementById('typedBio');
const fullTagline = "Aspiring AI Product Manager (in the making) | XR + UX + Game Design → Product";
const fullBio = "I grew up watching products win and fail in my family's retail shop — now I build them, deliberately, in AI.";
let charIdx = 0;

function typeTagline() {
  if (charIdx <= fullTagline.length) {
    taglineEl.innerHTML = fullTagline.slice(0, charIdx) + '<span class="cursor">&nbsp;</span>';
    charIdx++;
    setTimeout(typeTagline, 28);
  } else {
    taglineEl.innerHTML = fullTagline + '<span class="cursor">&nbsp;</span>';
    setTimeout(typeBio, 200);
  }
}

let bioIdx = 0;
function typeBio() {
  if (bioIdx <= fullBio.length) {
    bioEl.innerHTML = fullBio.slice(0, bioIdx) + '<span class="cursor">&nbsp;</span>';
    bioIdx++;
    setTimeout(typeBio, 22);
  } else {
    bioEl.innerHTML = fullBio;
  }
}
setTimeout(typeTagline, 500);

// ---------- scroll reveal ----------
const revealEls = document.querySelectorAll('.reveal');
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in');
    }
  });
}, { threshold: 0.15 });
revealEls.forEach(el => observer.observe(el));