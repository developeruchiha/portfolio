/* =========================================================
   PRELOADER
   ========================================================= */
let loadPct = 0;
const loadNum = document.getElementById('loadNum');
const loadBar = document.getElementById('loadBar');
const loader = document.getElementById('loader');

const loadInt = setInterval(() => {
  loadPct += Math.random() * 16;
  if (loadPct >= 100) {
    loadPct = 100;
    clearInterval(loadInt);
    setTimeout(() => loader.classList.add('hide'), 300);
  }
  loadNum.textContent = Math.floor(loadPct);
  loadBar.style.width = loadPct + '%';
}, 110);

/* =========================================================
   CUSTOM CURSOR
   ========================================================= */
const cDot = document.getElementById('cDot');
const cRing = document.getElementById('cRing');
let mx = window.innerWidth / 2, my = window.innerHeight / 2;
let rx = mx, ry = my;

document.addEventListener('mousemove', e => {
  mx = e.clientX; my = e.clientY;
  cDot.style.left = mx + 'px';
  cDot.style.top = my + 'px';
});

(function ringLoop() {
  rx += (mx - rx) * 0.16;
  ry += (my - ry) * 0.16;
  cRing.style.left = rx + 'px';
  cRing.style.top = ry + 'px';
  requestAnimationFrame(ringLoop);
})();

document.querySelectorAll('a, .chip, .stat, .think-card, .portrait-img, .theme-toggle').forEach(el => {
  el.addEventListener('mouseenter', () => cRing.classList.add('hovering'));
  el.addEventListener('mouseleave', () => cRing.classList.remove('hovering'));
});

/* =========================================================
   THREE.JS NEURAL NETWORK HERO
   ========================================================= */
const canvas = document.getElementById('three-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
camera.position.z = 7;

function sizeThree() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
sizeThree();
window.addEventListener('resize', sizeThree);

// --- node cloud distributed evenly on a sphere (fibonacci) ---
const NODE_COUNT = 220;
const nodes = [];
const nodeGeo = new THREE.BufferGeometry();
const nodePos = new Float32Array(NODE_COUNT * 3);

for (let i = 0; i < NODE_COUNT; i++) {
  const phi = Math.acos(1 - 2 * (i + 0.5) / NODE_COUNT);
  const theta = Math.PI * (1 + Math.sqrt(5)) * i;
  const r = 2.6 + (Math.random() - 0.5) * 0.5;
  const x = r * Math.sin(phi) * Math.cos(theta);
  const y = r * Math.sin(phi) * Math.sin(theta);
  const z = r * Math.cos(phi);
  nodePos[i * 3] = x; nodePos[i * 3 + 1] = y; nodePos[i * 3 + 2] = z;
  nodes.push(new THREE.Vector3(x, y, z));
}
nodeGeo.setAttribute('position', new THREE.BufferAttribute(nodePos, 3));
const nodeMat = new THREE.PointsMaterial({ color: 0x8b7ff0, size: 0.05, transparent: true, opacity: 0.9 });
const points = new THREE.Points(nodeGeo, nodeMat);

// --- connections between nearby nodes ---
const linePositions = [];
for (let i = 0; i < NODE_COUNT; i++) {
  for (let j = i + 1; j < NODE_COUNT; j++) {
    if (nodes[i].distanceTo(nodes[j]) < 0.85) {
      linePositions.push(
        nodes[i].x, nodes[i].y, nodes[i].z,
        nodes[j].x, nodes[j].y, nodes[j].z
      );
    }
  }
}
const lineGeo = new THREE.BufferGeometry();
lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
const lineMat = new THREE.LineBasicMaterial({ color: 0x27c496, transparent: true, opacity: 0.14 });
const lines = new THREE.LineSegments(lineGeo, lineMat);

// --- inner wireframe core ---
const coreGeo = new THREE.IcosahedronGeometry(1.15, 1);
const coreMat = new THREE.MeshBasicMaterial({ color: 0x8b7ff0, wireframe: true, transparent: true, opacity: 0.35 });
const core = new THREE.Mesh(coreGeo, coreMat);

// --- ambient drifting particles ---
const AMB = 400;
const ambGeo = new THREE.BufferGeometry();
const ambPos = new Float32Array(AMB * 3);
for (let i = 0; i < AMB; i++) {
  ambPos[i * 3] = (Math.random() - 0.5) * 22;
  ambPos[i * 3 + 1] = (Math.random() - 0.5) * 14;
  ambPos[i * 3 + 2] = (Math.random() - 0.5) * 10 - 3;
}
ambGeo.setAttribute('position', new THREE.BufferAttribute(ambPos, 3));
const ambMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.02, transparent: true, opacity: 0.4 });
const ambient = new THREE.Points(ambGeo, ambMat);

