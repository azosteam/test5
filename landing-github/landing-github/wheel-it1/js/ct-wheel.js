(function () {
  var LS_KEY = 'itcardio_wheel_claimed';
  var COUNT = 16;
  var JACKPOT_INDEX = 6;
  var STEP_DEG = 360 / COUNT;
  var COLORS = ['#f4efe4', '#e10600', '#ffd000'];

  function shuffle(arr) {
    var i, j, t;
    for (i = arr.length - 1; i > 0; i--) {
      j = Math.floor(Math.random() * (i + 1));
      t = arr[i];
      arr[i] = arr[j];
      arr[j] = t;
    }
    return arr;
  }

  function buildSegments() {
    var pool = [
      '200 €', '200 €', '150 €', '100 €', '100 €', '50 €', '50 €',
      '100 FS', '100 FS', '75 FS', '50 FS', '50 FS', '50 FS', '25 FS', '25 FS'
    ];
    shuffle(pool);
    var segs = [];
    var fi = 0;
    var ci = 0;
    var i;
    for (i = 0; i < COUNT; i++) {
      if (i === JACKPOT_INDEX) {
        segs.push({ kind: 'jackpot', label: '€1,500 + 250 Free Spins' });
      } else {
        segs.push({
          kind: 'fs',
          label: pool[fi],
          color: COLORS[ci % COLORS.length]
        });
        fi += 1;
        ci += 1;
      }
    }
    return segs;
  }

  var SEGMENTS = buildSegments();

  function readCookieFlag() {
    try {
      return /(?:^|; )itcardio_wheel_claimed=1(?:;|$)/.test(document.cookie);
    } catch (e) {}
    return false;
  }

  function readFlag() {
    try {
      if (localStorage.getItem(LS_KEY) === '1') return true;
    } catch (e) {}
    return readCookieFlag();
  }

  function writeFlag() {
    try { localStorage.setItem(LS_KEY, '1'); } catch (e) {}
    try {
      document.cookie = 'itcardio_wheel_claimed=1; path=/; max-age=' + (365 * 24 * 60 * 60) + '; SameSite=Lax';
    } catch (e2) {}
  }

  function jackpotRotation() {
    var extra = 7;
    var epsilon = 1.2;
    var stopAngle = (JACKPOT_INDEX + 1) * STEP_DEG - epsilon;
    return extra * 360 + (360 - stopAngle);
  }

  function armBackReload() {
    if (!(window.history && window.history.pushState)) return;
    var url = window.location.pathname + window.location.search + window.location.hash;
    try {
      window.history.pushState({ itcardioWheel: 1 }, '', url);
    } catch (e0) {}
    window.addEventListener('popstate', function () {
      try {
        window.history.pushState({ itcardioWheel: 1 }, '', url);
      } catch (e1) {}
      window.location.reload();
    });
    window.addEventListener('pageshow', function (ev) {
      if (ev.persisted) {
        window.location.reload();
      }
    });
  }

  function shade(hex, amt) {
    var n = parseInt(hex.slice(1), 16);
    var r = Math.max(0, Math.min(255, (n >> 16) + amt));
    var g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
    var b = Math.max(0, Math.min(255, (n & 255) + amt));
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }

  function drawWheel(canvas) {
    var size = canvas.width;
    var ctx = canvas.getContext('2d');
    var cx = size / 2;
    var cy = size / 2;
    var r = size / 2 - 6;
    var step = (Math.PI * 2) / SEGMENTS.length;
    var start = -Math.PI / 2;

    ctx.clearRect(0, 0, size, size);
    SEGMENTS.forEach(function (seg, i) {
      var a0 = start + i * step;
      var a1 = a0 + step;
      var mid = a0 + step / 2;

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, a0, a1);
      ctx.closePath();

      if (seg.kind === 'jackpot') {
        var g = ctx.createConicGradient(a0, cx, cy);
        var slice = 1 / SEGMENTS.length;
        g.addColorStop(0, '#ff2a2a');
        g.addColorStop(slice * 0.18, '#ff8a00');
        g.addColorStop(slice * 0.36, '#ffe100');
        g.addColorStop(slice * 0.54, '#22d36a');
        g.addColorStop(slice * 0.72, '#2f8cff');
        g.addColorStop(slice * 0.9, '#c44dff');
        g.addColorStop(Math.min(1, slice), '#ff2a2a');
        ctx.fillStyle = g;
      } else {
        var rg = ctx.createRadialGradient(cx, cy, r * 0.08, cx, cy, r);
        rg.addColorStop(0, shade(seg.color, 24));
        rg.addColorStop(0.62, seg.color);
        rg.addColorStop(1, shade(seg.color, -18));
        ctx.fillStyle = rg;
      }
      ctx.fill();

      ctx.strokeStyle = '#e8c547';
      ctx.lineWidth = 5;
      ctx.stroke();
    });

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r - 1, 0, Math.PI * 2);
    ctx.clip();
    var gloss = ctx.createLinearGradient(cx - r, cy - r, cx + r * 0.2, cy + r);
    gloss.addColorStop(0, 'rgba(255,255,255,0.72)');
    gloss.addColorStop(0.16, 'rgba(255,255,255,0.28)');
    gloss.addColorStop(0.34, 'rgba(255,255,255,0.04)');
    gloss.addColorStop(0.55, 'rgba(255,255,255,0)');
    gloss.addColorStop(0.78, 'rgba(0,0,0,0.12)');
    gloss.addColorStop(1, 'rgba(0,0,0,0.38)');
    ctx.fillStyle = gloss;
    ctx.fillRect(0, 0, size, size);
    var spec = ctx.createRadialGradient(cx - r * 0.34, cy - r * 0.4, 4, cx - r * 0.34, cy - r * 0.4, r * 0.58);
    spec.addColorStop(0, 'rgba(255,255,255,0.85)');
    spec.addColorStop(0.22, 'rgba(255,255,255,0.28)');
    spec.addColorStop(0.55, 'rgba(255,255,255,0.06)');
    spec.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = spec;
    ctx.fillRect(0, 0, size, size);
    var spec2 = ctx.createRadialGradient(cx + r * 0.28, cy + r * 0.22, 2, cx + r * 0.28, cy + r * 0.22, r * 0.32);
    spec2.addColorStop(0, 'rgba(255,255,255,0.35)');
    spec2.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = spec2;
    ctx.fillRect(0, 0, size, size);
    ctx.restore();

    ctx.beginPath();
    ctx.arc(cx, cy, r - 2, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 6;
    ctx.stroke();

    SEGMENTS.forEach(function (seg, i) {
      var a0 = start + i * step;
      var mid = a0 + step / 2;
      var jackpot = seg.kind === 'jackpot';
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(mid);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = jackpot ? '900 28px Arial' : '800 44px Arial';
      ctx.lineJoin = 'round';
      ctx.miterLimit = 2;
      ctx.lineWidth = jackpot ? 10 : 9;
      ctx.strokeStyle = '#fff';
      ctx.fillStyle = jackpot ? '#111' : '#5c1810';
      if (jackpot) {
        ctx.shadowColor = 'rgba(0,0,0,0.45)';
        ctx.shadowBlur = 8;
        var prizeLines = seg.label.split(' + ');
        var prizeTop = prizeLines[0] || seg.label;
        var prizeBottom = prizeLines.length > 1 ? '+ ' + prizeLines.slice(1).join(' + ') : '';
        ctx.strokeText(prizeTop, r * 0.58, prizeBottom ? -16 : 0);
        if (prizeBottom) ctx.strokeText(prizeBottom, r * 0.58, 16);
        ctx.shadowBlur = 0;
        ctx.fillText(prizeTop, r * 0.58, prizeBottom ? -16 : 0);
        if (prizeBottom) ctx.fillText(prizeBottom, r * 0.58, 16);
      } else {
        ctx.strokeText(seg.label, r * 0.58, 0);
        ctx.shadowBlur = 0;
        ctx.fillText(seg.label, r * 0.58, 0);
      }
      ctx.restore();
    });

    SEGMENTS.forEach(function (seg, i) {
      var a0 = start + i * step;
      var px = cx + Math.cos(a0) * (r - 22);
      var py = cy + Math.sin(a0) * (r - 22);
      var pin = ctx.createRadialGradient(px - 3, py - 4, 1, px, py, 10);
      pin.addColorStop(0, '#fff6c8');
      pin.addColorStop(0.4, '#e8c547');
      pin.addColorStop(1, '#8a6a14');
      ctx.beginPath();
      ctx.arc(px, py, 9, 0, Math.PI * 2);
      ctx.fillStyle = pin;
      ctx.fill();
    });

    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.18, 0, Math.PI * 2);
    ctx.fillStyle = '#071a4a';
    ctx.fill();
  }

  function placeLights(holder) {
    var n = 18;
    var i;
    holder.innerHTML = '';
    for (i = 0; i < n; i++) {
      var arm = document.createElement('span');
      var bulb = document.createElement('span');
      arm.className = 'ct-bulb-arm';
      arm.style.setProperty('--a', (i * (360 / n) + 180) + 'deg');
      arm.style.setProperty('--i', String(i));
      arm.appendChild(bulb);
      holder.appendChild(arm);
    }
  }

  function ParticleEngine(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.parts = [];
    this.running = false;
    this.raf = 0;
    var self = this;
    this.resize = function () {
      self.canvas.width = window.innerWidth;
      self.canvas.height = window.innerHeight;
    };
    this.resize();
    window.addEventListener('resize', this.resize);
  }

  ParticleEngine.prototype.spawnConfetti = function (count) {
    var w = this.canvas.width;
    for (var i = 0; i < count; i++) {
      this.parts.push({
        type: 'confetti',
        x: Math.random() * w,
        y: -30 - Math.random() * 120,
        vx: Math.random() * 2.4 - 1.2,
        vy: 3 + Math.random() * 4,
        w: 7 + Math.random() * 8,
        h: 9 + Math.random() * 10,
        rot: Math.random() * 360,
        vr: Math.random() * 10 - 5,
        color: ['#8b1520', '#d4a017', '#ffffff', '#e05a68', '#2f8cff', '#22d36a'][i % 6]
      });
    }
  };

  ParticleEngine.prototype.burst = function (x, y, strong) {
      var n = strong ? 55 : 28;
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2;
      var sp = (strong ? 5 : 2.5) + Math.random() * (strong ? 8 : 4);
      this.parts.push({
        type: 'spark',
        x: x,
        y: y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life: 50 + Math.random() * 40,
        size: strong ? 3.2 : 2.4,
        color: ['#ffd76a', '#ff4d4d', '#fff', '#8b1520', '#5ad1ff', '#7dff9a', '#ff8a00'][i % 7]
      });
    }
  };

  ParticleEngine.prototype.tick = function () {
    var ctx = this.ctx;
    var canvas = this.canvas;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (var i = this.parts.length - 1; i >= 0; i--) {
      var p = this.parts[i];
      if (p.type === 'confetti') {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot * Math.PI / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
        if (p.y > canvas.height + 20) this.parts.splice(i, 1);
      } else {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.07;
        p.life -= 1;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size || 2.4, 0, Math.PI * 2);
        ctx.fill();
        if (p.life <= 0) this.parts.splice(i, 1);
      }
    }
    var self = this;
    this.raf = requestAnimationFrame(function () { self.tick(); });
  };

  ParticleEngine.prototype.start = function () {
    if (this.running) return;
    this.running = true;
    this.tick();
  };

  ParticleEngine.prototype.stop = function () {
    this.running = false;
    cancelAnimationFrame(this.raf);
    this.parts = [];
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  };

  function celebrate(engine) {
    var w = window.innerWidth;
    var h = window.innerHeight;
    var i;
    for (i = 0; i < 4; i++) {
      engine.burst(60 + Math.random() * (w - 120), 40 + Math.random() * (h * 0.42), true);
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    var root = document.getElementById('ctWheelRoot');
    if (!root) return;
    var shouldShow = root.getAttribute('data-show') === '1';
    if (!shouldShow) return;

    var overlay = document.getElementById('ctWheelOverlay');
    var canvas = document.getElementById('ctWheelCanvas');
    var spinBtn = document.getElementById('ctSpinBtn');
    var hubBtn = document.getElementById('ctHubBtn');
    var winOverlay = document.getElementById('ctWinOverlay');
    var fx = document.getElementById('ctFx');
    var lights = document.getElementById('ctWheelLights');
    if (!overlay || !canvas || !spinBtn || !winOverlay || !fx) return;

    document.documentElement.classList.add('ct-wheel-open');
    canvas.width = 1000;
    canvas.height = 1000;
    drawWheel(canvas);
    if (lights) placeLights(lights);

    var alreadyClaimed = readFlag();
    var engine = new ParticleEngine(fx);
    var spinning = false;
    var slowFire;
    overlay.classList.add('is-on');

    engine.start();

    function showWin() {
      writeFlag();
      spinning = true;
      spinBtn.disabled = true;
      if (hubBtn) hubBtn.disabled = true;
      winOverlay.classList.add('is-on');
      if (lights) lights.classList.add('is-win');
      celebrate(engine);
      if (slowFire) clearInterval(slowFire);
      slowFire = setInterval(function () {
        var w = window.innerWidth;
        var h = window.innerHeight;
        engine.burst(70 + Math.random() * (w - 140), 40 + Math.random() * (h * 0.4), true);
      }, 1400);
    }

    function doSpin(ev) {
      if (ev) ev.preventDefault();
      if (spinning || readFlag()) return;
      spinning = true;
      writeFlag();
      spinBtn.disabled = true;
      if (hubBtn) hubBtn.disabled = true;
      canvas.style.transition = 'transform 4.8s cubic-bezier(0.12, 0.65, 0.08, 1)';
      canvas.style.transform = 'rotate(' + jackpotRotation() + 'deg)';
      window.setTimeout(showWin, 4900);
    }

    spinBtn.addEventListener('click', doSpin);
    if (hubBtn) hubBtn.addEventListener('click', doSpin);

    armBackReload();

    if (alreadyClaimed) {
      canvas.style.transition = 'none';
      canvas.style.transform = 'rotate(' + jackpotRotation() + 'deg)';
      showWin();
    } else {
      engine.spawnConfetti(220);
    }
  });
})();
