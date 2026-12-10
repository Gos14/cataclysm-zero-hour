// Cataclysm: Zero Hour - Core Game Engine

(function () {
  'use strict';

  // --- CONFIG & CONSTANTS ---
  const MAP_WIDTH = 65;
  const MAP_HEIGHT = 32;
  const TILE_SIZE = 20; // Pixel size per character cell

  const TILE = {
    FLOOR: '.',
    WALL: '#',
    DOOR_CLOSED: '+',
    DOOR_OPEN: '/',
    WINDOW: '^',
    GRASS: '"',
    ROAD: '_',
    TREE: 'T',
    RUBBLE: '%',
    CAR: 'C',
    LOCKER: 'L',
    BED: 'b',
    COUNTER: 'c'
  };

  const TILE_INFO = {
    [TILE.FLOOR]: { char: '.', color: '#30363d', pass: true, trans: true, name: 'floor' },
    [TILE.WALL]: { char: '#', color: '#8b949e', pass: false, trans: false, name: 'brick wall' },
    [TILE.DOOR_CLOSED]: { char: '+', color: '#d29922', pass: false, trans: false, name: 'closed door' },
    [TILE.DOOR_OPEN]: { char: '/', color: '#d29922', pass: true, trans: true, name: 'open door' },
    [TILE.WINDOW]: { char: '^', color: '#39c5cf', pass: false, trans: true, name: 'glass window' },
    [TILE.GRASS]: { char: '"', color: '#238636', pass: true, trans: true, name: 'tall grass' },
    [TILE.ROAD]: { char: '_', color: '#21262d', pass: true, trans: true, name: 'asphalt road' },
    [TILE.TREE]: { char: 'T', color: '#2ea043', pass: false, trans: false, name: 'sturdy tree' },
    [TILE.RUBBLE]: { char: '%', color: '#6e7681', pass: true, trans: true, name: 'concrete rubble' },
    [TILE.CAR]: { char: 'C', color: '#58a6ff', pass: false, trans: false, name: 'abandoned sedan' },
    [TILE.LOCKER]: { char: 'L', color: '#79c0ff', pass: false, trans: false, name: 'metal locker' },
    [TILE.BED]: { char: 'b', color: '#bc8cff', pass: true, trans: true, name: 'mattress' },
    [TILE.COUNTER]: { char: 'c', color: '#7ee787', pass: false, trans: true, name: 'kitchen counter' }
  };

  // Direction offsets (including diagonals for CDDA 8-way movement!)
  const DIRS = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 },
    up_left: { x: -1, y: -1 },
    up_right: { x: 1, y: -1 },
    down_left: { x: -1, y: 1 },
    down_right: { x: 1, y: 1 }
  };

  // --- STATE ---
  const state = {
    turn: 1,
    timeMinutes: 8 * 60, // Starts at 08:00 AM
    day: 1,
    weather: 'Overcast',
    noiseLevel: 0,
    activePrompt: null, // For direction selection (e.g. smash, open, examine)
    controlScheme: 'CDDA', // 'CDDA' (Arrows/Numpad) or 'WASD' (Gamer style)
    map: [],
    explored: [],
    visible: [],
    itemsOnFloor: {}, // Key: `${x},${y}` -> Array of items
    monsters: [],
    player: {
      x: 10,
      y: 10,
      char: '@',
      color: '#ffffff',
      limbs: {
        head: { hp: 25, max: 25 },
        torso: { hp: 40, max: 40 },
        larm: { hp: 20, max: 20 },
        rarm: { hp: 20, max: 20 },
        lleg: { hp: 25, max: 25 },
        rleg: { hp: 25, max: 25 }
      },
      stamina: 100,
      maxStamina: 100,
      pain: 0,
      hunger: 90, // 100 is full, 0 is starving
      thirst: 90, // 100 is hydrated, 0 is parched
      fatigue: 0,
      mode: 'WALK', // 'WALK' or 'RUN'
      wielded: null, // item object
      inventory: [],
      maxVolume: 12.0, // Liters
      maxWeight: 25.0  // Kg
    }
  };

  // Canvas context
  let canvas, ctx;

  // --- MAP GENERATION ---
  function initMap() {
    state.map = [];
    state.explored = [];
    state.visible = [];
    state.itemsOnFloor = {};
    state.monsters = [];

    // Fill with grass initially
    for (let y = 0; y < MAP_HEIGHT; y++) {
      state.map[y] = [];
      state.explored[y] = [];
      state.visible[y] = [];
      for (let x = 0; x < MAP_WIDTH; x++) {
        state.map[y][x] = TILE.GRASS;
        state.explored[y][x] = false;
        state.visible[y][x] = false;
      }
    }

    // Outer boundary walls
    for (let x = 0; x < MAP_WIDTH; x++) {
      state.map[0][x] = TILE.WALL;
      state.map[MAP_HEIGHT - 1][x] = TILE.WALL;
    }
    for (let y = 0; y < MAP_HEIGHT; y++) {
      state.map[y][0] = TILE.WALL;
      state.map[y][MAP_WIDTH - 1] = TILE.WALL;
    }

    // Two-lane asphalt road through the middle
    const roadY = Math.floor(MAP_HEIGHT / 2) - 1;
    for (let x = 1; x < MAP_WIDTH - 1; x++) {
      state.map[roadY][x] = TILE.ROAD;
      state.map[roadY + 1][x] = TILE.ROAD;
      state.map[roadY + 2][x] = TILE.ROAD;
    }

    // Abandoned cars & rubble on the road
    placeTile(15, roadY + 1, TILE.CAR);
    placeTile(38, roadY, TILE.CAR);
    placeTile(52, roadY + 2, TILE.RUBBLE);
    placeTile(24, roadY + 1, TILE.RUBBLE);

    // Build House 1 (North-West: Residential Home)
    buildBuilding(4, 3, 18, 10, 'Residential Home', [
      { x: 12, y: 12, type: TILE.DOOR_CLOSED },
      { x: 7, y: 3, type: TILE.WINDOW },
      { x: 16, y: 3, type: TILE.WINDOW }
    ]);
    // Interior furniture for House 1
    placeTile(5, 4, TILE.BED);
    placeTile(6, 4, TILE.LOCKER);
    placeTile(18, 4, TILE.COUNTER);
    placeTile(19, 4, TILE.COUNTER);
    placeTile(20, 4, TILE.LOCKER);

    // Build House 2 (North-East: Hardware & Supply Outpost)
    buildBuilding(34, 3, 22, 10, 'Hardware Outpost', [
      { x: 42, y: 12, type: TILE.DOOR_CLOSED },
      { x: 38, y: 3, type: TILE.WINDOW },
      { x: 50, y: 3, type: TILE.WINDOW }
    ]);
    placeTile(36, 5, TILE.LOCKER);
    placeTile(37, 5, TILE.LOCKER);
    placeTile(48, 5, TILE.LOCKER);
    placeTile(52, 5, TILE.LOCKER);

    // Build House 3 (South-West: Emergency Clinic / Pharmacy)
    buildBuilding(6, 18, 20, 10, 'Clinic', [
      { x: 15, y: 18, type: TILE.DOOR_CLOSED },
      { x: 10, y: 27, type: TILE.WINDOW },
      { x: 22, y: 27, type: TILE.WINDOW }
    ]);
    placeTile(8, 20, TILE.BED);
    placeTile(9, 20, TILE.BED);
    placeTile(22, 20, TILE.LOCKER);
    placeTile(23, 20, TILE.LOCKER);

    // Build Shed / Survivor Bunker (South-East)
    buildBuilding(40, 18, 16, 9, 'Storage Shed', [
      { x: 40, y: 22, type: TILE.DOOR_CLOSED },
      { x: 54, y: 22, type: TILE.WINDOW }
    ]);
    placeTile(52, 20, TILE.LOCKER);
    placeTile(53, 20, TILE.LOCKER);

    // Scatter Trees and Rubble in the wild areas
    const treeCoords = [
      [2, 2], [28, 4], [30, 7], [32, 2], [2, 16], [30, 20], [33, 25],
      [31, 28], [58, 16], [60, 24], [59, 28], [28, 16], [3, 28]
    ];
    treeCoords.forEach(([tx, ty]) => {
      if (isInside(tx, ty) && state.map[ty][tx] === TILE.GRASS) {
        state.map[ty][tx] = TILE.TREE;
      }
    });

    // Populate Initial Loot
    spawnFloorItem(5, 5, 'rag');
    spawnFloorItem(6, 4, 'pocket_knife');
    spawnFloorItem(18, 5, 'canned_beans');
    spawnFloorItem(19, 5, 'clean_water');

    spawnFloorItem(36, 6, 'pipe');
    spawnFloorItem(37, 6, 'nails');
    spawnFloorItem(48, 6, 'crowbar');
    spawnFloorItem(52, 6, 'flashlight');

    spawnFloorItem(22, 21, 'bandage');
    spawnFloorItem(23, 21, 'painkillers');
    spawnFloorItem(22, 22, 'clean_water');

    spawnFloorItem(52, 21, 'baseball_bat');
    spawnFloorItem(53, 21, 'energy_bar');

    // Scatter heavy sticks near trees
    treeCoords.forEach(([tx, ty]) => {
      if (Math.random() > 0.4) {
        spawnFloorItem(tx + 1, ty, 'heavy_stick');
      }
    });

    // Player starting position in living room of House 1
    state.player.x = 10;
    state.player.y = 8;
    // Initial survivor starting inventory
    state.player.inventory = [
      createItem('pocket_knife'),
      createItem('bandage'),
      createItem('clean_water'),
      createItem('energy_bar')
    ];
    state.player.wielded = state.player.inventory[0]; // Wield knife

    // Spawn Zombies
    spawnMonster(20, roadY + 1, 'zombie');
    spawnMonster(40, roadY, 'zombie');
    spawnMonster(45, roadY + 1, 'tough_zombie');
    spawnMonster(26, 22, 'crawler');
    spawnMonster(50, 24, 'feral');
    spawnMonster(14, 23, 'zombie');

    computeFOV();
  }

  function buildBuilding(x, y, w, h, name, doorsAndWindows) {
    for (let cy = y; cy < y + h; cy++) {
      for (let cx = x; cx < x + w; cx++) {
        if (cx === x || cx === x + w - 1 || cy === y || cy === y + h - 1) {
          state.map[cy][cx] = TILE.WALL;
        } else {
          state.map[cy][cx] = TILE.FLOOR;
        }
      }
    }
    if (doorsAndWindows) {
      doorsAndWindows.forEach(dw => {
        state.map[dw.y][dw.x] = dw.type;
      });
    }
  }

  function placeTile(x, y, type) {
    if (isInside(x, y)) {
      state.map[y][x] = type;
    }
  }

  function isInside(x, y) {
    return x >= 0 && x < MAP_WIDTH && y >= 0 && y < MAP_HEIGHT;
  }

  function spawnFloorItem(x, y, itemId) {
    const item = createItem(itemId);
    if (!item || !isInside(x, y)) return;
    const key = `${x},${y}`;
    if (!state.itemsOnFloor[key]) {
      state.itemsOnFloor[key] = [];
    }
    state.itemsOnFloor[key].push(item);
  }

  // --- MONSTERS ---
  const MONSTER_TYPES = {
    zombie: {
      name: 'Zombie',
      symbol: 'Z',
      color: '#e06c75',
      hp: 24,
      damage: 7,
      speed: 70,
      exp: 10,
      groanChance: 0.15
    },
    crawler: {
      name: 'Zombie Crawler',
      symbol: 'z',
      color: '#d19a66',
      hp: 14,
      damage: 5,
      speed: 55,
      exp: 6,
      groanChance: 0.1
    },
    tough_zombie: {
      name: 'Tough Zombie',
      symbol: 'Z',
      color: '#f85149',
      hp: 42,
      damage: 13,
      speed: 75,
      exp: 20,
      groanChance: 0.25
    },
    feral: {
      name: 'Feral Stalker',
      symbol: 'F',
      color: '#c678dd',
      hp: 20,
      damage: 9,
      speed: 105,
      exp: 18,
      groanChance: 0.05
    }
  };

  function spawnMonster(x, y, typeKey) {
    const proto = MONSTER_TYPES[typeKey];
    if (!proto || !isInside(x, y)) return;
    state.monsters.push({
      id: 'm_' + Math.random().toString(36).substr(2, 9),
      type: typeKey,
      name: proto.name,
      symbol: proto.symbol,
      color: proto.color,
      x: x,
      y: y,
      hp: proto.hp,
      maxHp: proto.hp,
      damage: proto.damage,
      speed: proto.speed,
      alerted: false,
      targetPos: null
    });
  }

  // --- FIELD OF VIEW (Raycasting Shadowcaster) ---
  function computeFOV() {
    for (let y = 0; y < MAP_HEIGHT; y++) {
      for (let x = 0; x < MAP_WIDTH; x++) {
        state.visible[y][x] = false;
      }
    }

    // Flashlight or daylight check
    let radius = 10;
    const isNight = state.timeMinutes >= 20 * 60 || state.timeMinutes < 6 * 60;
    if (isNight) {
      radius = hasItemType('flashlight') ? 7 : 3;
    } else {
      if (hasItemType('flashlight')) radius += 3;
    }

    const px = state.player.x;
    const py = state.player.y;
    state.visible[py][px] = true;
    state.explored[py][px] = true;

    // Cast 360 rays
    const numRays = 240;
    for (let i = 0; i < numRays; i++) {
      const angle = (i * 2 * Math.PI) / numRays;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);

      for (let d = 1; d <= radius; d++) {
        const cx = Math.round(px + cos * d);
        const cy = Math.round(py + sin * d);

        if (!isInside(cx, cy)) break;

        state.visible[cy][cx] = true;
        state.explored[cy][cx] = true;

        const tileChar = state.map[cy][cx];
        const info = TILE_INFO[tileChar] || { trans: true };
        if (!info.trans) {
          break; // Wall blocks view
        }
      }
    }
  }

  function hasItemType(id) {
    return state.player.inventory.some(it => it.id === id);
  }

  // --- COMBAT & DAMAGE ---
  const LIMB_KEYS = ['head', 'torso', 'larm', 'rarm', 'lleg', 'rleg'];
  const LIMB_WEIGHTS = [0.15, 0.40, 0.12, 0.12, 0.10, 0.10]; // Torso is hit most often

  function playerAttack(monster, isReach = false) {
    const w = state.player.wielded;
    const weaponName = w ? w.name : 'bare fists';
    const baseDamage = w ? (w.bash + w.cut + w.pierce) : 3;

    // Damage variance
    const roll = Math.floor(Math.random() * 5) - 2;
    const isCrit = Math.random() < 0.2;
    const dmgMultiplier = isCrit ? 1.6 : 1.0;
    const damageDealt = Math.max(1, Math.round((baseDamage + roll) * dmgMultiplier));

    monster.hp -= damageDealt;
    sounds.playHit(isCrit);
    makeNoise(12);

    if (isCrit) {
      logMessage(`CRITICAL HIT! You strike the ${monster.name} with your ${weaponName} for ${damageDealt} damage!`, 'log-combat');
    } else {
      logMessage(`You hit the ${monster.name} with your ${weaponName} for ${damageDealt} damage.`, 'log-combat');
    }

    // Stamina cost
    const staminaCost = w ? Math.max(5, Math.round(w.weight * 4)) : 4;
    drainStamina(staminaCost);

    if (monster.hp <= 0) {
      logMessage(`The ${monster.name} collapses into a heap of rotting flesh!`, 'log-pickup');
      // Spawn corpse/loot
      spawnFloorItem(monster.x, monster.y, 'rag');
      if (Math.random() > 0.6) spawnFloorItem(monster.x, monster.y, 'scrap_metal');
      state.monsters = state.monsters.filter(m => m.id !== monster.id);
    } else {
      monster.alerted = true;
      monster.targetPos = { x: state.player.x, y: state.player.y };
    }
  }

  function monsterAttack(monster) {
    // Choose limb
    const r = Math.random();
    let acc = 0;
    let targetLimb = 'torso';
    for (let i = 0; i < LIMB_KEYS.length; i++) {
      acc += LIMB_WEIGHTS[i];
      if (r <= acc) {
        targetLimb = LIMB_KEYS[i];
        break;
      }
    }

    const roll = Math.floor(Math.random() * 4) - 1;
    const dmg = Math.max(1, monster.damage + roll);
    const limb = state.player.limbs[targetLimb];

    limb.hp = Math.max(0, limb.hp - dmg);
    state.player.pain = Math.min(100, state.player.pain + Math.round(dmg * 1.5));
    sounds.playHit(true);

    logMessage(`The ${monster.name} bites your ${targetLimb.toUpperCase()} for ${dmg} damage!`, 'log-combat');

    if (state.player.limbs.head.hp <= 0 || state.player.limbs.torso.hp <= 0) {
      handleGameOver(`Killed by ${monster.name}`);
    }
  }

  // --- TURN SYSTEM & SIMULATION ---
  function advanceTurn(energyCost = 100) {
    state.turn++;
    state.timeMinutes += 1; // 1 minute per standard turn

    // Noise decays
    if (state.noiseLevel > 0) {
      state.noiseLevel = Math.max(0, state.noiseLevel - 5);
    }

    // Vitals natural consumption
    if (state.turn % 15 === 0) {
      state.player.thirst = Math.max(0, state.player.thirst - 1);
      state.player.hunger = Math.max(0, state.player.hunger - 1);
    }

    // Stamina recovery when walking/resting
    if (state.player.mode === 'WALK') {
      state.player.stamina = Math.min(state.player.maxStamina, state.player.stamina + 4);
    }

    // Pain decay
    if (state.player.pain > 0 && state.turn % 10 === 0) {
      state.player.pain = Math.max(0, state.player.pain - 1);
    }

    // AI Tick
    monstersTurn();

    // Check FOV
    computeFOV();
    updateUI();
    render();
  }

  function makeNoise(amount) {
    state.noiseLevel = Math.min(100, state.noiseLevel + amount);
    // Alert zombies within distance
    const hearingDist = Math.round(amount * 0.7);
    state.monsters.forEach(m => {
      const dist = Math.hypot(m.x - state.player.x, m.y - state.player.y);
      if (dist <= hearingDist) {
        m.alerted = true;
        m.targetPos = { x: state.player.x, y: state.player.y };
      }
    });
  }

  function monstersTurn() {
    state.monsters.forEach(m => {
      // Check line of sight to player
      const dist = Math.hypot(m.x - state.player.x, m.y - state.player.y);
      const isVisible = state.visible[m.y] && state.visible[m.y][m.x];

      if (isVisible && dist <= 12) {
        m.alerted = true;
        m.targetPos = { x: state.player.x, y: state.player.y };
      }

      if (!m.alerted) {
        // Occasional ambient wander
        if (Math.random() < 0.15) {
          const rx = m.x + (Math.floor(Math.random() * 3) - 1);
          const ry = m.y + (Math.floor(Math.random() * 3) - 1);
          if (canMoveTo(rx, ry)) {
            m.x = rx;
            m.y = ry;
          }
        }
        return;
      }

      // If adjacent to player, attack!
      if (Math.abs(m.x - state.player.x) <= 1 && Math.abs(m.y - state.player.y) <= 1) {
        monsterAttack(m);
        return;
      }

      // Move toward target
      if (m.targetPos) {
        const dx = Math.sign(m.targetPos.x - m.x);
        const dy = Math.sign(m.targetPos.y - m.y);

        let nextX = m.x + dx;
        let nextY = m.y + dy;

        if (canMoveTo(nextX, nextY) && !isMonsterAt(nextX, nextY)) {
          m.x = nextX;
          m.y = nextY;
        } else if (canMoveTo(nextX, m.y) && !isMonsterAt(nextX, m.y)) {
          m.x = nextX;
        } else if (canMoveTo(m.x, nextY) && !isMonsterAt(m.x, nextY)) {
          m.y = nextY;
        }

        // Groan occasionally when chasing
        const proto = MONSTER_TYPES[m.type];
        if (proto && Math.random() < proto.groanChance) {
          sounds.playZombieGroan();
          logMessage(`You hear the hideous groan of a ${m.name}!`, 'log-ambient');
        }
      }
    });
  }

  function canMoveTo(x, y) {
    if (!isInside(x, y)) return false;
    const tile = state.map[y][x];
    const info = TILE_INFO[tile];
    return info && info.pass;
  }

  function isMonsterAt(x, y) {
    return state.monsters.some(m => m.x === x && m.y === y);
  }

  function getMonsterAt(x, y) {
    return state.monsters.find(m => m.x === x && m.y === y);
  }

  function drainStamina(amt) {
    state.player.stamina = Math.max(0, state.player.stamina - amt);
  }

  // --- PLAYER MOVEMENT & ACTIONS ---
  function movePlayer(dx, dy) {
    const nx = state.player.x + dx;
    const ny = state.player.y + dy;

    if (!isInside(nx, ny)) return;

    // Check if monster is at target tile -> melee bump attack!
    const monster = getMonsterAt(nx, ny);
    if (monster) {
      playerAttack(monster);
      advanceTurn(100);
      return;
    }

    // Closed door? Auto bump prompt or message
    if (state.map[ny][nx] === TILE.DOOR_CLOSED) {
      logMessage(`The door is closed. Press 'o' to open it, or 's' to smash it!`, 'log-warn');
      return;
    }

    // Window? Prompt
    if (state.map[ny][nx] === TILE.WINDOW) {
      logMessage(`A pane of glass blocks your way. Press 's' to smash it open.`, 'log-warn');
      return;
    }

    if (!canMoveTo(nx, ny)) {
      const tileName = (TILE_INFO[state.map[ny][nx]] || {}).name || 'obstacle';
      logMessage(`You bump into the ${tileName}.`, 'log-ambient');
      return;
    }

    // Step into tile
    state.player.x = nx;
    state.player.y = ny;

    sounds.playStep();

    const isRunning = state.player.mode === 'RUN';
    if (isRunning) {
      drainStamina(6);
      makeNoise(9);
    } else {
      makeNoise(2);
    }

    // Check for ground items
    const key = `${nx},${ny}`;
    if (state.itemsOnFloor[key] && state.itemsOnFloor[key].length > 0) {
      const count = state.itemsOnFloor[key].length;
      const names = state.itemsOnFloor[key].map(i => i.name).join(', ');
      logMessage(`You see here: ${names} (Press 'g' to pick up)`, 'log-pickup');
    }

    advanceTurn(isRunning ? 60 : 100);
  }

  // Spear 2-tile reach attack
  function tryReachAttack(dirKey) {
    const dir = DIRS[dirKey];
    if (!dir) return;

    const tx = state.player.x + dir.x * 2;
    const ty = state.player.y + dir.y * 2;

    const monster = getMonsterAt(tx, ty);
    if (monster) {
      logMessage(`You thrust your spear through the distance!`, 'log-combat');
      playerAttack(monster, true);
      advanceTurn(110);
    } else {
      logMessage(`Nothing to reach in that direction.`, 'log-info');
    }
  }

  // Directional Action Prompts (Open, Close, Smash, Examine)
  function promptDirection(actionName, callback) {
    state.activePrompt = {
      action: actionName,
      callback: callback
    };
    const el = document.getElementById('floating-prompt');
    el.textContent = `${actionName.toUpperCase()} which direction? [WASD / Arrows / Numpad / ESC to cancel]`;
    el.classList.remove('hidden');
  }

  function handleDirectionInput(dx, dy) {
    const prompt = state.activePrompt;
    closeDirectionPrompt();
    if (prompt && prompt.callback) {
      prompt.callback(dx, dy);
    }
  }

  function closeDirectionPrompt() {
    state.activePrompt = null;
    const el = document.getElementById('floating-prompt');
    el.classList.add('hidden');
  }

  // Actions
  function actionOpenDoor(dx, dy) {
    const tx = state.player.x + dx;
    const ty = state.player.y + dy;
    if (state.map[ty][tx] === TILE.DOOR_CLOSED) {
      state.map[ty][tx] = TILE.DOOR_OPEN;
      sounds.playUse();
      makeNoise(4);
      logMessage(`You carefully turn the knob and open the door.`, 'log-info');
      advanceTurn(80);
    } else {
      logMessage(`There is no closed door to open there.`, 'log-warn');
    }
  }

  function actionCloseDoor(dx, dy) {
    const tx = state.player.x + dx;
    const ty = state.player.y + dy;
    if (state.map[ty][tx] === TILE.DOOR_OPEN) {
      state.map[ty][tx] = TILE.DOOR_CLOSED;
      sounds.playUse();
      makeNoise(4);
      logMessage(`You shut the door.`, 'log-info');
      advanceTurn(80);
    } else {
      logMessage(`There is no open door to close there.`, 'log-warn');
    }
  }

  function actionSmash(dx, dy) {
    const tx = state.player.x + dx;
    const ty = state.player.y + dy;
    const current = state.map[ty][tx];

    sounds.playSmash();
    makeNoise(32);
    drainStamina(15);

    if (current === TILE.WINDOW) {
      state.map[ty][tx] = TILE.RUBBLE;
      spawnFloorItem(tx, ty, 'scrap_metal');
      logMessage(`CRASH! You smash the glass window into pieces!`, 'log-combat');
    } else if (current === TILE.DOOR_CLOSED) {
      state.map[ty][tx] = TILE.RUBBLE;
      spawnFloorItem(tx, ty, 'heavy_stick');
      logMessage(`WHAM! You batter the wooden door down into splinters!`, 'log-combat');
    } else if (current === TILE.LOCKER) {
      state.map[ty][tx] = TILE.RUBBLE;
      spawnFloorItem(tx, ty, 'scrap_metal');
      spawnFloorItem(tx, ty, 'pipe');
      logMessage(`CLANG! You tear the metal locker apart, retrieving salvageable steel!`, 'log-combat');
    } else if (current === TILE.TREE) {
      spawnFloorItem(tx, ty, 'heavy_stick');
      logMessage(`You break off a sturdy heavy branch from the tree.`, 'log-pickup');
    } else {
      logMessage(`You strike the ${TILE_INFO[current].name}, but nothing breaks.`, 'log-info');
    }

    advanceTurn(140);
  }

  function actionExamine(dx, dy) {
    const tx = state.player.x + dx;
    const ty = state.player.y + dy;
    const tile = state.map[ty][tx];
    const key = `${tx},${ty}`;
    const items = state.itemsOnFloor[key] || [];

    if (tile === TILE.CAR) {
      sounds.playPickup();
      logMessage(`You pop the car trunk: scavenged clean water and an iron pipe!`, 'log-pickup');
      spawnFloorItem(state.player.x, state.player.y, 'clean_water');
      spawnFloorItem(state.player.x, state.player.y, 'pipe');
      state.map[ty][tx] = TILE.RUBBLE; // Marked as looted
      advanceTurn(100);
      return;
    }

    if (tile === TILE.BED) {
      sounds.playUse();
      logMessage(`You tear apart the bedding and tear out several clean cotton rags!`, 'log-pickup');
      spawnFloorItem(state.player.x, state.player.y, 'rag');
      spawnFloorItem(state.player.x, state.player.y, 'rag');
      state.map[ty][tx] = TILE.RUBBLE;
      advanceTurn(100);
      return;
    }

    if (tile === TILE.COUNTER) {
      sounds.playPickup();
      logMessage(`You rummage through the cupboards: found canned food!`, 'log-pickup');
      spawnFloorItem(state.player.x, state.player.y, 'canned_beans');
      state.map[ty][tx] = TILE.RUBBLE;
      advanceTurn(100);
      return;
    }

    if (items.length > 0) {
      const names = items.map(i => i.name).join(', ');
      logMessage(`Items resting here: ${names}`, 'log-info');
    } else {
      logMessage(`You examine the ${TILE_INFO[tile].name}. Nothing unusual.`, 'log-info');
    }
  }

  function actionPickup() {
    const key = `${state.player.x},${state.player.y}`;
    const items = state.itemsOnFloor[key];
    if (!items || items.length === 0) {
      logMessage(`There is nothing here to pick up.`, 'log-info');
      return;
    }

    // Pick up top item
    const item = items.pop();
    state.player.inventory.push(item);
    sounds.playPickup();
    logMessage(`Picked up ${item.name}.`, 'log-pickup');

    if (items.length === 0) {
      delete state.itemsOnFloor[key];
    }
    advanceTurn(50);
  }

  // --- MODAL DIALOGS (Inventory, Crafting, Help) ---
  const modal = {
    isOpen: false,
    type: null,
    backdrop: null,
    title: null,
    body: null,
    hint: null
  };

  function initModals() {
    modal.backdrop = document.getElementById('modal-backdrop');
    modal.title = document.getElementById('modal-title');
    modal.body = document.getElementById('modal-body');
    modal.hint = document.getElementById('modal-hint');

    document.getElementById('modal-close-btn').addEventListener('click', closeModal);
    modal.backdrop.addEventListener('click', (e) => {
      if (e.target === modal.backdrop) closeModal();
    });
  }

  function openModal(title, hintText, contentHtml) {
    modal.isOpen = true;
    modal.title.textContent = title;
    modal.hint.textContent = hintText;
    modal.body.innerHTML = contentHtml;
    modal.backdrop.classList.remove('hidden');
  }

  function closeModal() {
    modal.isOpen = false;
    modal.type = null;
    modal.backdrop.classList.add('hidden');
    render();
  }

  function showInventoryModal(mode = 'all') {
    modal.type = 'inventory_' + mode;
    const inv = state.player.inventory;

    if (inv.length === 0) {
      openModal('INVENTORY', 'Press ESC to close', '<div class="item-meta">Your inventory is completely empty.</div>');
      return;
    }

    let html = '<div class="inventory-list">';
    inv.forEach((item, idx) => {
      const keyLetter = String.fromCharCode(97 + idx); // a, b, c...
      const isWielded = state.player.wielded === item ? ' [WIELDED]' : '';
      html += `
        <div class="item-list-row" data-index="${idx}">
          <span class="item-key">[${keyLetter}]</span>
          <span class="item-name">${item.name}${isWielded}</span>
          <span class="item-meta">${item.volume}L | ${item.weight}kg | ${item.type}</span>
        </div>
      `;
    });
    html += '</div>';

    let hint = 'Press [key] to use/equip, or [d] + [key] to drop';
    if (mode === 'wield') hint = 'Select item to WIELD as weapon';
    if (mode === 'apply') hint = 'Select item to APPLY/EAT/DRINK';
    if (mode === 'drop') hint = 'Select item to DROP onto the ground';

    openModal('INVENTORY (Capacity: ' + getCurrentVolume().toFixed(1) + '/' + state.player.maxVolume + 'L)', hint, html);

    // Click handler for rows
    modal.body.querySelectorAll('.item-list-row').forEach(row => {
      row.addEventListener('click', () => {
        const idx = parseInt(row.dataset.index, 10);
        handleInventoryAction(idx, mode);
      });
    });
  }

  function handleInventoryAction(idx, mode) {
    const item = state.player.inventory[idx];
    if (!item) return;

    if (mode === 'drop') {
      dropItem(idx);
      closeModal();
      return;
    }

    if (mode === 'wield' || item.type === 'weapon') {
      state.player.wielded = item;
      sounds.playPickup();
      logMessage(`You wield the ${item.name}.`, 'log-info');
      closeModal();
      advanceTurn(50);
      return;
    }

    if (item.type === 'food' || item.type === 'medical') {
      applyItem(idx);
      closeModal();
      return;
    }

    // Default inspection
    logMessage(`${item.name}: ${item.desc}`, 'log-info');
    closeModal();
  }

  function dropItem(idx) {
    const item = state.player.inventory.splice(idx, 1)[0];
    if (state.player.wielded === item) {
      state.player.wielded = null;
    }
    spawnFloorItem(state.player.x, state.player.y, item.id);
    sounds.playPickup();
    logMessage(`Dropped ${item.name} onto the ground.`, 'log-info');
    advanceTurn(40);
  }

  function applyItem(idx) {
    const item = state.player.inventory[idx];
    sounds.playUse();

    if (item.healAmount) {
      // Find most injured limb
      let worstLimb = null;
      let minRatio = 1.0;
      LIMB_KEYS.forEach(k => {
        const l = state.player.limbs[k];
        const ratio = l.hp / l.max;
        if (ratio < minRatio) {
          minRatio = ratio;
          worstLimb = k;
        }
      });

      if (worstLimb && minRatio < 1.0) {
        state.player.limbs[worstLimb].hp = Math.min(
          state.player.limbs[worstLimb].max,
          state.player.limbs[worstLimb].hp + item.healAmount
        );
        logMessage(`Applied ${item.name} to your wounded ${worstLimb.toUpperCase()} (+${item.healAmount} HP).`, 'log-pickup');
      } else {
        logMessage(`You apply the ${item.name}. You feel refreshed.`, 'log-info');
      }

      state.player.inventory.splice(idx, 1);
    } else if (item.painRelief) {
      state.player.pain = Math.max(0, state.player.pain - item.painRelief);
      logMessage(`Swallowed ${item.name}. Pain recedes significantly (-${item.painRelief} pain).`, 'log-pickup');
      state.player.inventory.splice(idx, 1);
    } else if (item.hungerRelief || item.thirstRelief) {
      if (item.hungerRelief) {
        state.player.hunger = Math.min(100, state.player.hunger + item.hungerRelief);
      }
      if (item.thirstRelief) {
        state.player.thirst = Math.min(100, state.player.thirst + item.thirstRelief);
      }
      if (item.staminaRelief) {
        state.player.stamina = Math.min(state.player.maxStamina, state.player.stamina + item.staminaRelief);
      }
      logMessage(`Consumed ${item.name}. Satisfying!`, 'log-pickup');
      state.player.inventory.splice(idx, 1);
    }

    advanceTurn(80);
  }

  function showCraftingModal() {
    modal.type = 'crafting';
    let html = '<div class="recipes-container">';

    RECIPES.forEach((rec, idx) => {
      const keyLetter = String.fromCharCode(97 + idx);
      const canCraft = hasIngredients(rec.inputs);
      const craftClass = canCraft ? 'craftable' : 'locked';

      let reqText = rec.inputs.map(req => {
        const owned = countItemInInventory(req.id);
        const color = owned >= req.count ? '#3fb950' : '#f85149';
        return `<span style="color:${color}">${req.id} (${owned}/${req.count})</span>`;
      }).join(', ');

      html += `
        <div class="recipe-card ${craftClass}" data-recipe="${idx}">
          <div class="recipe-title">
            <span>[${keyLetter}] ${rec.name}</span>
            <span style="font-size:11px">${canCraft ? 'READY TO CRAFT' : 'MISSING ITEMS'}</span>
          </div>
          <div class="item-meta" style="margin-top:2px">${rec.desc}</div>
          <div class="recipe-reqs">Requires: ${reqText}</div>
        </div>
      `;
    });
    html += '</div>';

    openModal('SURVIVAL CRAFTING [&]', 'Press [key] or click recipe to craft item', html);

    modal.body.querySelectorAll('.recipe-card.craftable').forEach(card => {
      card.addEventListener('click', () => {
        const idx = parseInt(card.dataset.recipe, 10);
        executeCraft(RECIPES[idx]);
      });
    });
  }

  function hasIngredients(inputs) {
    return inputs.every(req => countItemInInventory(req.id) >= req.count);
  }

  function countItemInInventory(itemId) {
    return state.player.inventory.filter(i => i.id === itemId).length;
  }

  function executeCraft(recipe) {
    if (!hasIngredients(recipe.inputs)) {
      logMessage(`You lack the materials required to craft ${recipe.name}.`, 'log-warn');
      return;
    }

    // Consume ingredients
    recipe.inputs.forEach(req => {
      for (let c = 0; c < req.count; c++) {
        const idx = state.player.inventory.findIndex(i => i.id === req.id);
        if (idx !== -1) {
          state.player.inventory.splice(idx, 1);
        }
      }
    });

    const count = recipe.resultCount || 1;
    for (let i = 0; i < count; i++) {
      state.player.inventory.push(createItem(recipe.resultId));
    }

    sounds.playCraft();
    logMessage(`Successfully crafted: ${recipe.name}!`, 'log-craft');
    closeModal();
    advanceTurn(200);
  }

  function showHelpModal() {
    modal.type = 'help';
    const html = `
      <div style="font-size:12px; line-height:1.6; display:flex; flex-direction:column; gap:8px;">
        <p><strong style="color:var(--accent-red)">Welcome to Cataclysm: Zero Hour</strong>, a gritty turn-based post-apocalyptic survival roguelike inspired by CDDA.</p>
        
        <div><strong style="color:var(--accent-yellow)">MOVEMENT & TACTICS:</strong></div>
        <ul style="margin-left: 20px; list-style-type: square;">
          <li><strong>WASD / Arrow Keys:</strong> Move & bump-attack monsters.</li>
          <li><strong>Numpad (1-9) or Vi-keys (HJKL, YUBN):</strong> 8-directional diagonal movement!</li>
          <li><strong>R or ["]:</strong> Toggle RUN mode (twice as fast, drains stamina and creates noise).</li>
          <li><strong>[.] or Space:</strong> Rest / Wait 1 turn (regains stamina).</li>
        </ul>

        <div><strong style="color:var(--accent-cyan)">SURVIVAL ACTIONS:</strong></div>
        <ul style="margin-left: 20px; list-style-type: square;">
          <li><kbd>e</kbd> <strong>Examine:</strong> Scavenge car trunks, search beds, loot cupboards, check foliage.</li>
          <li><kbd>s</kbd> <strong>Smash:</strong> Demolish windows, doors, and lockers for raw metal, pipes, and wood.</li>
          <li><kbd>o</kbd> / <kbd>c</kbd> <strong>Doors:</strong> Open and close doors to block zombie vision and create barriers.</li>
          <li><kbd>g</kbd> <strong>Grab:</strong> Pick up items from the current tile.</li>
          <li><kbd>d</kbd> <strong>Drop:</strong> Drop unwanted inventory items.</li>
          <li><kbd>w</kbd> <strong>Wield:</strong> Equip weapons (Knives, Pipes, Bats, Spears).</li>
          <li><kbd>a</kbd> <strong>Apply:</strong> Bandage bleeding limbs, take painkillers, eat and drink.</li>
          <li><kbd>&amp;</kbd> <strong>Craft:</strong> Forge improvised weapons (Spears, Clubs, Bandages).</li>
        </ul>

        <div><strong style="color:var(--accent-green)">KEY CDDA TIPS:</strong></div>
        <p>1. <strong>Sound attracts the horde:</strong> Smashing windows and running makes loud noise. Zombies will track you down.</p>
        <p>2. <strong>Reach Weapon:</strong> If wielding a <em>Makeshift Spear</em>, you can strike monsters 2 tiles away!</p>
        <p>3. <strong>Manage your limbs:</strong> If your Head or Torso reaches 0 HP, you die. Use bandages promptly.</p>
      </div>
    `;
    openModal('SURVIVOR SURVIVAL GUIDE [?]', 'Press ESC to return to game', html);
  }

  function handleGameOver(cause) {
    const html = `
      <div style="text-align:center; padding: 20px;">
        <h1 style="color:var(--accent-red); margin-bottom:15px; font-size:24px;">YOU HAVE DIED</h1>
        <p style="margin-bottom:10px;">${cause}</p>
        <p style="color:var(--text-dim); margin-bottom:20px;">Survived for ${state.turn} turns (${Math.floor(state.timeMinutes / 60)} hours).</p>
        <button id="restart-btn" style="background:var(--accent-red); color:#fff; border:none; padding:8px 20px; font-weight:bold; cursor:pointer; font-family:inherit;">RESTART NEW LIFE</button>
      </div>
    `;
    openModal('GAME OVER', 'The Cataclysm claims another soul', html);
    document.getElementById('restart-btn').addEventListener('click', () => {
      closeModal();
      initMap();
      logMessage(`A new survivor awakes amidst the ruins. Stay alive.`, 'log-craft');
      updateUI();
      render();
    });
  }

  // --- UI UPDATES ---
  function updateUI() {
    // Time & Date
    const hours = Math.floor(state.timeMinutes / 60) % 24;
    const mins = state.timeMinutes % 60;
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayH = (hours % 12) || 12;
    const padM = mins < 10 ? '0' + mins : mins;
    document.getElementById('date-time-display').textContent = `Day ${state.day}, ${displayH}:${padM} ${ampm} [Spring]`;

    // Limb health bars
    LIMB_KEYS.forEach(k => {
      const el = document.getElementById(`limb-${k}`);
      if (el) {
        const l = state.player.limbs[k];
        const ratio = l.hp / l.max;
        const totalPipes = 5;
        const activePipes = Math.ceil(ratio * totalPipes);
        let barText = '|'.repeat(activePipes) + '.'.repeat(totalPipes - activePipes);
        el.textContent = barText;

        el.className = 'hp-bar ' + (ratio > 0.6 ? 'good' : (ratio > 0.25 ? 'warn' : 'crit'));
      }
    });

    // Stamina
    const stamEl = document.getElementById('vital-stamina');
    const stamRatio = state.player.stamina / state.player.maxStamina;
    const stamPipes = Math.ceil(stamRatio * 10);
    stamEl.textContent = '|'.repeat(stamPipes) + '.'.repeat(10 - stamPipes);
    stamEl.className = 'hp-bar ' + (stamRatio > 0.5 ? 'good' : (stamRatio > 0.2 ? 'warn' : 'crit'));

    // Pain
    const painEl = document.getElementById('vital-pain');
    painEl.textContent = state.player.pain === 0 ? 'None (0)' : `Pain (${state.player.pain})`;
    painEl.className = state.player.pain === 0 ? 'val-good' : (state.player.pain < 40 ? 'val-warn' : 'val-danger');

    // Hunger & Thirst
    const hEl = document.getElementById('vital-hunger');
    hEl.textContent = state.player.hunger > 60 ? 'Full' : (state.player.hunger > 30 ? 'Hungry' : 'Starving');
    hEl.className = state.player.hunger > 60 ? 'val-good' : (state.player.hunger > 30 ? 'val-warn' : 'val-danger');

    const tEl = document.getElementById('vital-thirst');
    tEl.textContent = state.player.thirst > 60 ? 'Hydrated' : (state.player.thirst > 30 ? 'Thirsty' : 'Parched');
    tEl.className = state.player.thirst > 60 ? 'val-good' : (state.player.thirst > 30 ? 'val-warn' : 'val-danger');

    // Mode
    const modeEl = document.getElementById('vital-mode');
    modeEl.textContent = `${state.player.mode} ["]`;
    modeEl.className = state.player.mode === 'RUN' ? 'val-danger' : 'val-highlight';

    // Speed calculation
    const painPenalty = Math.floor(state.player.pain * 0.4);
    const runBonus = state.player.mode === 'RUN' ? 40 : 0;
    const currentSpeed = Math.max(30, 100 + runBonus - painPenalty);
    document.getElementById('vital-speed').textContent = currentSpeed;

    // Loadout
    const wieldedName = state.player.wielded ? state.player.wielded.name : 'Fists';
    document.getElementById('wielded-weapon').textContent = wieldedName;
    document.getElementById('vol-display').textContent = `${getCurrentVolume().toFixed(1)} / ${state.player.maxVolume.toFixed(1)} L`;
    document.getElementById('wt-display').textContent = `${getCurrentWeight().toFixed(1)} / ${state.player.maxWeight.toFixed(1)} kg`;

    // Noise indicator
    const noiseSpan = document.querySelector('.noise-val');
    noiseSpan.textContent = state.noiseLevel;

    // Threat detection
    const visibleMonsters = state.monsters.filter(m => state.visible[m.y] && state.visible[m.y][m.x]);
    const threatSpan = document.querySelector('.threat-val');
    if (visibleMonsters.length > 0) {
      threatSpan.textContent = `${visibleMonsters.length} HOSTILE(S)!`;
      threatSpan.className = 'threat-val alert';
    } else {
      threatSpan.textContent = 'None in sight';
      threatSpan.className = 'threat-val';
    }
  }

  function getCurrentVolume() {
    return state.player.inventory.reduce((sum, item) => sum + (item.volume || 0), 0);
  }

  function getCurrentWeight() {
    return state.player.inventory.reduce((sum, item) => sum + (item.weight || 0), 0);
  }

  function logMessage(text, cssClass = 'log-info') {
    const logBox = document.getElementById('message-log');
    const entry = document.createElement('div');
    entry.className = `log-entry ${cssClass}`;
    entry.textContent = `> ${text}`;
    logBox.appendChild(entry);
    logBox.scrollTop = logBox.scrollHeight;
  }

  // --- RENDERING CANVAS ---
  function render() {
    ctx.fillStyle = '#05070a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.font = '16px Consolas, monospace';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';

    const halfTile = TILE_SIZE / 2;

    for (let y = 0; y < MAP_HEIGHT; y++) {
      for (let x = 0; x < MAP_WIDTH; x++) {
        const isSeen = state.visible[y][x];
        const isExplored = state.explored[y][x];

        if (!isExplored) continue; // Unseen fog of war remains pure black

        const px = x * TILE_SIZE + halfTile;
        const py = y * TILE_SIZE + halfTile;

        const tileChar = state.map[y][x];
        const info = TILE_INFO[tileChar] || { char: '?', color: '#555' };

        if (isSeen) {
          ctx.fillStyle = info.color;
        } else {
          // Dim memory color
          ctx.fillStyle = '#1c2128';
        }
        ctx.fillText(info.char, px, py);

        // Render floor items if visible
        const key = `${x},${y}`;
        if (state.itemsOnFloor[key] && state.itemsOnFloor[key].length > 0) {
          const topItem = state.itemsOnFloor[key][state.itemsOnFloor[key].length - 1];
          ctx.fillStyle = isSeen ? topItem.color : '#2d333b';
          ctx.fillText(topItem.symbol, px, py);
        }
      }
    }

    // Render Monsters in visible FOV
    state.monsters.forEach(m => {
      if (state.visible[m.y] && state.visible[m.y][m.x]) {
        const px = m.x * TILE_SIZE + halfTile;
        const py = m.y * TILE_SIZE + halfTile;

        // Health bar indicator above monster
        const hpPercent = m.hp / m.maxHp;
        ctx.fillStyle = '#ff0000';
        ctx.fillRect(px - 7, py - 9, 14, 2);
        ctx.fillStyle = '#00ff00';
        ctx.fillRect(px - 7, py - 9, Math.round(14 * hpPercent), 2);

        ctx.fillStyle = m.color;
        ctx.fillText(m.symbol, px, py);
      }
    });

    // Render Player
    const ppx = state.player.x * TILE_SIZE + halfTile;
    const ppy = state.player.y * TILE_SIZE + halfTile;

    ctx.fillStyle = state.player.mode === 'RUN' ? '#ff7b72' : state.player.color;
    ctx.fillText(state.player.char, ppx, ppy);
  }

  // --- CONTROL SCHEME TOGGLE ---
  function toggleControlScheme() {
    state.controlScheme = state.controlScheme === 'CDDA' ? 'WASD' : 'CDDA';
    updateControlSchemeUI();
    logMessage(`Controls switched to: ${state.controlScheme} mode.`, 'log-craft');
  }

  function updateControlSchemeUI() {
    const btn = document.getElementById('ctrl-mode-btn');
    const keysGrid = document.querySelector('.keys-grid');

    if (state.controlScheme === 'CDDA') {
      if (btn) btn.textContent = '⌨️ Controls: CDDA (Arrows/Numpad) [Tab]';
      if (keysGrid) {
        keysGrid.innerHTML = `
          <span><kbd>w</kbd> Wield</span>
          <span><kbd>a</kbd> Apply/Eat</span>
          <span><kbd>g</kbd> Pick Up</span>
          <span><kbd>d</kbd> Drop</span>
          <span><kbd>e</kbd> Examine</span>
          <span><kbd>s</kbd> Smash</span>
          <span><kbd>o</kbd> Open Door</span>
          <span><kbd>c</kbd> Close Door</span>
          <span><kbd>&amp;</kbd> Craft</span>
          <span><kbd>i</kbd> Inventory</span>
          <span><kbd>.</kbd> Wait</span>
          <span><kbd>"</kbd> Run Mode</span>
        `;
      }
    } else {
      if (btn) btn.textContent = '⌨️ Controls: WASD Gamer [Tab]';
      if (keysGrid) {
        keysGrid.innerHTML = `
          <span><kbd>WASD</kbd> Move</span>
          <span><kbd>q</kbd> Wield</span>
          <span><kbd>t</kbd> Apply/Eat</span>
          <span><kbd>g</kbd> Pick Up</span>
          <span><kbd>z</kbd> Drop</span>
          <span><kbd>e</kbd> Examine</span>
          <span><kbd>f</kbd> Smash</span>
          <span><kbd>o</kbd> Open Door</span>
          <span><kbd>c</kbd> Close Door</span>
          <span><kbd>x</kbd> Craft</span>
          <span><kbd>i</kbd> Inventory</span>
          <span><kbd>r</kbd> Run Mode</span>
        `;
      }
    }
  }

  // --- KEYBOARD CONTROLS ---
  function setupInput() {
    // Mode toggle button click
    const ctrlBtn = document.getElementById('ctrl-mode-btn');
    if (ctrlBtn) {
      ctrlBtn.addEventListener('click', () => {
        sounds.init();
        toggleControlScheme();
      });
    }

    window.addEventListener('keydown', (e) => {
      // Audio resume on first keystroke
      sounds.init();

      // Tab key toggles control schemes anytime
      if (e.key === 'Tab') {
        e.preventDefault();
        toggleControlScheme();
        return;
      }

      // If a modal is open
      if (modal.isOpen) {
        if (e.key === 'Escape') {
          closeModal();
          return;
        }

        // Direct letter hotkey for item selection
        const charCode = e.key.toLowerCase().charCodeAt(0);
        if (charCode >= 97 && charCode <= 122) { // a-z
          const idx = charCode - 97;
          if (modal.type && modal.type.startsWith('inventory')) {
            const mode = modal.type.split('_')[1];
            handleInventoryAction(idx, mode);
          } else if (modal.type === 'crafting') {
            if (RECIPES[idx]) {
              executeCraft(RECIPES[idx]);
            }
          }
        }
        return;
      }

      // If active direction prompt is open (e.g. examining or smashing)
      if (state.activePrompt) {
        if (e.key === 'Escape') {
          closeDirectionPrompt();
          logMessage(`Action canceled.`, 'log-ambient');
          return;
        }

        const key = e.key.toLowerCase();
        let dx = 0, dy = 0;
        if (key === 'arrowup' || key === 'w' || key === '8' || key === 'k') dy = -1;
        else if (key === 'arrowdown' || key === 's' || key === '2' || key === 'j') dy = 1;
        else if (key === 'arrowleft' || key === 'a' || key === '4' || key === 'h') dx = -1;
        else if (key === 'arrowright' || key === 'd' || key === '6' || key === 'l') dx = 1;
        else if (key === '7' || key === 'y') { dx = -1; dy = -1; }
        else if (key === '9' || key === 'u') { dx = 1; dy = -1; }
        else if (key === '1' || key === 'b') { dx = -1; dy = 1; }
        else if (key === '3' || key === 'n') { dx = 1; dy = 1; }

        if (dx !== 0 || dy !== 0) {
          e.preventDefault();
          handleDirectionInput(dx, dy);
        }
        return;
      }

      const key = e.key;
      const lower = key.toLowerCase();

      // --- MOVEMENT ---
      let moveDir = null;

      // Universal Arrow & Numpad & Vi-keys
      if (key === 'ArrowUp' || key === '8') moveDir = { x: 0, y: -1 };
      else if (key === 'ArrowDown' || key === '2') moveDir = { x: 0, y: 1 };
      else if (key === 'ArrowLeft' || key === '4') moveDir = { x: -1, y: 0 };
      else if (key === 'ArrowRight' || key === '6') moveDir = { x: 1, y: 0 };
      else if (key === '7' || key === 'y') moveDir = { x: -1, y: -1 };
      else if (key === '9' || key === 'u') moveDir = { x: 1, y: -1 };
      else if (key === '1' || key === 'b') moveDir = { x: -1, y: 1 };
      else if (key === '3' || key === 'n') moveDir = { x: 1, y: 1 };

      // In WASD scheme: W, A, S, D move
      if (state.controlScheme === 'WASD') {
        if (lower === 'w') moveDir = { x: 0, y: -1 };
        else if (lower === 's') moveDir = { x: 0, y: 1 };
        else if (lower === 'a') moveDir = { x: -1, y: 0 };
        else if (lower === 'd') moveDir = { x: 1, y: 0 };
      }

      if (moveDir) {
        e.preventDefault();
        movePlayer(moveDir.x, moveDir.y);
        return;
      }

      // Rest / Wait 1 turn
      if (key === '.' || key === '5' || key === ' ') {
        e.preventDefault();
        logMessage(`You rest and keep an eye on your surroundings.`, 'log-ambient');
        advanceTurn(80);
        return;
      }

      // --- ACTION COMMANDS BASED ON SCHEME ---
      if (state.controlScheme === 'CDDA') {
        if (lower === 'w') { e.preventDefault(); showInventoryModal('wield'); }
        else if (lower === 'a') { e.preventDefault(); showInventoryModal('apply'); }
        else if (lower === 's') { e.preventDefault(); promptDirection('Smash', (dx, dy) => actionSmash(dx, dy)); }
        else if (lower === 'd') { e.preventDefault(); showInventoryModal('drop'); }
        else if (lower === 'e') { e.preventDefault(); promptDirection('Examine', (dx, dy) => actionExamine(dx, dy)); }
        else if (lower === 'g' || key === ',') { e.preventDefault(); actionPickup(); }
        else if (lower === 'o') { e.preventDefault(); promptDirection('Open Door', (dx, dy) => actionOpenDoor(dx, dy)); }
        else if (lower === 'c') { e.preventDefault(); promptDirection('Close Door', (dx, dy) => actionCloseDoor(dx, dy)); }
        else if (lower === 'i') { e.preventDefault(); showInventoryModal('all'); }
        else if (key === '&' || lower === 'k') { e.preventDefault(); showCraftingModal(); }
        else if (key === '"' || lower === 'r') {
          e.preventDefault();
          state.player.mode = state.player.mode === 'WALK' ? 'RUN' : 'WALK';
          logMessage(`Movement mode switched to: ${state.player.mode}`, 'log-info');
          updateUI();
        }
      } else {
        // WASD Scheme Actions
        if (lower === 'q') { e.preventDefault(); showInventoryModal('wield'); }
        else if (lower === 't') { e.preventDefault(); showInventoryModal('apply'); }
        else if (lower === 'f') { e.preventDefault(); promptDirection('Smash', (dx, dy) => actionSmash(dx, dy)); }
        else if (lower === 'z') { e.preventDefault(); showInventoryModal('drop'); }
        else if (lower === 'e') { e.preventDefault(); promptDirection('Examine', (dx, dy) => actionExamine(dx, dy)); }
        else if (lower === 'g' || key === ',') { e.preventDefault(); actionPickup(); }
        else if (lower === 'o') { e.preventDefault(); promptDirection('Open Door', (dx, dy) => actionOpenDoor(dx, dy)); }
        else if (lower === 'c') { e.preventDefault(); promptDirection('Close Door', (dx, dy) => actionCloseDoor(dx, dy)); }
        else if (lower === 'i') { e.preventDefault(); showInventoryModal('all'); }
        else if (lower === 'x' || key === '&') { e.preventDefault(); showCraftingModal(); }
        else if (lower === 'r' || key === '"') {
          e.preventDefault();
          state.player.mode = state.player.mode === 'WALK' ? 'RUN' : 'WALK';
          logMessage(`Movement mode switched to: ${state.player.mode}`, 'log-info');
          updateUI();
        }
      }

      // Help
      if (key === '?' || key === '/') {
        e.preventDefault();
        showHelpModal();
      }

      // Audio Toggle
      else if (lower === 'm') {
        const on = sounds.toggle();
        document.getElementById('sound-btn').textContent = on ? '🔊 Audio: ON [M]' : '🔈 Audio: OFF [M]';
        logMessage(`Sound effects: ${on ? 'ON' : 'OFF'}`, 'log-ambient');
      }
    });

    document.getElementById('sound-btn').addEventListener('click', () => {
      const on = sounds.toggle();
      document.getElementById('sound-btn').textContent = on ? '🔊 Audio: ON [M]' : '🔈 Audio: OFF [M]';
    });
  }

  // --- INITIALIZATION ---
  window.addEventListener('DOMContentLoaded', () => {
    canvas = document.getElementById('game-canvas');
    canvas.width = MAP_WIDTH * TILE_SIZE;
    canvas.height = MAP_HEIGHT * TILE_SIZE;
    ctx = canvas.getContext('2d');

    initModals();
    setupInput();
    updateControlSchemeUI();
    initMap();

    logMessage(`System online. Cataclysm: Zero Hour initialized.`, 'log-craft');
    logMessage(`You awaken in an abandoned house. You hear distant, unnatural groans...`, 'log-warn');
    logMessage(`Press '?' at any time for tactical survival help.`, 'log-info');

    updateUI();
    render();
  });

})();
