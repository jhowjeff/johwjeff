(async function () {
  'use strict';
  if (window._JAPA_SISTEMA) return;
  window._JAPA_SISTEMA = true;

  const style = document.createElement('style');
  style.textContent = `
    .grid-control{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;width:100%;height:90px}
    .japa-bt{background:#222!important;color:#00E5FF!important;border:1px solid #333!important;font-weight:bold!important;border-radius:6px!important;font-size:11px;cursor:pointer}
    .japa-bt:active{background:#00E5FF!important;color:#000!important}
    .sub-block{display:flex;flex-direction:column;align-items:center;gap:2px;width:50%;background:#1a1a1a;padding:4px;border-radius:6px}
    .label-tag{color:#666;font-size:7px;font-weight:bold}
    .japa-bt.micro{height:20px;width:100%}
  `;
  document.head.appendChild(style);

  const cv = document.createElement('canvas');
  cv.width = 720; cv.height = 1280;
  const cx = cv.getContext('2d', { alpha: false, desynchronized: true });

  const v = document.createElement('video');
  v.muted = true; v.loop = true; v.playsInline = true;
  v.setAttribute('webkit-playsinline', 'true');

  let media = null, isV = false, loopOn = false;
  const st = { z: 1.1, x: 0, y: 0, t: 0, live: true, pulseSpeed: 0.02, aiEnhance: true };

  function btn(label, cmd, extra = '') {
    const b = document.createElement('button');
    b.className = 'japa-bt ' + extra;
    b.textContent = label;
    b.addEventListener('click', () => act(cmd));
    return b;
  }

  function act(cmd) {
    if (cmd === 'z+') st.z += 0.05;
    if (cmd === 'z-') st.z -= 0.05;
    if (cmd === 'up') st.y -= 15;
    if (cmd === 'down') st.y += 15;
    if (cmd === 'left') st.x += 15;
    if (cmd === 'right') st.x -= 15;
    if (cmd === 'p+') st.pulseSpeed = Math.min(st.pulseSpeed + 0.005, 0.1);
    if (cmd === 'p-') st.pulseSpeed = Math.max(st.pulseSpeed - 0.005, 0.0);
    if (cmd === 'live') {
      st.live = !st.live;
      lvEl.style.background = st.live ? '#0c5' : '#d22';
    }
    if (cmd === 'ai') {
      st.aiEnhance = !st.aiEnhance;
      aiEl.style.background = st.aiEnhance ? '#00E5FF' : '#111';
      aiEl.style.color = st.aiEnhance ? '#000' : '#00E5FF';
    }
  }

  let lvEl, aiEl;

  function injetarPainel() {
    if (document.getElementById('stealth-floating-btn')) return;

    const floatBtn = document.createElement('div');
    floatBtn.id = 'stealth-floating-btn';
    floatBtn.textContent = 'JAPA';
    floatBtn.style.cssText = 'position:fixed!important;top:20px!important;right:20px!important;z-index:2147483647;background:#00E5FF;color:#000;padding:12px 16px;border-radius:24px;font-family:sans-serif;font-size:11px;font-weight:bold;box-shadow:0 4px 12px rgba(0,229,255,0.4);cursor:move;user-select:none;touch-action:none;will-change:transform;';

    const ui = document.createElement('div');
    ui.id = 'stealth-ui';
    ui.style.cssText = 'position:fixed!important;top:75px!important;right:20px!important;width:140px!important;z-index:2147483647;background:rgba(15,15,15,0.96);padding:10px;border-radius:16px;border:1px solid #00E5FF;font-family:sans-serif;box-shadow:0 8px 32px rgba(0,0,0,0.5);display:none;user-select:none;touch-action:none;box-sizing:border-box;cursor:move;will-change:transform;';

    const label = document.createElement('label');
    label.style.cssText = 'display:flex;width:100%;height:32px;background:#00E5FF;color:#000;border-radius:6px;font-size:9px;font-weight:bold;cursor:pointer;align-items:center;justify-content:center;text-align:center;box-sizing:border-box;';
    label.textContent = 'INJECT MEDIA';
    const input = document.createElement('input');
    input.type = 'file'; input.accept = 'image/*,video/*'; input.style.display = 'none';
    input.addEventListener('change', (e) => {
      const file = e.target.files[0]; if (!file) return;
      const url = URL.createObjectURL(file);
      if (file.type.startsWith('video/')) {
        isV = true; v.src = url;
        v.play().catch(() => {
          const t = () => { v.play(); document.removeEventListener('touchstart', t); };
          document.addEventListener('touchstart', t);
        });
        media = v;
      } else {
        isV = false;
        const i = new Image();
        i.onload = () => { media = i; };
        i.src = url;
      }
    });
    label.appendChild(input);

    const grid = document.createElement('div');
    grid.className = 'grid-control';
    grid.append(document.createElement('div'));
    grid.appendChild(btn('▲', 'up'));
    grid.appendChild(document.createElement('div'));
    grid.appendChild(btn('◀', 'left'));

    lvEl = document.createElement('button');
    lvEl.textContent = 'LIVE';
    lvEl.style.cssText = 'background:#0c5;color:#fff;border:none;border-radius:6px;font-weight:bold;font-size:9px;cursor:pointer;';
    lvEl.addEventListener('click', () => act('live'));
    grid.appendChild(lvEl);

    grid.appendChild(btn('▶', 'right'));
    grid.appendChild(document.createElement('div'));
    grid.appendChild(btn('▼', 'down'));
    grid.appendChild(document.createElement('div'));

    aiEl = document.createElement('button');
    aiEl.textContent = 'NATURAL';
    aiEl.style.cssText = 'width:100%;height:28px;background:#00E5FF;color:#000;border:none;border-radius:6px;font-weight:bold;font-size:9px;cursor:pointer;box-shadow:0 0 10px #00E5FF;';
    aiEl.addEventListener('click', () => act('ai'));

    const row = document.createElement('div');
    row.style.cssText = 'display:flex;width:100%;gap:6px;';
    const mkSub = (tag, plus, minus) => {
      const b = document.createElement('div');
      b.className = 'sub-block';
      const s = document.createElement('span');
      s.className = 'label-tag'; s.textContent = tag;
      const d = document.createElement('div');
      d.style.cssText = 'display:flex;gap:2px;width:100%;';
      d.appendChild(btn('+', plus, 'micro'));
      d.appendChild(btn('-', minus, 'micro'));
      b.append(s, d);
      return b;
    };
    row.append(mkSub('ZOOM', 'z+', 'z-'), mkSub('TREMOR', 'p+', 'p-'));

    const col = document.createElement('div');
    col.style.cssText = 'display:flex;flex-direction:column;gap:10px;align-items:center;width:100%;pointer-events:auto;';
    col.append(label, grid, aiEl, row);
    ui.appendChild(col);

    document.body.append(floatBtn, ui);

    let cancelBtnClick = false;
    floatBtn.addEventListener('click', () => {
      if (!cancelBtnClick) ui.style.display = ui.style.display === 'none' ? 'block' : 'none';
    });

    const drag = (el, isBtn) => {
      let active = false, ix, iy;
      const start = (e) => {
        if (isBtn && e.target !== el) return;
        if (!isBtn && ['BUTTON', 'INPUT', 'LABEL'].includes(e.target.tagName)) return;
        const p = e.type === 'touchstart' ? e.touches[0] : e;
        ix = p.clientX - el.offsetLeft; iy = p.clientY - el.offsetTop;
        active = true; if (isBtn) cancelBtnClick = false;
      };
      const move = (e) => {
        if (!active) return; e.preventDefault();
        if (isBtn) cancelBtnClick = true;
        const p = e.type === 'touchmove' ? e.touches[0] : e;
        el.style.left = (p.clientX - ix) + 'px';
        el.style.top = (p.clientY - iy) + 'px';
        el.style.right = 'auto';
      };
      const end = () => { if (active) { active = false; if (isBtn) setTimeout(() => { cancelBtnClick = false; }, 40); } };
      el.addEventListener('mousedown', start);
      document.addEventListener('mousemove', move, { passive: false });
      document.addEventListener('mouseup', end);
      el.addEventListener('touchstart', start, { passive: false });
      document.addEventListener('touchmove', move, { passive: false });
      document.addEventListener('touchend', end);
    };
    drag(floatBtn, true);
    drag(ui, false);
  }

  function loop() {
    if (!loopOn) return;
    cx.fillStyle = '#0c0a0f';
    cx.fillRect(0, 0, cv.width, cv.height);
    if (media) {
      if (st.live) st.t += st.pulseSpeed;
      const mw = isV ? v.videoWidth : media.width;
      const mh = isV ? v.videoHeight : media.height;
      if (mw > 0) {
        const s = Math.max(cv.width / mw, cv.height / mh) * st.z;
        const tx = st.live ? (Math.sin(st.t * 1.7) * 2.5) + (Math.cos(st.t * 3.1) * 1.2) : 0;
        const ty = st.live ? (Math.cos(st.t * 1.2) * 3.0) + (Math.sin(st.t * 2.5) * 1.5) : 0;
        cx.save();
        cx.translate(cv.width, 0);
        cx.scale(-1, 1);
        cx.filter = st.aiEnhance ? 'contrast(1.08) saturate(1.04) brightness(1.01)' : 'none';
        cx.drawImage(media, (cv.width - mw * s) / 2 + st.x + tx, (cv.height - mh * s) / 2 + st.y + ty, mw * s, mh * s);
        cx.restore();
        if (st.live && st.aiEnhance) {
          cx.fillStyle = `rgba(255,255,255,${Math.random() * 0.015})`;
          cx.fillRect(0, 0, cv.width, cv.height);
        }
      }
    }
    requestAnimationFrame(loop);
  }

  const hook = () => {
    if (!navigator.mediaDevices || navigator.mediaDevices._h) return;
    navigator.mediaDevices._h = true;
    const gUM = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    navigator.mediaDevices.getUserMedia = async (c) => {
      if (c && c.video) {
        injetarPainel();
        if (!loopOn) { loopOn = true; loop(); }
        const track = cv.captureStream(30).getVideoTracks()[0];
        const gs = track.getSettings.bind(track);
        track.getSettings = () => Object.assign({}, gs(), { width: cv.width, height: cv.height, frameRate: 30, facingMode: 'user' });
        Object.defineProperty(track, 'label', { get: () => 'Camera Frontal Nativa' });
        return new MediaStream([track]);
      }
      return gUM(c);
    };
  };

  injetarPainel();
  hook();
  setInterval(hook, 1000);
})();
