/* ═══════════════════════════════════════════════
   BaFe₁₂O₁₉ Hexaferrite Synthesis — JavaScript
═══════════════════════════════════════════════ */

// ─── DATA ─────────────────────────────────────

const ROUTES = {
  solgel: {
    name: "Sol-Gel Method",
    description: "The sol-gel process involves dissolving metal nitrate precursors in distilled water, adding a chelating agent (citric acid) to form a stable sol, then slowly evaporating to create a viscous gel. Controlled pyrolysis and calcination yield high-purity, homogeneous nanoparticles with narrow size distributions.",
    advantages: ["High homogeneity", "Low calcination temp", "Controllable morphology", "Fine particle size"],
    steps: [
      { icon: "🧪", title: "Dissolve Nitrates", detail: "Ba(NO₃)₂ + Fe(NO₃)₃ in DI water, Fe:Ba = 11:1", temp: null },
      { icon: "🍋", title: "Add Citric Acid", detail: "Chelating agent; molar ratio metal:citrate = 1:3", temp: null },
      { icon: "🌡", title: "pH Adjustment", detail: "Ammonia added to reach pH 7–8 for stable sol", temp: null },
      { icon: "💧", title: "Gel Formation", detail: "Evaporate at 80°C until viscous transparent gel forms", temp: "80°C" },
      { icon: "🔥", title: "Auto-Combustion", detail: "Gel ignites at ~200°C, forming fluffy precursor ash", temp: "200°C" },
      { icon: "⚗️", title: "Calcination", detail: "Heat-treat at 800°C for 2–4h in air to crystallize BaFe₁₂O₁₉", temp: "800°C" },
    ]
  },
  coprecip: {
    name: "Co-Precipitation Method",
    description: "Co-precipitation is among the simplest and most scalable routes. Mixed metal solutions are simultaneously precipitated using a base (NaOH or NH₄OH), forming hydroxide/carbonate precursors which are filtered, washed, and calcined to form crystalline hexaferrite.",
    advantages: ["Simple & scalable", "Low cost", "Aqueous process", "Batch production"],
    steps: [
      { icon: "⚗️", title: "Prepare Solution", detail: "Dissolve Ba²⁺ and Fe³⁺ chlorides or nitrates in water", temp: null },
      { icon: "🧫", title: "Precipitation", detail: "Add NaOH/NH₄OH dropwise under vigorous stirring", temp: "60°C" },
      { icon: "🔄", title: "Aging", detail: "Stir for 2–3h; hydroxide/carbonate co-precipitates", temp: "70°C" },
      { icon: "🧲", title: "Separation", detail: "Filter or magnetically separate precipitate, wash 3×", temp: null },
      { icon: "🌬", title: "Drying", detail: "Dry at 100–120°C overnight to remove moisture", temp: "120°C" },
      { icon: "🔥", title: "Calcination", detail: "Fire at 850–900°C for 3h; hexagonal phase confirmed by XRD", temp: "900°C" },
    ]
  },
  hydrothermal: {
    name: "Hydrothermal Method",
    description: "Hydrothermal synthesis uses a sealed autoclave at elevated temperature and pressure, producing highly crystalline particles directly without a separate calcination step. The method enables precise control of particle size and morphology through temperature, pressure, and reaction time.",
    advantages: ["Direct crystallization", "No calcination needed", "High crystallinity", "Precise size control"],
    steps: [
      { icon: "🧪", title: "Mix Precursors", detail: "Fe³⁺ and Ba²⁺ salts in alkaline solution (NaOH 12M)", temp: null },
      { icon: "🔩", title: "Load Autoclave", detail: "Transfer to Teflon-lined stainless steel autoclave (80% fill)", temp: null },
      { icon: "♨️", title: "Hydrothermal Rxn", detail: "Seal autoclave; heat to 180–220°C for 12–24h", temp: "200°C" },
      { icon: "📉", title: "Cool Down", detail: "Allow to cool naturally to room temperature (~4h)", temp: "25°C" },
      { icon: "🚿", title: "Wash & Filter", detail: "Wash with DI water + ethanol; filter to neutral pH", temp: null },
      { icon: "✅", title: "Dry Product", detail: "Dry at 80°C; hexaferrite platelets ready for characterization", temp: "80°C" },
    ]
  },
  combustion: {
    name: "Combustion Synthesis",
    description: "Solution combustion synthesis uses an oxidizer–fuel mixture that self-ignites to produce phase-pure hexaferrite in minutes. Common fuels include urea, citric acid, or sucrose. The exothermic reaction generates localized temperatures >1000°C, promoting rapid crystallization and yielding porous microparticles.",
    advantages: ["Extremely fast (<5 min)", "Energy efficient", "Porous microstructure", "Large surface area"],
    steps: [
      { icon: "🧪", title: "Precursor Mix", detail: "Ba(NO₃)₂ + Fe(NO₃)₃ dissolved in minimal water", temp: null },
      { icon: "🍬", title: "Add Fuel", detail: "Sucrose or citric acid added (fuel:oxidizer ratio 1:1)", temp: null },
      { icon: "🌀", title: "Stir & Heat", detail: "Mix on hotplate at 100°C until homogeneous viscous gel", temp: "100°C" },
      { icon: "💥", title: "Ignition!", detail: "Insert into pre-heated furnace at 350°C; auto-ignition occurs", temp: "350°C" },
      { icon: "🌋", title: "Combustion", detail: "Exothermic reaction (~1200°C local); fluffy foam product forms", temp: "~1200°C" },
      { icon: "🔥", title: "Post-Anneal", detail: "Anneal at 700–800°C to improve crystallinity and remove carbon", temp: "750°C" },
    ]
  }
};

