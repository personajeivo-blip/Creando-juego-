(() => {
  'use strict';

  const canvas = document.querySelector('#gameCanvas');
  const ctx = canvas.getContext('2d');
  const statusText = document.querySelector('#statusText');

  // Todas las medidas usan la resolución lógica fija del canvas (960 x 540).
  const CONFIG = Object.freeze({
    width: 960,
    height: 540,
    gravity: 1900,
    maxFallSpeed: 1050,
    moveSpeed: 290,
    acceleration: 2300,
    deceleration: 2700,
    jumpForce: 690,
    maxDelta: 1 / 30
  });

  const input = { left: false, right: false, jump: false };
  const jumpBuffer = { time: 0, duration: 0.12 };
  const player = {
    x: 116, y: 300, width: 30, height: 48,
    velocityX: 0, velocityY: 0,
    grounded: false,
    color: '#70e1ae'
  };

  const platforms = [
    { x: 0, y: 470, width: 960, height: 70 },
    { x: 195, y: 382, width: 170, height: 18 },
    { x: 460, y: 320, width: 165, height: 18 },
    { x: 725, y: 405, width: 155, height: 18 },
    { x: 625, y: 235, width: 130, height: 18 }
  ];
  const obstacles = [
    { x: 390, y: 430, width: 34, height: 40 },
    { x: 850, y: 430, width: 30, height: 40 }
  ];

  function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
  function approach(value, target, amount) {
    if (value < target) return Math.min(value + amount, target);
    if (value > target) return Math.max(value - amount, target);
    return target;
  }
  function overlaps(a, b) {
    return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
  }

  function requestJump() {
    jumpBuffer.time = jumpBuffer.duration;
  }

  function resolveHorizontal(previousX) {
    for (const solid of [...platforms, ...obstacles]) {
      if (!overlaps(player, solid)) continue;
      if (previousX + player.width <= solid.x) player.x = solid.x - player.width;
      else if (previousX >= solid.x + solid.width) player.x = solid.x + solid.width;
      player.velocityX = 0;
    }
    player.x = clamp(player.x, 0, CONFIG.width - player.width);
  }

  function resolveVertical(previousY) {
    player.grounded = false;
    for (const solid of [...platforms, ...obstacles]) {
      if (!overlaps(player, solid)) continue;
      if (previousY + player.height <= solid.y && player.velocityY >= 0) {
        player.y = solid.y - player.height;
        player.velocityY = 0;
        player.grounded = true;
      } else if (previousY >= solid.y + solid.height && player.velocityY < 0) {
        player.y = solid.y + solid.height;
        player.velocityY = 0;
      }
    }
    if (player.y > CONFIG.height + 80) {
      player.x = 116;
      player.y = 200;
      player.velocityX = 0;
      player.velocityY = 0;
    }
  }

  function update(delta) {
    const previousX = player.x;
    const previousY = player.y;
    const axis = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    const targetSpeed = axis * CONFIG.moveSpeed;
    const rate = axis === 0 ? CONFIG.deceleration : CONFIG.acceleration;
    player.velocityX = approach(player.velocityX, targetSpeed, rate * delta);

    jumpBuffer.time = Math.max(0, jumpBuffer.time - delta);
    if (jumpBuffer.time > 0 && player.grounded) {
      player.velocityY = -CONFIG.jumpForce;
      player.grounded = false;
      jumpBuffer.time = 0;
    }

    player.velocityY = Math.min(player.velocityY + CONFIG.gravity * delta, CONFIG.maxFallSpeed);
    player.x += player.velocityX * delta;
    resolveHorizontal(previousX);
    player.y += player.velocityY * delta;
    resolveVertical(previousY);
  }

  function drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, 0, CONFIG.height);
    gradient.addColorStop(0, '#172b4a');
    gradient.addColorStop(1, '#101827');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
    ctx.fillStyle = '#ffffff0d';
    for (let x = 30; x < CONFIG.width; x += 64) ctx.fillRect(x, 0, 1, CONFIG.height);
    ctx.fillStyle = '#a9c9ef12';
    ctx.beginPath();
    ctx.arc(790, 105, 62, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawWorld() {
    for (const platform of platforms) {
      ctx.fillStyle = platform.y > 450 ? '#243a58' : '#385b82';
      ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
      ctx.fillStyle = '#70e1ae';
      ctx.fillRect(platform.x, platform.y, platform.width, 4);
    }
    for (const obstacle of obstacles) {
      ctx.fillStyle = '#c77969';
      ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
      ctx.fillStyle = '#f0ae82';
      ctx.fillRect(obstacle.x + 5, obstacle.y + 6, obstacle.width - 10, 4);
    }
  }

  function drawPlayer() {
    ctx.fillStyle = '#0005';
    ctx.fillRect(player.x + 4, player.y + player.height + 4, player.width - 2, 6);
    ctx.fillStyle = player.color;
    ctx.fillRect(player.x, player.y, player.width, player.height);
    ctx.fillStyle = '#d9fff0';
    ctx.fillRect(player.x + 7, player.y + 8, 16, 11);
    ctx.fillStyle = '#193047';
    ctx.fillRect(player.x + (player.velocityX >= 0 ? 18 : 6), player.y + 11, 4, 4);
  }

  function draw() {
    drawBackground();
    drawWorld();
    drawPlayer();
    ctx.fillStyle = '#d9e7ff';
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillText('Prueba de movimiento', 22, 32);
    ctx.fillStyle = '#8da6cb';
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText('Plataformas y obstáculos físicos', 22, 52);
  }

  function setInput(control, active) {
    input[control] = active;
    if (control === 'jump' && active) requestJump();
    document.querySelector(`[data-control="${control}"]`)?.classList.toggle('is-active', active);
  }

  const keyMap = {
    ArrowLeft: 'left', a: 'left', A: 'left',
    ArrowRight: 'right', d: 'right', D: 'right',
    ArrowUp: 'jump', w: 'jump', W: 'jump', ' ': 'jump'
  };
  window.addEventListener('keydown', (event) => {
    const control = keyMap[event.key];
    if (!control) return;
    event.preventDefault();
    setInput(control, true);
  }, { passive: false });
  window.addEventListener('keyup', (event) => {
    const control = keyMap[event.key];
    if (control) setInput(control, false);
  });

  document.querySelectorAll('[data-control]').forEach((button) => {
    const control = button.dataset.control;
    const release = () => setInput(control, false);
    button.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      button.setPointerCapture?.(event.pointerId);
      setInput(control, true);
    });
    button.addEventListener('pointerup', release);
    button.addEventListener('pointercancel', release);
    button.addEventListener('lostpointercapture', release);
  });

  let lastTime = performance.now();
  function frame(now) {
    const delta = Math.min((now - lastTime) / 1000, CONFIG.maxDelta);
    lastTime = now;
    update(delta);
    draw();
    statusText.textContent = player.grounded ? 'En suelo' : 'En el aire';
    requestAnimationFrame(frame);
  }

  draw();
  requestAnimationFrame(frame);
})();