const group = new THREE.Group();
group.add(points);
group.add(lines);
group.add(core);
scene.add(group);
scene.add(ambient);

let targetRX = 0, targetRY = 0;
document.addEventListener('mousemove', e => {
  targetRY = ((e.clientX / window.innerWidth) - 0.5) * 0.7;
  targetRX = ((e.clientY / window.innerHeight) - 0.5) * 0.5;
});

let scrollY = 0;
window.addEventListener('scroll', () => { scrollY = window.scrollY; });

const clock = new THREE.Clock();
function animate() {
  const t = clock.getElapsedTime();

  group.rotation.y += 0.0016 + (targetRY - group.rotation.y) * 0.02;
  group.rotation.x += (targetRX - group.rotation.x) * 0.02;

  core.rotation.x = t * 0.3;
  core.rotation.y = t * 0.22;
  const s = 1 + Math.sin(t * 1.4) * 0.03;
  core.scale.set(s, s, s);

  camera.position.z = 7 + Math.min(scrollY / 300, 2.2);
  group.position.y = Math.min(scrollY / 500, 1.4);
  ambient.rotation.y = t * 0.01;

  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}
animate();

/* =========================================================
   DARK / LIGHT THEME TOGGLE
   ========================================================= */
const themeToggle = document.getElementById('themeToggle');
const sunIcon = document.getElementById('sunIcon');
const moonIcon = document.getElementById('moonIcon');
let isDark = true;

themeToggle.addEventListener('click', () => {
  isDark = !isDark;
  document.body.classList.toggle('light', !isDark);
  sunIcon.style.display = isDark ? 'block' : 'none';
  moonIcon.style.display = isDark ? 'none' : 'block';

  if (!isDark) {
    nodeMat.color.set(0x6b5ce7);
    lineMat.color.set(0x15a070);
    lineMat.opacity = 0.12;
    coreMat.color.set(0x6b5ce7);
    ambMat.color.set(0x333333);
    renderer.setClearColor(0xf5f5f0, 1);
  } else {
    nodeMat.color.set(0x8b7ff0);
    lineMat.color.set(0x27c496);
    lineMat.opacity = 0.14;
    coreMat.color.set(0x8b7ff0);
    ambMat.color.set(0xffffff);
    renderer.setClearColor(0x000000, 0);
  }
});

/* =========================================================
   VOICE INTRO
   ========================================================= */
const voiceAudio = document.getElementById('voiceAudio');
const voiceBtn = document.getElementById('voiceBtn');
const vPlay = document.getElementById('vPlay');
const vPause = document.getElementById('vPause');
const portraitRing = document.getElementById('portraitRing');

voiceBtn.addEventListener('click', () => {
  if (voiceAudio.paused) {
    voiceAudio.play().catch(() => {});
  } else {
    voiceAudio.pause();
  }
});

function voiceIdle() {
  vPlay.style.display = 'block';
  vPause.style.display = 'none';
  portraitRing.classList.remove('speaking');
}
voiceAudio.addEventListener('play', () => {
  vPlay.style.display = 'none';
  vPause.style.display = 'block';
  portraitRing.classList.add('speaking');
});
voiceAudio.addEventListener('pause', voiceIdle);
voiceAudio.addEventListener('ended', voiceIdle);