const TEMP_STAGES = [
  { temp: 25, event: "▶ Heating begins — sample loaded into furnace", stageIdx: 0 },
  { temp: 200, event: "💧 Free water evaporation, nitrate decomposition starts", stageIdx: 1 },
  { temp: 400, event: "⚗️ Organic burnout complete, amorphous oxide phase", stageIdx: 2 },
  { temp: 700, event: "⬡ Hexaferrite nucleation begins — M-phase forming", stageIdx: 3 },
  { temp: 900, event: "✅ Phase-pure BaFe₁₂O₁₉ — crystallization complete", stageIdx: 4 },
];

// ─── PARTICLES ────────────────────────────────

(function initParticles() {
  const canvas = document.getElementById('particleCanvas');
  const ctx = canvas.getContext('2d');
  let W, H, particles = [];

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function Particle() {
    this.x = Math.random() * W;
    this.y = Math.random() * H;
    this.vx = (Math.random() - 0.5) * 0.3;
    this.vy = (Math.random() - 0.5) * 0.3;
    this.r = Math.random() * 1.5 + 0.3;
    this.alpha = Math.random() * 0.6 + 0.1;
    this.color = Math.random() > 0.6 ? '#00e5ff' : Math.random() > 0.5 ? '#ff6b35' : '#7fff6f';
  }

  function init() {
    particles = [];
    const count = Math.floor((W * H) / 12000);
    for (let i = 0; i < count; i++) particles.push(new Particle());
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // Draw connections
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(30,45,74,${(1 - dist / 120) * 0.6})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }

    // Draw particles
    particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.alpha;
      ctx.fill();
      ctx.globalAlpha = 1;

      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
    });

    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', () => { resize(); init(); });
  resize(); init(); draw();
})();

// ─── ROUTE FLOW ───────────────────────────────

function renderRoute(key) {
  const route = ROUTES[key];
  const diagram = document.getElementById('flowDiagram');
  const info = document.getElementById('routeInfo');

  diagram.innerHTML = '';
  route.steps.forEach((step, i) => {
    const el = document.createElement('div');
    el.className = 'flow-step';
    el.style.animationDelay = `${i * 0.07}s`;
    el.innerHTML = `
      <div class="step-num">0${i + 1}</div>
      <div class="step-icon">${step.icon}</div>
      <div class="step-title">${step.title}</div>
      <div class="step-detail">${step.detail}</div>
      ${step.temp ? `<div class="step-temp">${step.temp}</div>` : ''}
    `;
    diagram.appendChild(el);
  });

  const advTags = route.advantages.map(a => `<div class="adv-tag">${a}</div>`).join('');
  info.innerHTML = `
    <h3>${route.name}</h3>
    <p>${route.description}</p>
    <div class="route-advantages">${advTags}</div>
  `;
}

