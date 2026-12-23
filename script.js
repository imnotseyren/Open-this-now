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
    const start = performance.now();
    const duration = 5000;
    await new Promise(resolve => {
      function frame(now) {
        const progress = Math.min(1, (now - start) / duration);
        progressFill.style.width = (progress * 100).toFixed(1) + '%';
        progressPercent.textContent = Math.floor(progress * 100) + '%';
        if (progress >= 0.5 && !loadingStage.classList.contains('breach')) {
          loadingStage.classList.add('breach');
        }
        if (progress < 1) requestAnimationFrame(frame); else resolve();
      }
      requestAnimationFrame(frame);
    });
    await sleep(180);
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
    const spans = [...characterGrid.querySelectorAll('span')];
    const start = Date.now();
    while (Date.now() - start < 10000) {
      const changes = Math.floor(spans.length * 0.22);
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
  }

  start();
})();