/* =========================================================
   MAGNETIC BUTTONS
   ========================================================= */
document.querySelectorAll('.btn, .plink.primary, .theme-toggle').forEach(el => {
  el.addEventListener('mousemove', e => {
    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left - r.width / 2;
    const y = e.clientY - r.top - r.height / 2;
    el.style.transform = `translate(${x * 0.25}px, ${y * 0.35}px)`;
  });
  el.addEventListener('mouseleave', () => {
    el.style.transition = 'transform .4s cubic-bezier(.16,1,.3,1)';
    el.style.transform = 'translate(0,0)';
    setTimeout(() => { el.style.transition = ''; }, 400);
  });
});

/* =========================================================
   TEXT SCRAMBLE ON SECTION TITLES
   ========================================================= */
const scrambleChars = '!<>-_\\/[]{}—=+*^?#01';

function scrambleText(el) {
  const original = el.dataset.original || el.textContent;
  el.dataset.original = original;
  let frame = 0;
  const totalFrames = original.length * 2 + 10;

  const interval = setInterval(() => {
    frame++;
    let out = '';
    for (let i = 0; i < original.length; i++) {
      if (original[i] === ' ' || original[i] === '\n') { out += original[i]; continue; }
      if (i < frame / 2) out += original[i];
      else out += scrambleChars[Math.floor(Math.random() * scrambleChars.length)];
    }
    el.textContent = out;
    if (frame >= totalFrames) {
      clearInterval(interval);
      el.textContent = original;
    }
  }, 28);
}

const scrambleObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting && !e.target.dataset.scrambled) {
      e.target.dataset.scrambled = '1';
      scrambleText(e.target);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('.sec-title, .hero-eyebrow').forEach(el => scrambleObs.observe(el));

/* =========================================================
   NUMBER COUNTERS
   ========================================================= */
function animateCounter(el) {
  const raw = el.dataset.target;
  const numeric = parseInt(raw.replace(/\D/g, ''), 10);

  // skip animation for non-numeric labels like "0→1"
  if (isNaN(numeric) || /→/.test(raw)) { el.textContent = raw; return; }

  const suffix = raw.replace(/[0-9]/g, '');
  const dur = 1400;
  const start = performance.now();

  function step(now) {
    const p = Math.min((now - start) / dur, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.floor(eased * numeric) + suffix;
    if (p < 1) requestAnimationFrame(step);
    else el.textContent = raw;
  }
  requestAnimationFrame(step);
}

const counterObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting && !e.target.dataset.counted) {
      e.target.dataset.counted = '1';
      animateCounter(e.target);
    }
  });
}, { threshold: 0.6 });

document.querySelectorAll('.stat .n').forEach(el => {
  el.dataset.target = el.textContent.trim();
  if (!/→/.test(el.dataset.target)) el.textContent = '0';
  counterObs.observe(el);
});

/* =========================================================
   MARQUEE (duplicate for seamless loop)
   ========================================================= */
const track = document.getElementById('marqueeTrack');
track.innerHTML += track.innerHTML;

/* =========================================================
   EASTER EGG — click the portrait 5 times
   ========================================================= */
const portraitImg = document.querySelector('.portrait-img');
const eggToast = document.getElementById('eggToast');
let eggClicks = 0;
let eggTimeout;

if (portraitImg) {
  portraitImg.addEventListener('click', () => {
    eggClicks++;
    if (eggClicks >= 5) {
      eggToast.classList.add('show');
      eggClicks = 0;
      clearTimeout(eggTimeout);
      eggTimeout = setTimeout(() => eggToast.classList.remove('show'), 6000);
    }
  });
}

/* =========================================================
   SCROLL REVEAL
   ========================================================= */
const revealObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) e.target.classList.add('in');
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));