document.querySelectorAll('.route-tab').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.route-tab').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderRoute(btn.dataset.route);
  });
});

renderRoute('solgel');

// ─── COMPOUND SELECTION ───────────────────────

document.querySelectorAll('.compound').forEach(c => {
  c.addEventListener('click', () => {
    const card = c.closest('.precursor-card');
    card.querySelectorAll('.compound').forEach(x => x.classList.remove('active'));
    c.classList.add('active');
  });
});

// ─── TEMPERATURE SIMULATION ───────────────────

(function initTempSim() {
  const runBtn = document.getElementById('runBtn');
  const tempDisplay = document.getElementById('tempDisplay');
  const progressFill = document.getElementById('progressFill');
  const progressCursor = document.getElementById('progressCursor');
  const tempEvents = document.getElementById('tempEvents');
  const furnaceGlow = document.getElementById('furnaceGlow');
  const flames = document.querySelectorAll('.flame');
  const stages = document.querySelectorAll('.stage');

  const maxTemp = 900;
  let running = false;
  let animFrame;
  let currentTemp = 25;
  let startTime;
  const duration = 7000; // 7 seconds total

  function tempToPercent(t) {
    return ((t - 25) / (maxTemp - 25)) * 100;
  }

  function interpolateTemp(progress) {
    // Ease-in curve to simulate real heating
    return Math.round(25 + (maxTemp - 25) * Math.pow(progress, 0.7));
  }

  function setGlow(temp) {
    const frac = (temp - 25) / (maxTemp - 25);
    const r = Math.round(255 * Math.min(1, frac * 2));
    const g = Math.round(120 * Math.pow(frac, 2));
    const opacity = frac * 0.85;
    furnaceGlow.style.background = `radial-gradient(ellipse at 50% 80%, rgba(${r},${g},0,${opacity}) 0%, transparent 70%)`;
    flames.forEach(f => { f.style.opacity = frac * 0.9; });
  }

  function updateStageMarkers(temp) {
    TEMP_STAGES.forEach((s, i) => {
      stages[i].classList.toggle('active', temp >= s.temp);
    });
  }

  function checkEvents(prevTemp, newTemp) {
    TEMP_STAGES.forEach(s => {
      if (prevTemp < s.temp && newTemp >= s.temp) {
        const line = document.createElement('div');
        line.textContent = s.event;
        line.style.opacity = '0';
        line.style.transition = 'opacity 0.5s';
        tempEvents.appendChild(line);
        requestAnimationFrame(() => line.style.opacity = '1');
      }
    });
  }

  function tick(timestamp) {
    if (!startTime) startTime = timestamp;
    const elapsed = timestamp - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const prevTemp = currentTemp;
    currentTemp = interpolateTemp(progress);

    const pct = tempToPercent(currentTemp);
    tempDisplay.textContent = `${currentTemp} °C`;
    progressFill.style.width = pct + '%';
    progressCursor.style.left = pct + '%';

    setGlow(currentTemp);
    updateStageMarkers(currentTemp);
    checkEvents(prevTemp, currentTemp);

    if (progress < 1) {
      animFrame = requestAnimationFrame(tick);
    } else {
      runBtn.disabled = false;
      runBtn.textContent = '↺ RUN AGAIN';
      running = false;
    }
  }

  runBtn.addEventListener('click', () => {
    if (running) return;
    running = true;
    runBtn.disabled = true;
    runBtn.textContent = '⏳ RUNNING...';

    // Reset
    currentTemp = 25;
    startTime = null;
    tempDisplay.textContent = '25 °C';
    progressFill.style.width = '0%';
    progressCursor.style.left = '0%';
    tempEvents.innerHTML = '';
    setGlow(25);
    stages.forEach(s => s.classList.remove('active'));
    cancelAnimationFrame(animFrame);

    animFrame = requestAnimationFrame(tick);
  });
})();

// ─── CRYSTAL CANVAS ───────────────────────────

