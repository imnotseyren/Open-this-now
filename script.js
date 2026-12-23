(() => {
  // All displayed strings are generated locally. No passwords, accounts, or device data are accessed.
  const $ = (id) => document.getElementById(id);
  const codeStage = $('codeStage');
  const loadingStage = $('loadingStage');
  const passwordStage = $('passwordStage');
  const completeStage = $('completeStage');
  const codeWindow = $('codeWindow');
  const progressFill = $('progressFill');
  const progressPercent = $('progressPercent');
  const characterGrid = $('characterGrid');
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789@#$%';
  const randomChar = () => alphabet[Math.floor(Math.random() * alphabet.length)];
  const randomString = (length) => Array.from({ length }, randomChar).join('');
  const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
  const show = (element) => element.classList.add('visible');
  const hide = (element) => { element.classList.remove('visible'); element.style.visibility = 'hidden'; };

  // Browser-generated SFX. Audio starts only after the visitor's first tap/click/key press,
  // because browsers block autoplay audio until a user gesture.
  let audioContext = null;
  let masterGain = null;
  let audioEnabled = false;
  let sirenOscillator = null;
  let sirenGain = null;

  function enableAudio() {
    if (audioEnabled) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    try {
      audioContext = new AudioContextClass();
      masterGain = audioContext.createGain();
      masterGain.gain.value = 0.16;
      masterGain.connect(audioContext.destination);
      // Mark the gesture as the unlock attempt immediately; resume the context
      // before scheduling the confirmation tone.
      audioEnabled = true;
      audioContext.resume().then(() => {
        playTone(660, 0.09, 'sine', 0.045, 880);
      }).catch(() => { audioEnabled = false; });
    } catch (_) { /* Keep the visual simulation working if audio is unavailable. */ }
  }

  window.addEventListener('pointerdown', enableAudio, { once: true, passive: true });
  window.addEventListener('keydown', enableAudio, { once: true });

  function playTone(frequency, duration = 0.12, wave = 'sine', volume = 0.07, endFrequency = null, delay = 0) {
    if (!audioEnabled || !audioContext || !masterGain) return;
    const now = audioContext.currentTime + delay;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = wave;
    oscillator.frequency.setValueAtTime(frequency, now);
    if (endFrequency) oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, endFrequency), now + duration);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(gain);
    gain.connect(masterGain);
    oscillator.start(now);
    oscillator.stop(now + duration + 0.025);
  }

  function playNoiseClick() {
    playTone(1150 + Math.random() * 500, 0.035, 'square', 0.018, 700);
  }

  function playTransition() {
    playTone(240, 0.28, 'sawtooth', 0.035, 720);
  }

  function startWarningSiren() {
    if (!audioContext || sirenOscillator) return;
    if (audioContext.state === 'suspended') {
      audioContext.resume().then(() => startWarningSiren()).catch(() => {});
      return;
    }
    if (!audioEnabled) return;
    const now = audioContext.currentTime;
    sirenOscillator = audioContext.createOscillator();
    sirenGain = audioContext.createGain();
    sirenOscillator.type = 'sine';
    sirenOscillator.frequency.setValueAtTime(520, now);
    for (let t = 0; t < 2.7; t += 0.9) {
      sirenOscillator.frequency.linearRampToValueAtTime(880, now + t + 0.45);
      sirenOscillator.frequency.linearRampToValueAtTime(520, now + t + 0.9);
    }
    sirenGain.gain.setValueAtTime(0.0001, now);
    sirenGain.gain.linearRampToValueAtTime(0.075, now + 0.12);
    sirenGain.gain.setValueAtTime(0.075, now + 2.35);
    sirenGain.gain.linearRampToValueAtTime(0.0001, now + 2.8);
    sirenOscillator.connect(sirenGain);
    sirenGain.connect(masterGain);
    sirenOscillator.start(now);
    sirenOscillator.stop(now + 2.85);
    sirenOscillator.onended = () => { sirenOscillator = null; sirenGain = null; };
  }

  const codeTemplates = [
    '>> boot.sequence.initialize();',
    '>> loading.kernel.modules [ OK ]',
    '>> establishing secure channel ...',
    '>> mapping virtual memory blocks',
    '>> parsing encrypted data packets',
    '>> buffer.allocate(0x' + randomString(6) + ');',
    '>> checksum.verify() ............ PASS',
    '>> routing.node[' + Math.floor(Math.random() * 90 + 10) + '] connected',
    '>> compiling sequence ' + randomString(12),
    '>> decoding simulated data stream',
    '>> process.thread.spawn() [ OK ]',
    '>> synchronizing data fragments',
    '>> cache.refresh() .............. DONE',
    '>> preparing character matrix'
  ];

  async function runCodeStage() {
    show(codeStage);
    playTransition();
    const start = Date.now();
    let count = 0;
    while (Date.now() - start < 5000) {
      const line = document.createElement('div');
      line.className = 'code-line';
      const template = codeTemplates[count % codeTemplates.length];
      line.textContent = template.replace(/[A-Z0-9]{6,}/g, value => randomString(value.length));
      codeWindow.appendChild(line);
      while (codeWindow.children.length > 17) codeWindow.firstElementChild.remove();
      $('codeTimer').textContent = '00:' + String(Math.max(0, Math.ceil((5000 - (Date.now() - start)) / 1000))).padStart(2, '0');
      count++;
      await sleep(125);
    }
    hide(codeStage);
  }

  async function runLoadingStage() {
    show(loadingStage);
    playTone(330, 0.35, 'triangle', 0.045, 490);
    const start = performance.now();
    const duration = 5000;
    await new Promise(resolve => {
      function frame(now) {
        const progress = Math.min(1, (now - start) / duration);
        progressFill.style.width = (progress * 100).toFixed(1) + '%';
        progressPercent.textContent = Math.floor(progress * 100) + '%';
        if (progress >= 0.5 && !loadingStage.classList.contains('breach')) {
          loadingStage.classList.add('breach');
          // Force the visible bar to red directly, independent of stylesheet caching.
          progressFill.style.background = '#ff2525';
          progressFill.style.boxShadow = '0 0 16px rgba(255,37,37,.8)';
          progressPercent.style.color = '#ff5555';
          startWarningSiren();
          playTone(180, 0.32, 'sawtooth', 0.045, 90, 0.05);
        }
        if (progress < 1) requestAnimationFrame(frame); else resolve();
      }
      requestAnimationFrame(frame);
    });
    await sleep(180);
    playTransition();
    loadingStage.classList.add('exit');
    await sleep(580);
    hide(loadingStage);
    loadingStage.classList.remove('exit');
  }

  function buildCharacterGrid() {
    characterGrid.replaceChildren();
    for (let row = 0; row < 16; row++) {
      const item = document.createElement('div');
      item.className = 'character-row';
      for (let i = 0; i < 12; i++) {
        const span = document.createElement('span');
        span.textContent = randomChar();
        item.appendChild(span);
      }
      characterGrid.appendChild(item);
    }
  }

  async function runPasswordStage() {
    buildCharacterGrid();
    show(passwordStage);
    playTone(520, 0.12, 'triangle', 0.045, 780);
    playTone(780, 0.16, 'triangle', 0.04, 1040, 0.13);
    const spans = [...characterGrid.querySelectorAll('span')];
    const start = Date.now();
    while (Date.now() - start < 10000) {
      const changes = Math.floor(spans.length * 0.22);
      if (Math.random() < 0.42) playNoiseClick();
      for (let i = 0; i < changes; i++) {
        const span = spans[Math.floor(Math.random() * spans.length)];
        span.textContent = randomChar();
        span.classList.add('changed');
        setTimeout(() => span.classList.remove('changed'), 150);
      }
      await sleep(95);
    }
    hide(passwordStage);
  }

  async function start() {
    await sleep(1800);
    await runCodeStage();
    await runLoadingStage();
    await runPasswordStage();
    show(completeStage);
    playTone(523.25, 0.28, 'sine', 0.055);
    playTone(659.25, 0.32, 'sine', 0.05, null, 0.16);
    playTone(783.99, 0.5, 'sine', 0.05, null, 0.34);
  }

  start();
})();