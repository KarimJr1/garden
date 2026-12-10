// game.js - A Garden for Maryam
// Living garden with a complete day/night cycle, stars, fireflies and warm lanterns.

(function () {
  const cfg = Garden.config;

  const WORLD = {
    width: 1800,
    height: 1300
  };

  const STORAGE_KEY = 'gardenForMaryamProgress';
  const RESPAWN_DELAY = 30000;
  const DAY_DURATION = 480;

  const state = {
    scale: 1,
    viewW: 0,
    viewH: 0,
    player: { x: 0, y: 0 },
    camera: { x: 0, y: 0 },
    flowersCollected: 0
  };

  let canvas, ctx, fpsLabel;
  let flowerCountLabel;
  let messageOverlay;
  let messageText;
  let messageFlower;

  let lastTime = null;
  let fpsFrames = 0;
  let fpsSeconds = 0;
  let messageTimer = null;
  let worldTime = 0;

  let flowers = [];
  let trees = [];
  let butterflies = [];
  let birds = [];
  let cats = [];
  let dogs = [];
  let clouds = [];
  let stars = [];
  let fireflies = [];
  let pendingRespawns = [];
  let nextFlowerId = 0;
  let discoveredSecrets = [];
  let discoveryEffectsSeen = [];
  let discoveryEffects = [];

  // Quiet discovery spots hidden around the garden.
  const secretPlaces = [
    {
      id: 'lakeside',
      x: 1535,
      y: 735,
      message: 'هنا الهدوء بيحكي عنك… وكل حاجة حلوة بتفكرني بيكي.'
    },
    {
      id: 'flower-nook',
      x: 300,
      y: 1015,
      message: 'وسط كل الورد ده، لسه انتي أجمل وردة في عيني.'
    },
    {
      id: 'quiet-corner',
      x: 930,
      y: 1080,
      message: 'لو تهتي في الدنيا، افتكري إن فيه قلب دايمًا بيتمنالك الخير.'
    }
  ];

  const milestones = {
    5: 'كل وردة هنا بتفكرني بيكي.',
    10: 'يا بخت الورد إنه شبهك.',
    15: 'ضحكتك لوحدها حكاية.',
    20: 'هو في جمال كده عادي؟',
    25: 'انتي أجمل صدفة حصلتلي.',
    50: 'لو الجمال ورد، انتي الجنينة كلها.',
    75: 'مهما جمعت ورد من الدنيا، عمري ما هلاقي وردة أحلى منك يا مريم.',
    100: 'يخربيت عيونك يا مريم شو حلوين'
  };

  const normalMessages = [
    'خدي الوردة دي، دي شبه جمالك.',
    'كل ما بشوف وردة بفتكرك.',
    'الجنينة حلوة، بس انتي أحلى.',
    'يا رب أفضل أشوف ضحكتك دايمًا.',
    'الوردة دي كانت مستنياكي.',
    'وجودك بيخلّي الدنيا أجمل.',
    'كل ورد الدنيا قليل عليكي.',
    'انتي أحلى حاجة في الحكاية دي.',
    'قلبي اختارلك أجمل وردة.',
    'يا أجمل من كل ألوان الربيع.'
  ];

  const flowerColors = [
    '#f7a5bd',
    '#f7d56c',
    '#d8a4ed',
    '#ffffff',
    '#ef8c87',
    '#ffb7d5',
    '#f3a65e'
  ];

  // Fixed lantern locations around the garden path and pond.
  const lanterns = [
    { x: 250, y: 610 },
    { x: 520, y: 600 },
    { x: 820, y: 620 },
    { x: 1080, y: 570 },
    { x: 1450, y: 535 },
    { x: 1260, y: 470 },
    { x: 1345, y: 875 },
    { x: 1120, y: 760 }
  ];

  function randomGenerator(seed) {
    let value = seed;

    return function () {
      value = (value * 16807) % 2147483647;
      return (value - 1) / 2147483646;
    };
  }

  // Day phase: 0 = midnight, 0.25 = sunrise,
  // 0.5 = noon, 0.75 = sunset.
  function getDaylight() {
    const phase = (0.32 + worldTime / DAY_DURATION) % 1;
    const sunHeight = Math.sin((phase - 0.25) * Math.PI * 2);

    return Math.max(0, Math.min(1, (sunHeight + 0.12) / 1.12));
  }

  function getSunPosition() {
    const phase = (0.32 + worldTime / DAY_DURATION) % 1;
    const angle = (phase - 0.25) * Math.PI * 2;

    return {
      x: 900 + Math.cos(angle) * 760,
      y: 610 - Math.max(0, Math.sin(angle)) * 470,
      height: Math.sin(angle),
      phase: phase
    };
  }

  function loadSavedData() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

      if (saved && typeof saved.total === 'number') {
        state.flowersCollected = Math.max(0, saved.total);
        return saved;
      }
    } catch (error) {
      console.warn('Could not load garden progress:', error);
    }

    state.flowersCollected = 0;
    return null;
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        total: state.flowersCollected,
        flowers: flowers.map(flower => ({
          id: flower.id,
          x: flower.x,
          y: flower.y,
          color: flower.color
        })),
        pendingRespawns: pendingRespawns,
        nextFlowerId: nextFlowerId,
        discoveredSecrets: discoveredSecrets,
        discoveryEffectsSeen: discoveryEffectsSeen
      }));
    } catch (error) {
      console.warn('Could not save garden progress:', error);
    }
  }

  function createTrees() {
    trees = [
      { x: 130, y: 140, size: 1.2 },
      { x: 340, y: 110, size: 1 },
      { x: 620, y: 170, size: 1.2 },
      { x: 950, y: 120, size: 1.1 },
      { x: 1320, y: 150, size: 1.2 },
      { x: 1640, y: 120, size: 1 },
      { x: 170, y: 480, size: 1.1 },
      { x: 430, y: 390, size: 1.2 },
      { x: 760, y: 470, size: 1 },
      { x: 1160, y: 390, size: 1.2 },
      { x: 1530, y: 470, size: 1.1 },
      { x: 120, y: 850, size: 1.2 },
      { x: 450, y: 790, size: 1 },
      { x: 850, y: 900, size: 1.2 },
      { x: 1250, y: 820, size: 1.1 },
      { x: 1650, y: 900, size: 1.2 },
      { x: 250, y: 1160, size: 1 },
      { x: 700, y: 1160, size: 1.2 },
      { x: 1120, y: 1150, size: 1 },
      { x: 1570, y: 1160, size: 1.2 }
    ];
  }

  function isValidFlowerPosition(x, y) {
    if (
      x < 55 || x > WORLD.width - 55 ||
      y < 55 || y > WORLD.height - 55
    ) return false;

    const nearPond =
      x > 1080 && x < 1510 &&
      y > 520 && y < 850;

    if (nearPond) return false;

    const nearHouse =
      x > 760 && x < 1030 &&
      y > 170 && y < 390;

    if (nearHouse) return false;

    const nearTree = trees.some(tree => {
      const dx = x - tree.x;
      const dy = y - tree.y;
      return Math.sqrt(dx * dx + dy * dy) < 48 * tree.size;
    });

    if (nearTree) return false;

    const nearFlower = flowers.some(flower => {
      const dx = x - flower.x;
      const dy = y - flower.y;
      return dx * dx + dy * dy < 28 * 28;
    });

    if (nearFlower) return false;

    const playerX = state.player.x + cfg.character.width / 2;
    const playerY = state.player.y + cfg.character.height / 2;
    const dx = x - playerX;
    const dy = y - playerY;

    if (dx * dx + dy * dy < 100 * 100) return false;

    return true;
  }

  function createNewFlower(id) {
    let x, y;
    let valid = false;
    let attempts = 0;

    while (!valid && attempts < 200) {
      x = 55 + Math.random() * (WORLD.width - 110);
      y = 55 + Math.random() * (WORLD.height - 110);
      valid = isValidFlowerPosition(x, y);
      attempts++;
    }

    if (!valid) return false;

    flowers.push({
      id,
      x,
      y,
      color: flowerColors[Math.floor(Math.random() * flowerColors.length)]
    });

    return true;
  }

  function createInitialFlowers() {
    const random = randomGenerator(20261209);

    for (let i = 0; i < 150; i++) {
      let x = 0, y = 0;
      let valid = false;
      let attempts = 0;

      while (!valid && attempts < 100) {
        x = 55 + random() * (WORLD.width - 110);
        y = 55 + random() * (WORLD.height - 110);
        valid = isValidFlowerPosition(x, y);
        attempts++;
      }

      if (valid) {
        flowers.push({
          id: i,
          x,
          y,
          color: flowerColors[i % flowerColors.length]
        });
      }
    }

    nextFlowerId = 150;
  }

  function restoreFlowers(saved) {
    flowers = [];
    pendingRespawns = [];

    if (saved && Array.isArray(saved.flowers)) {
      flowers = saved.flowers
        .filter(flower =>
          Number.isFinite(flower.x) &&
          Number.isFinite(flower.y) &&
          Number.isFinite(flower.id)
        )
        .map(flower => ({
          id: flower.id,
          x: flower.x,
          y: flower.y,
          color: flower.color || flowerColors[flower.id % flowerColors.length]
        }));

      pendingRespawns = Array.isArray(saved.pendingRespawns)
        ? saved.pendingRespawns.filter(item =>
            item && Number.isFinite(item.dueAt)
          )
        : [];

      nextFlowerId = Number.isFinite(saved.nextFlowerId)
        ? saved.nextFlowerId
        : 150;

      return;
    }

    createInitialFlowers();

    if (saved && Array.isArray(saved.collected)) {
      const oldCollectedCount = saved.collected.length;

      flowers = flowers.filter(flower =>
        !saved.collected.includes(flower.id)
      );

      for (let i = 0; i < oldCollectedCount; i++) {
        pendingRespawns.push({
          dueAt: Date.now() + RESPAWN_DELAY
        });
      }

      nextFlowerId = Math.max(150, nextFlowerId);
    }
  }

  function createLivingWorld() {
    butterflies = [
      { x: 520, y: 250, phase: 0, speed: 1.0, color: '#39a9ff', fleeX: 0, fleeY: 0 },
      { x: 1100, y: 300, phase: 2, speed: 0.8, color: '#2589ed', fleeX: 0, fleeY: 0 },
      { x: 1480, y: 1000, phase: 4, speed: 1.1, color: '#67c9ff', fleeX: 0, fleeY: 0 },
      { x: 350, y: 950, phase: 1, speed: 0.9, color: '#4d9cff', fleeX: 0, fleeY: 0 },
      { x: 800, y: 720, phase: 3, speed: 1.2, color: '#78d7ff', fleeX: 0, fleeY: 0 },
      { x: 1580, y: 680, phase: 5, speed: 0.85, color: '#3685e8', fleeX: 0, fleeY: 0 }
    ];

    birds = [
      { x: 250, y: 300, phase: 0, speed: 24, fleeX: 0, fleeY: 0 },
      { x: 900, y: 180, phase: 2, speed: 19, fleeX: 0, fleeY: 0 },
      { x: 1450, y: 360, phase: 4, speed: 22, fleeX: 0, fleeY: 0 },
      { x: 600, y: 1050, phase: 1, speed: 17, fleeX: 0, fleeY: 0 },
      { x: 1200, y: 1000, phase: 3, speed: 20, fleeX: 0, fleeY: 0 }
    ];

    cats = [
      { x: 280, y: 720, phase: 0, speed: 13, direction: 1, color: '#e6a66b', interaction: 'wander', interactionTimer: 0, interactionCooldown: 0, side: 1 },
      { x: 1050, y: 1030, phase: 2, speed: 10, direction: -1, color: '#f0eee8', interaction: 'wander', interactionTimer: 0, interactionCooldown: 0, side: -1 },
      { x: 1540, y: 250, phase: 4, speed: 12, direction: 1, color: '#77717b', interaction: 'wander', interactionTimer: 0, interactionCooldown: 0, side: 1 }
    ];

    dogs = [
      { x: 600, y: 520, phase: 1, speed: 15, direction: 1, color: '#bd8756' },
      { x: 1380, y: 1080, phase: 3, speed: 12, direction: -1, color: '#d9c29a' }
    ];

    clouds = [
      { x: 180, y: 250, speed: 4, size: 1 },
      { x: 700, y: 350, speed: 5, size: 1.2 },
      { x: 1250, y: 220, speed: 3, size: 0.9 },
      { x: 1600, y: 780, speed: 4, size: 1.1 }
    ];

    const random = randomGenerator(20261210);

    stars = [];
    for (let i = 0; i < 85; i++) {
      stars.push({
        x: random() * WORLD.width,
        y: random() * WORLD.height,
        size: 1 + random() * 2,
        phase: random() * Math.PI * 2,
        speed: 1 + random() * 2
      });
    }

    fireflies = [];
    for (let i = 0; i < 34; i++) {
      fireflies.push({
        x: 70 + random() * (WORLD.width - 140),
        y: 70 + random() * (WORLD.height - 140),
        phase: random() * Math.PI * 2,
        speed: 1 + random() * 2,
        drift: 4 + random() * 8
      });
    }
  }

  function createWorldObjects() {
    createTrees();
    const saved = loadSavedData();
    restoreFlowers(saved);
    discoveredSecrets = saved && Array.isArray(saved.discoveredSecrets)
      ? saved.discoveredSecrets.filter(id => secretPlaces.some(place => place.id === id))
      : [];
    discoveryEffectsSeen = saved && Array.isArray(saved.discoveryEffectsSeen)
      ? saved.discoveryEffectsSeen.filter(id => secretPlaces.some(place => place.id === id))
      : [];
    createLivingWorld();
    saveProgress();
  }

  function resize() {
    const dpr = window.devicePixelRatio || 1;

    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);

    ctx.imageSmoothingEnabled = false;

    const shortSide = Math.min(canvas.width, canvas.height);

    state.scale = Math.max(
      1,
      Math.floor(shortSide / cfg.shortSideTarget)
    );

    state.viewW = canvas.width / state.scale;
    state.viewH = canvas.height / state.scale;

    updateCamera();
  }

  function keepPlayerInWorld() {
    const p = state.player;

    p.x = Math.max(0, Math.min(p.x, WORLD.width - cfg.character.width));
    p.y = Math.max(0, Math.min(p.y, WORLD.height - cfg.character.height));
  }

  function updateCamera() {
    const p = state.player;
    const character = cfg.character;

    const centerX = p.x + character.width / 2;
    const centerY = p.y + character.height / 2;

    state.camera.x = centerX - state.viewW / 2;
    state.camera.y = centerY - state.viewH / 2;

    state.camera.x = Math.max(0, Math.min(state.camera.x, WORLD.width - state.viewW));
    state.camera.y = Math.max(0, Math.min(state.camera.y, WORLD.height - state.viewH));
  }

  function showMessage(message, special) {
    if (!messageOverlay || !messageText) return;

    messageText.textContent = message;
    messageFlower.textContent = special ? '💗' : '🌸';

    const box = document.getElementById('message-box');

    if (box) box.classList.toggle('special', Boolean(special));

    messageOverlay.classList.remove('hidden');

    if (messageTimer) clearTimeout(messageTimer);

    messageTimer = setTimeout(() => {
      messageOverlay.classList.add('hidden');
    }, special ? 6500 : 3500);
  }

  function collectFlower(flower) {
    const flowerIndex = flowers.indexOf(flower);
    if (flowerIndex === -1) return;

    flowers.splice(flowerIndex, 1);

    // The counter completes a 0-100 cycle. The next flower starts it again at 0.
    if (state.flowersCollected >= 100) {
      state.flowersCollected = 0;
    } else {
      state.flowersCollected++;
    }

    if (flowerCountLabel) {
      flowerCountLabel.textContent = state.flowersCollected;
    }

    const milestone = milestones[state.flowersCollected];

    if (milestone) {
      showMessage(milestone, true);
    } else {
      const index = Math.floor(Math.random() * normalMessages.length);
      showMessage(normalMessages[index], false);
    }

    pendingRespawns.push({
      dueAt: Date.now() + RESPAWN_DELAY
    });

    saveProgress();
  }

  function checkFlowerCollection() {
    const p = state.player;
    const centerX = p.x + cfg.character.width / 2;
    const centerY = p.y + cfg.character.height / 2;

    for (const flower of flowers) {
      const dx = centerX - flower.x;
      const dy = centerY - flower.y;

      if (dx * dx + dy * dy < 22 * 22) {
        collectFlower(flower);
        break;
      }
    }
  }

  function createDiscoveryEffect(place) {
    // One short golden glow and a burst of floating pink hearts.
    discoveryEffects.push({
      x: place.x,
      y: place.y,
      life: 1.8,
      maxLife: 1.8,
      particles: Array.from({ length: 18 }, (_, index) => {
        const angle = (Math.PI * 2 * index) / 18 + Math.random() * 0.18;
        const speed = 22 + Math.random() * 34;

        return {
          x: place.x + (Math.random() - 0.5) * 12,
          y: place.y - 8,
          vx: Math.cos(angle) * speed * 0.55,
          vy: -28 - Math.random() * 42 + Math.sin(angle) * speed * 0.25,
          size: 3 + Math.random() * 3,
          sparkle: index % 3 === 0
        };
      })
    });
  }

  function checkSecretDiscoveries() {
    const centerX = state.player.x + cfg.character.width / 2;
    const centerY = state.player.y + cfg.character.height / 2;

    for (const place of secretPlaces) {
      const dx = centerX - place.x;
      const dy = centerY - place.y;

      if (dx * dx + dy * dy <= 62 * 62) {
        if (!discoveredSecrets.includes(place.id)) {
          discoveredSecrets.push(place.id);

          if (!discoveryEffectsSeen.includes(place.id)) {
            discoveryEffectsSeen.push(place.id);
            createDiscoveryEffect(place);
          }

          saveProgress();
          showMessage(place.message, true);
          break;
        }

        // Existing saves get the new visual effect once, without repeating the message.
        if (!discoveryEffectsSeen.includes(place.id)) {
          discoveryEffectsSeen.push(place.id);
          createDiscoveryEffect(place);
          saveProgress();
          break;
        }
      }
    }
  }

  function updateDiscoveryEffects(dt) {
    for (let i = discoveryEffects.length - 1; i >= 0; i--) {
      const effect = discoveryEffects[i];
      effect.life -= dt;

      effect.particles.forEach(particle => {
        particle.x += particle.vx * dt;
        particle.y += particle.vy * dt;
        particle.vy -= 12 * dt;
      });

      if (effect.life <= 0) {
        discoveryEffects.splice(i, 1);
      }
    }
  }

  function updateFlowerRespawns() {
    const now = Date.now();
    let changed = false;

    for (let i = pendingRespawns.length - 1; i >= 0; i--) {
      if (now >= pendingRespawns[i].dueAt) {
        pendingRespawns.splice(i, 1);

        if (createNewFlower(nextFlowerId)) {
          nextFlowerId++;
        }

        changed = true;
      }
    }

    if (changed) saveProgress();
  }

  function updateLivingWorld(dt) {
    worldTime += dt;

    const playerX = state.player.x + cfg.character.width / 2;
    const playerY = state.player.y + cfg.character.height / 2;

    // Butterflies gently visit nearby flowers, hovering around the petals.
    // If Maryam comes close, they flutter away and return after she leaves.
    butterflies.forEach(butterfly => {
      butterfly.phase += dt * 2 * butterfly.speed;

      const dx = butterfly.x - playerX;
      const dy = butterfly.y - playerY;
      const distance = Math.hypot(dx, dy);
      let targetX = 0;
      let targetY = 0;

      if (distance < 105) {
        const safeDistance = Math.max(distance, 1);
        targetX = (dx / safeDistance) * 72;
        targetY = (dy / safeDistance) * 58 - 18;
      } else {
        let nearestFlower = null;
        let nearestFlowerDistance = 185;

        flowers.forEach(flower => {
          const flowerDistance = Math.hypot(
            flower.x - butterfly.x,
            flower.y - butterfly.y
          );

          if (flowerDistance < nearestFlowerDistance) {
            nearestFlowerDistance = flowerDistance;
            nearestFlower = flower;
          }
        });

        if (nearestFlower) {
          const flowerDx = nearestFlower.x - butterfly.x;
          const flowerDy = nearestFlower.y - butterfly.y;
          targetX = Math.max(-58, Math.min(58, flowerDx * 0.48));
          targetY = Math.max(-48, Math.min(48, flowerDy * 0.48 - 13));
        }
      }

      const ease = 1 - Math.exp(-dt * 2.4);
      butterfly.fleeX += (targetX - butterfly.fleeX) * ease;
      butterfly.fleeY += (targetY - butterfly.fleeY) * ease;
    });

    // A nearby bird getting startled alerts its neighbours too, creating
    // a soft flock reaction instead of every bird escaping independently.
    const startledBirds = birds.filter(bird =>
      Math.hypot(bird.x - playerX, bird.y - playerY) < 185
    );

    birds.forEach(bird => {
      bird.phase += dt;
      bird.x += bird.speed * dt;

      if (bird.x > WORLD.width + 30) bird.x = -30;

      const dx = bird.x - playerX;
      const dy = bird.y - playerY;
      const distance = Math.hypot(dx, dy);
      let targetX = 0;
      let targetY = 0;

      if (distance < 185) {
        const safeDistance = Math.max(distance, 1);
        targetX = (dx / safeDistance) * 175;
        targetY = (dy / safeDistance) * 125 - 35;
      } else {
        let alarmBird = null;
        let alarmDistance = 135;

        startledBirds.forEach(otherBird => {
          if (otherBird === bird) return;
          const flockDistance = Math.hypot(
            otherBird.x - bird.x,
            otherBird.y - bird.y
          );

          if (flockDistance < alarmDistance) {
            alarmDistance = flockDistance;
            alarmBird = otherBird;
          }
        });

        if (alarmBird) {
          const flockDx = bird.x - alarmBird.x;
          const flockDy = bird.y - alarmBird.y;
          const safeDistance = Math.max(Math.hypot(flockDx, flockDy), 1);
          targetX = (flockDx / safeDistance) * 72 + alarmBird.fleeX * 0.25;
          targetY = (flockDy / safeDistance) * 48 + alarmBird.fleeY * 0.25 - 12;
        }
      }

      const ease = 1 - Math.exp(-dt * 2.6);
      bird.fleeX += (targetX - bird.fleeX) * ease;
      bird.fleeY += (targetY - bird.fleeY) * ease;
    });

    // Only one cat approaches Maryam at a time, so the interaction stays calm.
    let hasActiveCat = cats.some(cat =>
      cat.interaction === 'approach' ||
      cat.interaction === 'sit' ||
      cat.interaction === 'rub'
    );

    if (!hasActiveCat) {
      const playerX = state.player.x + cfg.character.width / 2;
      const playerY = state.player.y + cfg.character.height / 2;
      let nearestCat = null;
      let nearestDistance = 112;

      cats.forEach(cat => {
        cat.interactionCooldown = Math.max(0, (cat.interactionCooldown || 0) - dt);
        if (cat.interaction !== 'wander' || cat.interactionCooldown > 0) return;

        const distance = Math.hypot(playerX - cat.x, playerY - cat.y);
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearestCat = cat;
        }
      });

      if (nearestCat) {
        nearestCat.interaction = 'approach';
        nearestCat.interactionTimer = 0;
        nearestCat.side = nearestCat.x < playerX ? -1 : 1;
        hasActiveCat = true;
      }
    }

    cats.forEach(cat => {
      cat.phase += dt * 3;
      cat.interactionCooldown = Math.max(0, (cat.interactionCooldown || 0) - dt);

      if (cat.interaction === 'approach' || cat.interaction === 'sit' || cat.interaction === 'rub') {
        const playerX = state.player.x + cfg.character.width / 2;
        const playerY = state.player.y + cfg.character.height / 2;
        const distanceFromPlayer = Math.hypot(playerX - cat.x, playerY - cat.y);

        // If Maryam walks away, the cat gently gives up and resumes roaming.
        if (distanceFromPlayer > 165) {
          cat.interaction = 'wander';
          cat.interactionTimer = 0;
          cat.interactionCooldown = 10;
        } else if (cat.interaction === 'approach') {
          const targetX = playerX + cat.side * 27;
          const targetY = playerY + 7;
          const dx = targetX - cat.x;
          const dy = targetY - cat.y;
          const distanceToTarget = Math.hypot(dx, dy);
          const move = Math.min(distanceToTarget, 58 * dt);

          if (distanceToTarget > 1) {
            cat.x += (dx / distanceToTarget) * move;
            cat.y += (dy / distanceToTarget) * move;
          }

          if (distanceToTarget < 11) {
            cat.interaction = 'sit';
            cat.interactionTimer = 0;
          }
        } else if (cat.interaction === 'sit') {
          cat.interactionTimer += dt;
          if (cat.interactionTimer >= 2.2) {
            cat.interaction = 'rub';
            cat.interactionTimer = 0;
          }
        } else if (cat.interaction === 'rub') {
          cat.interactionTimer += dt;
          if (cat.interactionTimer >= 1.8) {
            cat.interaction = 'wander';
            cat.interactionTimer = 0;
            cat.interactionCooldown = 22;
          }
        }
      } else {
        cat.x += Math.sin(cat.phase * 0.35) * cat.speed * dt;
        cat.y += Math.cos(cat.phase * 0.25) * cat.speed * 0.25 * dt;
      }

      cat.x = Math.max(45, Math.min(WORLD.width - 45, cat.x));
      cat.y = Math.max(45, Math.min(WORLD.height - 45, cat.y));
    });

    dogs.forEach(dog => {
      dog.phase += dt * 4;
      dog.x += Math.sin(dog.phase * 0.3) * dog.speed * dt;
      dog.y += Math.cos(dog.phase * 0.2) * dog.speed * 0.3 * dt;
      dog.x = Math.max(45, Math.min(WORLD.width - 45, dog.x));
      dog.y = Math.max(45, Math.min(WORLD.height - 45, dog.y));
    });

    clouds.forEach(cloud => {
      cloud.x += cloud.speed * dt;
      if (cloud.x > WORLD.width + 100) cloud.x = -100;
    });

    fireflies.forEach(fly => {
      fly.phase += dt * fly.speed;
      fly.x += Math.sin(fly.phase * 0.6) * fly.drift * dt;
      fly.y += Math.cos(fly.phase * 0.8) * fly.drift * 0.5 * dt;

      fly.x = Math.max(30, Math.min(WORLD.width - 30, fly.x));
      fly.y = Math.max(30, Math.min(WORLD.height - 30, fly.y));
    });
  }

  function update(dt) {
    const dir = Garden.Input.getDirection();

    const beforeX = state.player.x;
    const beforeY = state.player.y;

    state.player.x += dir.x * cfg.playerSpeed * dt;
    state.player.y += dir.y * cfg.playerSpeed * dt;

    keepPlayerInWorld();

    const moved =
      Math.abs(state.player.x - beforeX) +
      Math.abs(state.player.y - beforeY) > 0.0001;

    Garden.Character.update(dt, dir.x, dir.y, moved);

    checkFlowerCollection();
    checkSecretDiscoveries();
    updateDiscoveryEffects(dt);
    updateFlowerRespawns();
    updateCamera();
    updateLivingWorld(dt);
  }

  function drawGrass() {
    const t = cfg.tileSize;

    ctx.fillStyle = '#559c46';
    ctx.fillRect(0, 0, WORLD.width, WORLD.height);

    ctx.fillStyle = '#5fa84f';

    for (let row = 0; row < WORLD.height / t; row++) {
      for (let col = 0; col < WORLD.width / t; col++) {
        if ((row + col) % 2 === 0) {
          ctx.fillRect(col * t, row * t, t, t);
        }
      }
    }

    const random = randomGenerator(3456);

    for (let i = 0; i < 900; i++) {
      const x = random() * WORLD.width;
      const y = random() * WORLD.height;
      ctx.fillStyle = random() > 0.5 ? '#72b45b' : '#4e9445';
      ctx.fillRect(x, y, 2, 2);
    }
  }

  function drawPath() {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.strokeStyle = '#b99768';
    ctx.lineWidth = 92;
    ctx.beginPath();
    ctx.moveTo(0, 640);
    ctx.bezierCurveTo(400, 560, 500, 680, 850, 620);
    ctx.bezierCurveTo(1120, 570, 1300, 470, 1800, 560);
    ctx.stroke();

    ctx.strokeStyle = '#d5b785';
    ctx.lineWidth = 78;
    ctx.beginPath();
    ctx.moveTo(0, 640);
    ctx.bezierCurveTo(400, 560, 500, 680, 850, 620);
    ctx.bezierCurveTo(1120, 570, 1300, 470, 1800, 560);
    ctx.stroke();

    ctx.strokeStyle = '#c5a476';
    ctx.lineWidth = 4;
    ctx.setLineDash([12, 18]);
    ctx.beginPath();
    ctx.moveTo(0, 640);
    ctx.bezierCurveTo(400, 560, 500, 680, 850, 620);
    ctx.bezierCurveTo(1120, 570, 1300, 470, 1800, 560);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function drawTree(tree) {
    const s = tree.size;
    const x = tree.x;
    const y = tree.y;

    ctx.fillStyle = 'rgba(30, 60, 25, 0.25)';
    ctx.beginPath();
    ctx.ellipse(x + 5 * s, y + 15 * s, 29 * s, 13 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#765039';
    ctx.fillRect(x - 7 * s, y - 2 * s, 14 * s, 30 * s);

    ctx.fillStyle = '#315f35';
    ctx.fillRect(x - 29 * s, y - 34 * s, 58 * s, 34 * s);
    ctx.fillRect(x - 39 * s, y - 22 * s, 78 * s, 24 * s);
    ctx.fillRect(x - 20 * s, y - 48 * s, 40 * s, 20 * s);

    ctx.fillStyle = '#477e40';
    ctx.fillRect(x - 24 * s, y - 39 * s, 48 * s, 18 * s);
    ctx.fillRect(x - 31 * s, y - 19 * s, 62 * s, 12 * s);

    ctx.fillStyle = '#6d9c4b';
    ctx.fillRect(x - 12 * s, y - 43 * s, 10 * s, 6 * s);
    ctx.fillRect(x + 13 * s, y - 24 * s, 8 * s, 5 * s);
  }

  function drawPond() {
    const wave = worldTime;

    ctx.fillStyle = '#c5ad78';
    ctx.beginPath();
    ctx.ellipse(1295, 690, 225, 175, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#347f91';
    ctx.beginPath();
    ctx.ellipse(1295, 690, 205, 155, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#4a9eaa';
    ctx.beginPath();
    ctx.ellipse(1295, 690, 180, 132, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(1295, 690, 203, 153, 0, 0, Math.PI * 2);
    ctx.clip();

    for (let i = 0; i < 9; i++) {
      const x = 1130 + ((i * 53 + wave * 19) % 330);
      const y = 580 + ((i * 37 + wave * 12) % 220);

      ctx.fillStyle = i % 2 === 0
        ? 'rgba(155, 225, 218, 0.45)'
        : 'rgba(220, 245, 226, 0.35)';

      ctx.fillRect(x, y, 25 + (i % 3) * 9, 3);
      ctx.fillRect(x + 7, y + 6, 12, 2);
    }

    for (let i = 0; i < 5; i++) {
      const x = 1160 + ((i * 72 + wave * 11) % 260);
      const y = 620 + Math.sin(wave * 1.4 + i) * 35 + i * 20;

      ctx.fillStyle = 'rgba(225, 255, 235, 0.65)';
      ctx.fillRect(x, y, 15, 3);
      ctx.fillRect(x + 5, y - 4, 7, 2);
    }

    for (let i = 0; i < 3; i++) {
      const x = 1200 + i * 75;
      const y = 675 + Math.sin(wave + i * 2) * 35;
      const radius = 5 + ((wave * 5 + i * 4) % 10);

      ctx.strokeStyle = 'rgba(205, 246, 230, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(x, y, radius * 1.5, radius * 0.55, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();

    ctx.fillStyle = '#477e49';
    ctx.beginPath();
    ctx.arc(1170, 700, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(1390, 620, 13, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#e8a4c1';
    ctx.fillRect(1167, 695, 6, 6);
    ctx.fillRect(1387, 615, 6, 6);

    ctx.fillStyle = '#76513b';
    ctx.fillRect(1260, 510, 70, 24);
    ctx.fillRect(1260, 510, 8, 24);
    ctx.fillRect(1322, 510, 8, 24);

    ctx.fillStyle = '#bd895b';

    for (let i = 0; i < 5; i++) {
      ctx.fillRect(1269 + i * 12, 513, 9, 18);
    }

    ctx.fillStyle = '#60432f';
    ctx.fillRect(1255, 506, 80, 5);
    ctx.fillRect(1255, 534, 80, 5);
  }

  function drawHouse() {
    const x = 835;
    const y = 235;

    ctx.fillStyle = 'rgba(35, 50, 30, 0.22)';
    ctx.fillRect(x - 12, y + 95, 205, 18);

    ctx.fillStyle = '#e8d3a9';
    ctx.fillRect(x, y + 20, 180, 90);

    ctx.fillStyle = '#f4e5c5';
    ctx.fillRect(x + 12, y + 30, 156, 70);

    ctx.fillStyle = '#914e47';
    ctx.beginPath();
    ctx.moveTo(x - 15, y + 28);
    ctx.lineTo(x + 90, y - 45);
    ctx.lineTo(x + 195, y + 28);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#b96b59';
    ctx.fillRect(x + 4, y + 10, 172, 12);

    ctx.fillStyle = '#76503a';
    ctx.fillRect(x + 75, y + 60, 34, 50);

    ctx.fillStyle = '#e4bd67';
    ctx.fillRect(x + 100, y + 83, 4, 4);

    ctx.fillStyle = '#5c9290';
    ctx.fillRect(x + 22, y + 48, 32, 27);
    ctx.fillRect(x + 128, y + 48, 32, 27);

    ctx.fillStyle = '#f4dca0';
    ctx.fillRect(x + 36, y + 48, 4, 27);
    ctx.fillRect(x + 22, y + 59, 32, 4);
    ctx.fillRect(x + 142, y + 48, 4, 27);
    ctx.fillRect(x + 128, y + 59, 32, 4);

    ctx.fillStyle = '#a45d50';
    ctx.fillRect(x + 137, y - 35, 22, 35);
  }

  function drawFlower(flower) {
    const x = flower.x;
    const y = flower.y;

    ctx.fillStyle = 'rgba(35, 65, 30, 0.2)';
    ctx.beginPath();
    ctx.ellipse(x, y + 13, 8, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#286b37';
    ctx.fillRect(x - 1, y + 2, 3, 12);

    ctx.fillStyle = '#55a64b';
    ctx.fillRect(x - 7, y + 7, 7, 4);
    ctx.fillRect(x + 2, y + 9, 7, 4);

    ctx.fillStyle = '#8bc66a';
    ctx.fillRect(x - 6, y + 7, 4, 2);
    ctx.fillRect(x + 3, y + 9, 4, 2);

    ctx.fillStyle = flower.color;
    ctx.fillRect(x - 7, y - 6, 6, 6);
    ctx.fillRect(x + 2, y - 6, 6, 6);
    ctx.fillRect(x - 7, y + 1, 6, 6);
    ctx.fillRect(x + 2, y + 1, 6, 6);
    ctx.fillRect(x - 3, y - 10, 6, 6);
    ctx.fillRect(x - 3, y + 5, 6, 5);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.fillRect(x - 6, y - 5, 3, 2);
    ctx.fillRect(x + 3, y - 5, 3, 2);
    ctx.fillRect(x - 3, y - 9, 3, 2);

    ctx.fillStyle = '#d99b36';
    ctx.fillRect(x - 3, y - 2, 7, 7);

    ctx.fillStyle = '#ffe58a';
    ctx.fillRect(x - 2, y - 2, 4, 3);

    ctx.fillStyle = '#fff2bb';
    ctx.fillRect(x - 1, y - 1, 2, 2);
  }

  function drawButterflies() {
    butterflies.forEach(butterfly => {
      const x = butterfly.x + butterfly.fleeX + Math.sin(butterfly.phase) * 15;
      const y = butterfly.y + butterfly.fleeY + Math.cos(butterfly.phase * 1.3) * 10;
      const flap = Math.sin(butterfly.phase * 8) > 0;

      ctx.fillStyle = 'rgba(25, 60, 90, 0.18)';
      ctx.fillRect(x - 5, y + 7, 11, 2);

      ctx.fillStyle = butterfly.color;

      if (flap) {
        ctx.fillRect(x - 10, y - 7, 7, 8);
        ctx.fillRect(x + 4, y - 7, 7, 8);
        ctx.fillRect(x - 8, y + 1, 5, 5);
        ctx.fillRect(x + 4, y + 1, 5, 5);
      } else {
        ctx.fillRect(x - 8, y - 4, 6, 6);
        ctx.fillRect(x + 3, y - 4, 6, 6);
        ctx.fillRect(x - 6, y + 2, 4, 4);
        ctx.fillRect(x + 3, y + 2, 4, 4);
      }

      ctx.fillStyle = '#bceeff';
      ctx.fillRect(x - 7, y - 5, 3, 2);
      ctx.fillRect(x + 4, y - 5, 3, 2);

      ctx.fillStyle = '#263d64';
      ctx.fillRect(x - 1, y - 4, 3, 10);
      ctx.fillRect(x - 3, y - 7, 1, 3);
      ctx.fillRect(x + 2, y - 7, 1, 3);
    });
  }

  function drawBirds() {
    birds.forEach(bird => {
      const flap = Math.sin(bird.phase * 9) > 0;
      const x = bird.x + bird.fleeX;
      const y = bird.y + bird.fleeY + Math.sin(bird.phase * 2) * 5;

      ctx.fillStyle = 'rgba(30, 50, 30, 0.18)';
      ctx.fillRect(x - 4, y + 5, 10, 2);

      ctx.fillStyle = '#514b4b';
      ctx.fillRect(x - 3, y - 2, 7, 5);
      ctx.fillRect(x + 3, y - 1, 4, 3);

      ctx.fillStyle = '#f0d7a0';
      ctx.fillRect(x + 6, y, 3, 2);

      ctx.fillStyle = '#39343a';

      if (flap) {
        ctx.fillRect(x - 8, y - 7, 7, 4);
        ctx.fillRect(x + 1, y - 7, 7, 4);
      } else {
        ctx.fillRect(x - 8, y - 4, 7, 3);
        ctx.fillRect(x + 1, y - 4, 7, 3);
      }

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x + 2, y - 1, 2, 2);
    });
  }

  function drawCat(cat) {
    const x = cat.x;
    const y = cat.y;
    const interacting = cat.interaction === 'sit' || cat.interaction === 'rub';
    const step = interacting ? 0 : (Math.sin(cat.phase * 5) > 0 ? 2 : 0);
    const rubBob = cat.interaction === 'rub' ? Math.sin(cat.phase * 7) * 2 : 0;

    ctx.fillStyle = 'rgba(25, 45, 25, 0.22)';
    ctx.fillRect(x - 11, y + 8, 24, 5);

    ctx.fillStyle = cat.color;
    ctx.fillRect(x + 8, y - 4, 4, 9);
    ctx.fillRect(x + 10, y - 8, 4, 5);
    ctx.fillRect(x - 8, y - 5 + rubBob, 18, 12);
    ctx.fillRect(x - 12, y - 11 + rubBob, 13, 11);
    ctx.fillRect(x - 12, y - 16, 5, 6);
    ctx.fillRect(x - 2, y - 16, 5, 6);

    ctx.fillStyle = '#29252a';
    ctx.fillRect(x - 9, y - 7, 2, 2);
    ctx.fillRect(x - 3, y - 7, 2, 2);

    ctx.fillStyle = '#e99b9c';
    ctx.fillRect(x - 7, y - 3, 3, 2);

    ctx.fillStyle = cat.color;
    ctx.fillRect(x - 7, y + 5, 4, 7 + step);
    ctx.fillRect(x + 4, y + 5, 4, 7 - step);

    // A tiny pixel heart appears briefly while the cat rubs against Maryam.
    if (cat.interaction === 'rub') {
      const heartY = y - 29 + Math.sin(cat.phase * 6) * 2;
      ctx.fillStyle = '#f08eae';
      ctx.fillRect(x - 3, heartY, 3, 3);
      ctx.fillRect(x + 2, heartY, 3, 3);
      ctx.fillRect(x - 5, heartY + 2, 11, 3);
      ctx.fillRect(x - 3, heartY + 5, 7, 3);
      ctx.fillRect(x - 1, heartY + 8, 3, 2);
      ctx.fillStyle = '#ffd5e3';
      ctx.fillRect(x - 2, heartY + 1, 2, 2);
    }
  }

  function drawDog(dog) {
    const x = dog.x;
    const y = dog.y;
    const step = Math.sin(dog.phase * 5) > 0 ? 2 : 0;

    ctx.fillStyle = 'rgba(25, 45, 25, 0.22)';
    ctx.fillRect(x - 12, y + 8, 27, 5);

    ctx.fillStyle = dog.color;
    ctx.fillRect(x + 10, y - 7, 4, 9);
    ctx.fillRect(x + 13, y - 10, 4, 5);
    ctx.fillRect(x - 9, y - 6, 20, 14);
        ctx.fillRect(x - 13, y - 12, 14, 12);

    ctx.fillStyle = '#79543c';
    ctx.fillRect(x - 15, y - 11, 4, 8);
    ctx.fillRect(x - 2, y - 11, 4, 8);

    ctx.fillStyle = '#f1dfc6';
    ctx.fillRect(x - 12, y - 3, 9, 5);

    ctx.fillStyle = '#332923';
    ctx.fillRect(x - 8, y - 7, 2, 2);
    ctx.fillRect(x - 3, y - 7, 2, 2);
    ctx.fillRect(x - 9, y - 2, 3, 2);

    ctx.fillStyle = dog.color;
    ctx.fillRect(x - 7, y + 6, 4, 7 + step);
    ctx.fillRect(x + 4, y + 6, 4, 7 - step);
  }

  function drawAnimals() {
    cats.forEach(drawCat);
    dogs.forEach(drawDog);
  }

  function drawCloud(cloud) {
    const x = cloud.x;
    const y = cloud.y;
    const s = cloud.size;

    ctx.fillStyle = 'rgba(40, 75, 65, 0.09)';
    ctx.fillRect(x - 20 * s, y + 10 * s, 75 * s, 8 * s);

    ctx.fillStyle = 'rgba(245, 250, 255, 0.68)';
    ctx.fillRect(x - 18 * s, y - 2 * s, 58 * s, 15 * s);
    ctx.fillRect(x - 7 * s, y - 10 * s, 22 * s, 18 * s);
    ctx.fillRect(x + 9 * s, y - 7 * s, 19 * s, 15 * s);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.fillRect(x - 4 * s, y - 8 * s, 15 * s, 4 * s);
    ctx.fillRect(x + 13 * s, y - 5 * s, 10 * s, 3 * s);
  }

  function drawSun() {
    const daylight = getDaylight();
    const sun = getSunPosition();

    const visibility = Math.max(0, Math.min(1, (sun.height + 0.12) / 0.35));

    if (visibility <= 0) return;

    ctx.save();
    ctx.globalAlpha = visibility;

    const glow = ctx.createRadialGradient(
      sun.x, sun.y, 8,
      sun.x, sun.y, 105
    );

    glow.addColorStop(0, 'rgba(255, 238, 166, 0.42)');
    glow.addColorStop(1, 'rgba(255, 224, 119, 0)');

    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(sun.x, sun.y, 105, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f8d875';

    for (let i = 0; i < 8; i++) {
      const angle = i * Math.PI / 4;
      const x1 = sun.x + Math.cos(angle) * 53;
      const y1 = sun.y + Math.sin(angle) * 53;
      ctx.save();
      ctx.translate(x1, y1);
      ctx.rotate(angle);
      ctx.fillRect(-3, -3, 6, 13);
      ctx.restore();
    }

    ctx.fillStyle = daylight > 0.7 ? '#ffd96e' : '#ffb76e';
    ctx.beginPath();
    ctx.arc(sun.x, sun.y, 39, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffeb9b';
    ctx.fillRect(sun.x - 19, sun.y - 23, 25, 7);
    ctx.fillRect(sun.x - 27, sun.y - 8, 10, 7);

    ctx.restore();
  }

  function drawDecorations() {
    const random = randomGenerator(98765);

    for (let i = 0; i < 85; i++) {
      const x = random() * WORLD.width;
      const y = random() * WORLD.height;

      ctx.fillStyle = '#f1d2b4';
      ctx.fillRect(x, y, 2, 2);

      ctx.fillStyle = '#e9a6b9';
      ctx.fillRect(x + 4, y - 2, 2, 2);
    }

    ctx.fillStyle = '#a9a184';

    for (let x = 0; x < WORLD.width; x += 32) {
      ctx.fillRect(x, 12, 13, 5);
      ctx.fillRect(x, WORLD.height - 17, 13, 5);
    }

    for (let y = 0; y < WORLD.height; y += 32) {
      ctx.fillRect(12, y, 5, 13);
      ctx.fillRect(WORLD.width - 17, y, 5, 13);
    }
  }

  function drawSunsetGlow() {
    const phase = (0.32 + worldTime / DAY_DURATION) % 1;
    const distanceFromSunset = Math.abs(phase - 0.75);
    const distanceFromSunrise = Math.abs(phase - 0.25);
    const strength = Math.max(
      0,
      1 - Math.min(distanceFromSunset, distanceFromSunrise) / 0.12
    );

    if (strength <= 0) return;

    ctx.fillStyle = `rgba(255, 125, 65, ${strength * 0.13})`;
    ctx.fillRect(0, 0, WORLD.width, WORLD.height);
  }

  // Draw the night tint before Maryam so she remains clearly visible.
  function drawNightTint() {
    const daylight = getDaylight();
    const darkness = 1 - daylight;

    if (darkness <= 0.01) return;

    ctx.fillStyle = `rgba(12, 20, 55, ${darkness * 0.48})`;
    ctx.fillRect(0, 0, WORLD.width, WORLD.height);
  }

  function drawStars() {
    const darkness = 1 - getDaylight();

    if (darkness <= 0.12) return;

    ctx.save();

    stars.forEach(star => {
      const twinkle =
        0.45 +
        (Math.sin(worldTime * star.speed + star.phase) + 1) * 0.275;

      ctx.globalAlpha = darkness * twinkle;
      ctx.fillStyle = '#fff5d6';
      ctx.fillRect(star.x, star.y, star.size, star.size);

      if (star.size > 2) {
        ctx.fillRect(star.x - 2, star.y + 1, 5, 1);
        ctx.fillRect(star.x, star.y - 2, 1, 5);
      }
    });

    ctx.restore();
  }

  function drawFireflies() {
    const darkness = 1 - getDaylight();

    if (darkness <= 0.2) return;

    ctx.save();

    fireflies.forEach(fly => {
      const pulse = (Math.sin(fly.phase * 2) + 1) / 2;
      const alpha = darkness * (0.25 + pulse * 0.75);
      const radius = 5 + pulse * 5;

      const glow = ctx.createRadialGradient(
        fly.x, fly.y, 0,
        fly.x, fly.y, radius * 2
      );

      glow.addColorStop(0, `rgba(255, 244, 155, ${alpha * 0.85})`);
      glow.addColorStop(1, 'rgba(255, 230, 100, 0)');

      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(fly.x, fly.y, radius * 2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(255, 249, 174, ${alpha})`;
      ctx.fillRect(fly.x - 1.5, fly.y - 1.5, 3, 3);
    });

    ctx.restore();
  }

  // A soft moon-colored reflection that appears on the pond at night.
  function drawMoonReflection() {
    const darkness = 1 - getDaylight();

    if (darkness <= 0.2) return;

    ctx.save();

    ctx.beginPath();
    ctx.ellipse(1295, 690, 175, 125, 0, 0, Math.PI * 2);
    ctx.clip();

    const shimmer = Math.sin(worldTime * 1.4) * 0.5 + 0.5;

    ctx.globalAlpha = darkness * (0.18 + shimmer * 0.12);
    ctx.fillStyle = '#d7e8ff';

    for (let i = 0; i < 7; i++) {
      const x = 1230 + i * 18 + Math.sin(worldTime + i) * 5;
      const y = 640 + i * 13;

      ctx.fillRect(x, y, 28 + (i % 3) * 8, 2);
    }

    ctx.restore();
  }

  // Warm pixel-art lanterns with a softly pulsing light.
  function drawLanterns() {
    const darkness = 1 - getDaylight();

    if (darkness <= 0.12) return;

    ctx.save();

    lanterns.forEach((lantern, index) => {
      const pulse = (Math.sin(worldTime * 2 + index * 1.7) + 1) / 2;
      const glowRadius = 42 + pulse * 8;
      const glowAlpha = darkness * (0.18 + pulse * 0.08);

      const glow = ctx.createRadialGradient(
        lantern.x, lantern.y - 15, 2,
        lantern.x, lantern.y - 15, glowRadius
      );

      glow.addColorStop(0, `rgba(255, 204, 105, ${glowAlpha})`);
      glow.addColorStop(1, 'rgba(255, 174, 75, 0)');

      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(lantern.x, lantern.y - 15, glowRadius, 0, Math.PI * 2);
      ctx.fill();

      // Wooden post.
      ctx.fillStyle = '#684832';
      ctx.fillRect(lantern.x - 3, lantern.y - 5, 6, 25);
      ctx.fillRect(lantern.x - 7, lantern.y + 17, 14, 4);

      // Lantern frame.
      ctx.fillStyle = '#65452f';
      ctx.fillRect(lantern.x - 8, lantern.y - 37, 16, 21);
      ctx.fillRect(lantern.x - 10, lantern.y - 39, 20, 3);
      ctx.fillRect(lantern.x - 10, lantern.y - 17, 20, 3);

      // Warm glass.
      ctx.fillStyle = `rgba(255, 218, 130, ${0.65 + pulse * 0.2})`;
      ctx.fillRect(lantern.x - 5, lantern.y - 34, 10, 15);

      ctx.fillStyle = '#fff0bd';
      ctx.fillRect(lantern.x - 2, lantern.y - 31, 4, 9);

      // Small roof.
      ctx.fillStyle = '#795337';
      ctx.fillRect(lantern.x - 7, lantern.y - 43, 14, 4);
      ctx.fillRect(lantern.x - 4, lantern.y - 46, 8, 3);
    });

    ctx.restore();
  }

  function drawSecretPlaces() {
    // A small wooden bench beside the pond.
    ctx.fillStyle = 'rgba(35, 55, 30, 0.22)';
    ctx.fillRect(1511, 746, 58, 8);
    ctx.fillStyle = '#76513b';
    ctx.fillRect(1512, 728, 56, 8);
    ctx.fillRect(1516, 736, 5, 18);
    ctx.fillRect(1559, 736, 5, 18);
    ctx.fillStyle = '#bd895b';
    ctx.fillRect(1516, 730, 48, 4);

    // A tiny flower arch marking the hidden flower nook.
    ctx.fillStyle = '#76513b';
    ctx.fillRect(276, 982, 5, 42);
    ctx.fillRect(319, 982, 5, 42);
    ctx.fillRect(276, 978, 48, 5);
    ctx.fillStyle = '#e9a6b9';
    ctx.fillRect(281, 976, 6, 6);
    ctx.fillRect(294, 973, 6, 6);
    ctx.fillRect(309, 976, 6, 6);
    ctx.fillStyle = '#f7d56c';
    ctx.fillRect(292, 986, 5, 5);
    ctx.fillRect(307, 988, 5, 5);

    // A little stone circle in the quiet corner.
    ctx.fillStyle = 'rgba(35, 55, 30, 0.2)';
    ctx.beginPath();
    ctx.ellipse(930, 1092, 43, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b7aa8b';
    for (let i = 0; i < 8; i++) {
      const angle = i * Math.PI / 4;
      const x = 930 + Math.cos(angle) * 34;
      const y = 1092 + Math.sin(angle) * 12;
      ctx.fillRect(x - 4, y - 3, 8, 6);
    }
    ctx.fillStyle = '#e8c7a0';
    ctx.fillRect(926, 1087, 8, 7);
  }

  function drawDiscoveryEffects() {
    discoveryEffects.forEach(effect => {
      const progress = 1 - effect.life / effect.maxLife;
      const fade = Math.min(1, effect.life * 1.8);

      ctx.save();
      ctx.globalAlpha = fade;

      const glowRadius = 18 + progress * 34;
      const glow = ctx.createRadialGradient(
        effect.x, effect.y - 8, 2,
        effect.x, effect.y - 8, glowRadius
      );
      glow.addColorStop(0, 'rgba(255, 235, 170, 0.42)');
      glow.addColorStop(1, 'rgba(255, 210, 130, 0)');

      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(effect.x, effect.y - 8, glowRadius, 0, Math.PI * 2);
      ctx.fill();

      effect.particles.forEach(particle => {
        ctx.globalAlpha = fade * Math.max(0, Math.min(1, effect.life / 0.45 + 0.45));

        if (particle.sparkle) {
          ctx.fillStyle = '#fff3b0';
          ctx.fillRect(
            Math.round(particle.x),
            Math.round(particle.y),
            Math.max(2, particle.size),
            Math.max(2, particle.size)
          );
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(Math.round(particle.x), Math.round(particle.y), 2, 2);
        } else {
          const x = Math.round(particle.x);
          const y = Math.round(particle.y);
          const s = Math.max(2, Math.round(particle.size));

          ctx.fillStyle = '#f08eae';
          ctx.fillRect(x - s, y, s, s);
          ctx.fillRect(x + 1, y, s, s);
          ctx.fillRect(x - s + 1, y - s + 1, s, s);
          ctx.fillRect(x + 1, y - s + 1, s, s);
          ctx.fillRect(x - 1, y + s - 1, s + 2, s);
          ctx.fillStyle = '#ffd4e2';
          ctx.fillRect(x - 1, y, 2, 2);
        }
      });

      ctx.restore();
    });
  }

  function drawWorld() {
    drawGrass();
    drawPath();
    drawDecorations();
    drawSecretPlaces();

    drawSun();
    clouds.forEach(drawCloud);

    drawPond();
    drawHouse();

    trees.forEach(drawTree);
    flowers.forEach(drawFlower);

    drawAnimals();
    drawBirds();
    drawButterflies();

    drawSunsetGlow();
  }

  function draw() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    ctx.fillStyle = '#559c46';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.setTransform(
      state.scale,
      0,
      0,
      state.scale,
      -state.camera.x * state.scale,
      -state.camera.y * state.scale
    );

    // 1. Draw the normal garden.
    drawWorld();

    // 2. Apply night darkness to the garden only.
    drawNightTint();

    // 3. Add lights and reflections on top of the darkness.
    drawMoonReflection();
    drawLanterns();
    drawStars();
    drawFireflies();
    drawDiscoveryEffects();

    // 4. Draw Maryam last so she remains visible at night.
    Garden.Character.draw(
      ctx,
      state.player.x,
      state.player.y
    );
  }

  function updateFps(seconds) {
    fpsFrames++;
    fpsSeconds += seconds;

    if (fpsSeconds >= 0.5) {
      if (fpsLabel) {
        fpsLabel.textContent =
          Math.round(fpsFrames / fpsSeconds) + ' FPS';
      }

      fpsFrames = 0;
      fpsSeconds = 0;
    }
  }

  function loop(now) {
    const seconds = lastTime === null ? 0 : (now - lastTime) / 1000;
    lastTime = now;

    const dt = Math.min(seconds, 0.05);

    update(dt);
    draw();
    updateFps(dt);

    requestAnimationFrame(loop);
  }

  Garden.Game = {
    state: state,

    start: function (canvasElement) {
      canvas = canvasElement;
      ctx = canvas.getContext('2d');

      fpsLabel = document.getElementById('fps');
      flowerCountLabel = document.getElementById('flower-count');
      messageOverlay = document.getElementById('message-overlay');
      messageText = document.getElementById('message-text');
      messageFlower = document.getElementById('message-flower');

      if (!cfg.showFps && fpsLabel) {
        fpsLabel.style.display = 'none';
      }

      createWorldObjects();

      if (flowerCountLabel) {
        flowerCountLabel.textContent = state.flowersCollected;
      }

      const resetButton = document.getElementById('flower-reset');
      if (resetButton) {
        const resetFlowerCounter = function (event) {
          event.preventDefault();
          event.stopPropagation();

          state.flowersCollected = 0;

          if (flowerCountLabel) {
            flowerCountLabel.textContent = '0';
          }

          saveProgress();
        };

        resetButton.addEventListener('click', resetFlowerCounter);
      }

      window.addEventListener('resize', resize);

      if (window.ResizeObserver) {
        new ResizeObserver(resize).observe(canvas);
      }

      resize();

      state.player.x = WORLD.width / 2;
      state.player.y = WORLD.height / 2;

      keepPlayerInWorld();
      updateCamera();

      requestAnimationFrame(loop);
    }
  };
})();