(function initCrystal() {
  const canvas = document.getElementById('crystalCanvas');
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  let angle = 0;

  // Simplified 2D representation of hexaferrite layer structure
  const BaColor = '#00e5ff';
  const FeColor = '#ff6b35';
  const OColor  = '#ff3355';

  function hexagon(cx, cy, r, color, alpha = 1) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i - Math.PI / 6;
      i === 0 ? ctx.moveTo(cx + r * Math.cos(a), cy + r * Math.sin(a))
              : ctx.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a));
    }
    ctx.closePath();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }

  function atom(cx, cy, r, color, label = '') {
    const grad = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r);
    grad.addColorStop(0, lighten(color, 0.5));
    grad.addColorStop(1, color);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.shadowColor = color;
    ctx.shadowBlur = 10;
    ctx.fill();
    ctx.shadowBlur = 0;
    if (label) {
      ctx.fillStyle = '#fff';
      ctx.font = `bold ${Math.max(8, r * 0.7)}px Orbitron, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, cx, cy);
    }
  }

  function lighten(hex, f) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgb(${Math.min(255, r + (255 - r) * f)},${Math.min(255, g + (255 - g) * f)},${Math.min(255, b + (255 - b) * f)})`;
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    const cx = W / 2, cy = H / 2;
    const t = angle;

    // Draw hexagonal unit cell outline
    hexagon(cx, cy, 130, 'rgba(30,45,74,0.8)', 1);
    hexagon(cx, cy, 105, 'rgba(30,45,74,0.4)', 1);

    // Oxygen layer (bottom)
    const oRadius = 5;
    const feRadius = 7;
    const baRadius = 11;

    // 12-fold O²⁻ arrangement
    for (let i = 0; i < 12; i++) {
      const a = (Math.PI * 2 / 12) * i + t * 0.3;
      const r = 95 + Math.sin(i * 1.3) * 8;
      atom(cx + r * Math.cos(a), cy + r * Math.sin(a), oRadius, OColor);
    }

    // 5 Fe³⁺ site types — simplified as two rings
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI * 2 / 6) * i + t * 0.5 + 0.3;
      atom(cx + 65 * Math.cos(a), cy + 65 * Math.sin(a), feRadius, FeColor, '');
    }
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI * 2 / 6) * i + t * 0.5;
      atom(cx + 40 * Math.cos(a), cy + 40 * Math.sin(a), feRadius - 1, FeColor, '');
    }

    // Central Ba²⁺ (12-fold coord site)
    atom(cx, cy, baRadius, BaColor, 'Ba');

    // Rotation indicator
    ctx.font = '10px Share Tech Mono, monospace';
    ctx.fillStyle = 'rgba(90,112,144,0.6)';
    ctx.textAlign = 'center';
    ctx.fillText('ROTATING CRYSTAL VIEW', cx, H - 14);

    angle += 0.008;
    requestAnimationFrame(draw);
  }

  draw();
})();

// ─── SCROLL REVEAL ────────────────────────────

(function initReveal() {
  const targets = document.querySelectorAll('.section, .precursor-card, .prop-card, .char-card');
  targets.forEach(el => el.classList.add('reveal'));

  const observer = new IntersectionObserver(entries => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('visible'), i * 80);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  targets.forEach(el => observer.observe(el));
})();

// ─── ACTIVE NAV / SECTION HIGHLIGHTS ─────────

(function initScrollTracking() {
  const sections = document.querySelectorAll('.section');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // Could highlight nav in a full implementation
      }
    });
  }, { threshold: 0.3 });
  sections.forEach(s => observer.observe(s));
})();

// ─── CHAR CARD HOVER ──────────────────────────

document.querySelectorAll('.char-card').forEach(card => {
  card.addEventListener('mouseenter', function() {
    const svg = this.querySelector('svg polyline, svg path, svg circle');
    if (svg) {
      svg.style.filter = 'drop-shadow(0 0 6px var(--accent))';
    }
  });
  card.addEventListener('mouseleave', function() {
    const svg = this.querySelector('svg polyline, svg path, svg circle');
    if (svg) svg.style.filter = 'none';
  });
});

// ─── PROP CARDS STAGGER ───────────────────────

document.querySelectorAll('.prop-card').forEach((card, i) => {
  card.style.transitionDelay = `${i * 0.07}s`;
});
