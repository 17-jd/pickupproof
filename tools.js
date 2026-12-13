(function () {
  'use strict';

  const mounts = new WeakMap();
  function styles() {
    if (document.getElementById('pp-tool-styles')) return;
    const sheet = document.createElement('style');
    sheet.id = 'pp-tool-styles';
    sheet.textContent = `
      .pp-tool,.pp-tool *,.pp-display,.pp-display * {box-sizing:border-box}
      .pp-tool {width:100%;max-width:640px;min-width:0;margin-inline:auto;color:#162f29;font:inherit;font-size:15px;line-height:1.5;overflow-wrap:anywhere;container-type:inline-size}
      .pp-tool p {margin:0 0 12px;color:inherit;font-size:inherit;line-height:inherit}
      .pp-tool .pp-note {font-size:13px;line-height:1.5;color:#405b52;margin:10px 0 0}
      .pp-tool .pp-actions {display:flex;flex-wrap:wrap;align-items:center;gap:8px}
      .pp-tool .pp-btn,.pp-display .pp-btn {appearance:none;font:inherit;font-size:14px;font-weight:650;line-height:1.3;letter-spacing:normal;text-transform:none;display:inline-flex;align-items:center;justify-content:center;min-height:44px;width:auto;max-width:100%;padding:10px 16px;border-radius:12px;background:#104f42;color:#fff;border:1px solid #104f42;cursor:pointer;touch-action:manipulation}
      .pp-tool .pp-btn.pp-alt,.pp-display .pp-btn {background:#faf9f2;color:#104f42}
      .pp-tool .pp-btn:hover,.pp-display .pp-btn:hover,.pp-tool .pp-btn[aria-pressed=true] {background:#d5fb78;color:#162f29}
      .pp-tool :focus-visible,.pp-display :focus-visible {outline:3px solid #104f42;outline-offset:3px;box-shadow:0 0 0 3px #faf9f2}
      .pp-tool .pp-status {background:#faf9f2;border:1px solid #d1dbd4;border-radius:12px;margin:12px 0;padding:12px;font-size:14px;font-weight:600;font-variant-numeric:tabular-nums}
      .pp-display[open] {position:fixed;inset:0;margin:0;padding:0;border:0;border-radius:0;max-width:none;max-height:none;width:100%;height:100%;overflow:hidden;overscroll-behavior:contain;user-select:none;cursor:pointer;touch-action:manipulation;color:#162f29;forced-color-adjust:none}
      .pp-display::backdrop {background:#000}
      .pp-display .pp-hud {position:absolute;top:max(12px,env(safe-area-inset-top));right:max(12px,env(safe-area-inset-right));display:flex;gap:10px;align-items:center;max-width:calc(100% - 24px);font:600 13px/1.3 system-ui,sans-serif}
      .pp-display .pp-hint {padding:8px 12px;border-radius:12px;background:#faf9f2;border:1px solid #104f42}
      .pp-display.pp-clear:not(:focus-within) .pp-hud,.pp-display.pp-clear:focus .pp-hud {opacity:0}
      .pp-tool .pp-board {background:#f2f4ed;border:1px solid #ccd8ce;border-radius:12px;padding:6px;display:grid;gap:4px;margin:14px 0;user-select:none}
      .pp-tool .pp-board[data-active] {outline:2px solid #104f42;outline-offset:2px}
      .pp-tool .pp-row {display:flex;gap:3px;min-width:0}
      .pp-tool .pp-key {display:flex;justify-content:center;align-items:center;min-width:0;min-height:28px;height:clamp(28px,7cqw,42px);padding:0;background:white;border:1px solid #ced8d1;border-radius:5px;color:#314d42;font:600 11px/1 system-ui,sans-serif;font-size:clamp(9px,2.2cqw,13px)}
      .pp-tool .pp-key[data-hit] {color:#162f29;background:#d5fb78;border-color:#8cb84d}
      .pp-tool .pp-key[data-down] {background:#104f42;color:white;border-color:#104f42}
      .pp-tool .pp-guide {border-top:1px solid #d1dbd4;padding:12px 0 0;margin-top:12px}
      .pp-tool .pp-guide strong {display:block;margin:0 0 5px;color:#104f42}
      .pp-tool code {font:500 13px/1.5 ui-monospace,monospace;background:#edf2e8;padding:2px 4px;border-radius:4px;user-select:all;overflow-wrap:anywhere}
      @container (max-width:390px) {
        .pp-tool .pp-board {gap:3px;padding:3px}
        .pp-tool .pp-row {gap:1px}
        .pp-tool .pp-key {border-radius:3px;font-size:clamp(8px,2.65cqw,10px)}
        .pp-tool .pp-btn {padding-inline:12px}
      }
    `;
    document.head.append(sheet);
  }

  const button = (name, label, alt = false) => `<button type="button" class="pp-btn${alt ? ' pp-alt' : ''}" data-pp="${name}">${label}</button>`;

  function screenTool(root) {
    root.innerHTML = `<p>Clean the screen, then look for dots that stay dark, bright or the wrong color across five solid backgrounds.</p>
      ${button('start', 'Start screen test')}
      <p class="pp-note">Tap the screen or press Space or → to advance. Use ← to go back. Move the pointer or tap the top edge to show Exit, or press Esc. The test covers the browser viewport.</p>`;
    const start = root.querySelector('button');
    const colors = [['White','#fff'],['Black','#000'],['Red','#f00'],['Green','#0f0'],['Blue','#00f']];
    const dialog = document.createElement('dialog');
    dialog.className = 'pp-display';
    dialog.setAttribute('aria-label', 'Screen test. Tap or press Space for next color. Escape to exit.');
    dialog.innerHTML = `<div class="pp-hud"><span class="pp-hint" role="status"></span>${button('exit','Exit')}</div>`;
    const exit = dialog.querySelector('button');
    const hint = dialog.querySelector('.pp-hint');
    let index = 0, timer;
    function reveal() {
      dialog.classList.remove('pp-clear');
      clearTimeout(timer);
      timer = setTimeout(() => dialog.classList.add('pp-clear'), 2000);
    }
    function finish() {
      clearTimeout(timer);
      if (dialog.open) dialog.close();
      dialog.remove();
    }
    function show(i) {
      if (i === colors.length) return finish();
      index = Math.max(0, i);
      dialog.style.background = colors[index][1];
      hint.textContent = `${colors[index][0]} ${index + 1}/${colors.length} · ${index === 4 ? 'Tap to finish' : 'Tap for next'}`;
      dialog.focus({preventScroll:true});
      reveal();
    }
    start.onclick = () => {
      document.body.append(dialog);
      dialog.showModal();
      show(0);
    };
    dialog.oncancel = e => { e.preventDefault(); finish(); };
    dialog.onpointermove = e => { if (e.pointerType === 'mouse') reveal(); };
    dialog.onfocusin = reveal;
    dialog.onclick = e => {
      if (dialog.classList.contains('pp-clear') && e.clientY < 76 && e.detail) return reveal();
      if (exit.contains(e.target)) return finish();
      show(index + 1);
    };
    dialog.onkeydown = e => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'Tab') return reveal();
      if (e.target === exit && (e.key === ' ' || e.key === 'Enter')) return;
      if (!['Escape','ArrowLeft','ArrowRight',' ','Enter'].includes(e.key)) return;
      e.preventDefault();
      if (e.repeat) return;
      if (e.key === 'Escape') finish();
      else show(index + (e.key === 'ArrowLeft' ? -1 : 1));
    };
    return finish;
  }

  function keysTool(root) {
    root.innerHTML = `<p>Start the test, then press each physical key once. Tested keys turn lime. Only the highlighted test area listens. Don’t type passwords.</p>
      <div class="pp-actions">${button('toggle','Start keyboard test')}${button('reset','Reset',true)}</div>
      <div class="pp-board" tabindex="-1" role="group" aria-label="Keyboard test. Press Escape or Tab to stop. Use one key at a time."></div>
      <div class="pp-status" role="status" aria-atomic="true"></div>
      <p class="pp-note">Esc, Tab or leaving the test area stops the test. This is a US layout by key position. F1–F12, Fn and some system keys may be intercepted by the device. A touch keyboard won’t reliably test hardware.</p>`;
    const board = root.querySelector('.pp-board');
    const status = root.querySelector('.pp-status');
    const toggle = root.querySelector('[data-pp=toggle]');
    const caps = new Map();
    const letters = str => [...str].map(c => ['Key' + c,c]);
    const rows = [
      Array.from({length:12}, (_,i) => ['F'+(i+1),'F'+(i+1)]),
      [['Backquote','`'],...[...'1234567890'].map(c => ['Digit'+c,c]),['Minus','-'],['Equal','='],['Backspace','⌫',2]],
      [...letters('QWERTYUIOP'),['BracketLeft','['],['BracketRight',']'],['Backslash','\\',1.4]],
      [['CapsLock','⇪',1.6],...letters('ASDFGHJKL'),['Semicolon',';'],['Quote',"'"],['Enter','↵',2]],
      [['ShiftLeft','⇧',2],...letters('ZXCVBNM'),['Comma',','],['Period','.'],['Slash','/'],['ShiftRight','⇧',2]],
      [['ControlLeft','Ctrl',1.6],['AltLeft','Alt',1.5],['MetaLeft','⌘',1.4],['Space','Space',4],['MetaRight','⌘',1.4],['AltRight','Alt',1.5],['ControlRight','Ctrl',1.6]],
      [['ArrowLeft','←'],['ArrowUp','↑'],['ArrowDown','↓'],['ArrowRight','→']]
    ];
    for (const row of rows) {
      const line = document.createElement('div');
      line.className = 'pp-row';
      for (const [code,label,weight=1] of row) {
        const cap = document.createElement('span');
        cap.className = 'pp-key';
        cap.style.flex = `${weight} 1 0`;
        cap.textContent = label;
        cap.title = code.replace('Meta','Command / Windows ');
        cap.setAttribute('aria-label', cap.title);
        line.append(cap);
        caps.set(code,cap);
      }
      board.append(line);
    }
    let active = false, count = 0;
    function update() {
      board.toggleAttribute('data-active',active);
      toggle.textContent = active ? 'Stop test' : count ? 'Resume test' : 'Start keyboard test';
      status.textContent = `${active ? 'Listening · Esc to stop' : 'Not listening'} · ${count} ${count === 1 ? 'key' : 'keys'} tested`;
    }
    function stop() {
      if (!active) return;
      active = false;
      board.onkeydown = board.onkeyup = null;
      window.removeEventListener('blur',stop);
      for (const cap of caps.values()) cap.removeAttribute('data-down');
      update();
    }
    function press(e) {
      if (e.key === 'Escape' || e.key === 'Tab') {
        e.preventDefault();
        stop();
        toggle.focus();
        return;
      }
      const cap = caps.get(e.code);
      if (!active || !cap) return;
      e.preventDefault();
      if (e.repeat) return;
      cap.setAttribute('data-down','');
      if (!cap.hasAttribute('data-hit')) {
        cap.setAttribute('data-hit','');
        count++;
        update();
      }
    }
    board.onblur = stop;
    // Keep a click on Stop from blurring the board and re-starting the test.
    toggle.onmousedown = e => { if (active) e.preventDefault(); };
    toggle.onclick = () => {
      if (active) { stop(); toggle.focus(); return; }
      board.focus();
      if (document.activeElement !== board) return;
      active = true;
      board.onkeydown = press;
      board.onkeyup = e => caps.get(e.code)?.removeAttribute('data-down');
      window.addEventListener('blur',stop);
      update();
    };
    root.querySelector('[data-pp=reset]').onclick = () => {
      stop();
      count = 0;
      for (const cap of caps.values()) cap.removeAttribute('data-hit');
      update();
    };
    update();
    return stop;
  }

  function audioTool(root) {
    root.innerHTML = `<p>Disconnect headphones and Bluetooth speakers. Select the laptop speakers and start at low volume. Play each side separately and listen for buzzing, crackling or a missing channel.</p>
      <div class="pp-actions">${button('left','Play left')}${button('right','Play right')}${button('stop','Stop',true)}</div>
      <div class="pp-status" role="status">Ready for a one-second tone.</div>
      <p class="pp-note">If both tones sound centered, check that mono audio is off and the output balance is centered. Some devices mix channels.</p>`;
    const status = root.querySelector('.pp-status');
    let context, generation = 0;
    function stop(message = 'Playback stopped.') {
      generation++;
      if (context) context.close().catch(() => {});
      context = null;
      status.textContent = message;
    }
    async function play(side) {
      stop('Preparing tone…');
      const ticket = generation;
      try {
        const Audio = window.AudioContext || window.webkitAudioContext;
        const ctx = context = new Audio();
        if (ctx.state !== 'running') await ctx.resume();
        if (ticket !== generation) return;
        const tone = ctx.createOscillator();
        const volume = ctx.createGain();
        const pan = ctx.createStereoPanner();
        pan.pan.value = side === 'Left' ? -1 : 1;
        tone.frequency.value = 440;
        tone.connect(volume).connect(pan).connect(ctx.destination);
        const now = ctx.currentTime;
        volume.gain.setValueAtTime(0, now);
        volume.gain.linearRampToValueAtTime(0.065, now + 0.08);
        volume.gain.setValueAtTime(0.065, now + 0.85);
        volume.gain.linearRampToValueAtTime(0, now + 1);
        tone.onended = () => { if (ticket === generation) stop(`${side} tone finished.`); };
        tone.start(now);
        tone.stop(now + 1);
        status.textContent = `Playing ${side.toLowerCase()} channel…`;
      } catch {
        if (ticket === generation) stop('Stereo playback unavailable. Check browser audio permissions or try another browser.');
      }
    }
    root.querySelector('[data-pp=left]').onclick = () => play('Left');
    root.querySelector('[data-pp=right]').onclick = () => play('Right');
    root.querySelector('[data-pp=stop]').onclick = () => stop();
    return () => stop();
  }

  function batteryTool(root) {
    root.innerHTML = `<p>Unplug the charger briefly, then reconnect it. Check that the laptop stays on and recognizes the charger. Current charge is not battery health.</p>
      <div class="pp-status" role="status">Checking whether the browser reports charge…</div>
      <div class="pp-guide"><strong>Mac · Battery health</strong><p>Open Apple menu → System Settings → Battery. Click the info button beside Battery Health. Check the condition and maximum capacity if shown. “Service Recommended” warrants a closer look.</p>
      <p>For cycle count, hold Option and open Apple menu → System Information → Power. Cycle limits vary by model.</p></div>
      <div class="pp-guide"><strong>Windows · Battery report</strong><p>Open Command Prompt and run <code>powercfg /batteryreport</code>. Open the HTML file at the path it prints.</p>
      <p>Under Installed batteries, divide Full Charge Capacity by Design Capacity and multiply by 100. For example, 40,000 ÷ 50,000 mWh gives 80% estimated capacity. If either value is missing or zero, skip the calculation.</p></div>`;
    const status = root.querySelector('.pp-status');
    let disposed = false, battery;
    function update() {
      status.textContent = `Browser reports ${Math.round(battery.level * 100)}% charge · ${battery.charging ? 'Charging or fully charged' : 'Not charging'}. Confirm in system settings.`;
    }
    function unavailable() {
      if (!disposed) status.textContent = 'No browser charge reading. Use the system checks below.';
    }
    async function read() {
      try {
        if (!navigator.getBattery) return unavailable();
        const result = await navigator.getBattery();
        if (disposed) return;
        if (!Number.isFinite(result.level)) return unavailable();
        battery = result;
        battery.addEventListener('levelchange',update);
        battery.addEventListener('chargingchange',update);
        update();
      } catch { unavailable(); }
    }
    read();
    return () => {
      disposed = true;
      battery?.removeEventListener('levelchange',update);
      battery?.removeEventListener('chargingchange',update);
    };
  }

  const tools = new Map([['screen',screenTool],['keys',keysTool],['audio',audioTool],['battery',batteryTool]]);
  window.mountTool = function mountTool(id, container) {
    mounts.get(container)?.();
    if (!tools.has(id)) return () => {};
    styles();
    const root = document.createElement('div');
    root.className = 'pp-tool';
    container.append(root);
    const dispose = tools.get(id)(root);
    function cleanup() {
      if (mounts.get(container) !== cleanup) return;
      mounts.delete(container);
      dispose();
      root.remove();
    }
    mounts.set(container,cleanup);
    return cleanup;
  };
})();
