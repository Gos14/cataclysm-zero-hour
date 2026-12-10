// Multi-Map Survival JRPG Engine - Title Screen, Fear & Hunger Limbs, Targetable Skills, Rich World

(function () {
  'use strict';

  const TILE_SIZE = 32;
  const MAP_W = 26;
  const MAP_H = 18;

  // Tile IDs
  const T = {
    VOID: 0,
    GRASS: 1,
    ROAD: 2,
    ROAD_LINE: 3,
    PAVEMENT: 4,
    WOOD_FLOOR: 5,
    WALL: 6,
    ROOF: 7,
    DOOR: 8,
    CRATE: 9,
    CAR: 10,
    TREE: 11,
    BED: 12,
    CITY_WALL: 13,
    CITY_ROOF: 14,
    TILED_FLOOR: 15,
    DUMPSTER: 16,
    HERBS: 17
  };

  // Game Global State
  const game = {
    canvas: null,
    ctx: null,
    state: 'TITLE', // 'TITLE', 'PLAYING', 'GUIDE'
    titleIndex: 0,   // 0: New Game, 1: Continue, 2: Survival Guide
    inBattle: false,
    currentMapId: 'shelter',
    dialog: null,
    inventoryOpen: false,
    invIndex: 0,
    craftingOpen: false,
    craftIndex: 0,
    systemMenuOpen: false,
    systemIndex: 0,
    stepCounter: 0,

    player: {
      x: 12,
      y: 11,
      dir: 'up',
      frame: 0,
      sneaking: false,
      hp: 100,
      maxHp: 100,
      sp: 45,
      maxSp: 45,

      // Fear & Hunger Limb Health System
      limbs: {
        head: { hp: 25, max: 25 },
        torso: { hp: 50, max: 50 },
        larm: { hp: 20, max: 20 },
        rarm: { hp: 20, max: 20 },
        lleg: { hp: 25, max: 25 },
        rleg: { hp: 25, max: 25 }
      },

      // Survival Vitals
      hunger: 90, // 0 - 100
      thirst: 90, // 0 - 100

      wielded: null,
      inventory: [],
      stats: {
        level: 1,
        exp: 0,
        attack: 10,
        defense: 4
      }
    },

    maps: {}
  };

  // Helper for text word-wrapping on canvas (prevents any text overflow!)
  function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + ' ';
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && n > 0) {
        ctx.fillText(line.trim(), x, y);
        line = words[n] + ' ';
        y += lineHeight;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line.trim(), x, y);
  }

  // --- SAVE & LOAD SYSTEM ---
  function saveGame() {
    const data = {
      currentMapId: game.currentMapId,
      player: {
        x: game.player.x,
        y: game.player.y,
        dir: game.player.dir,
        hp: game.player.hp,
        maxHp: game.player.maxHp,
        sp: game.player.sp,
        maxSp: game.player.maxSp,
        limbs: game.player.limbs,
        hunger: game.player.hunger,
        thirst: game.player.thirst,
        wielded: game.player.wielded,
        inventory: game.player.inventory,
        stats: game.player.stats
      }
    };
    try {
      localStorage.setItem('cataclysm_zero_hour_save', JSON.stringify(data));
      audio.playConfirm();
      showDialog(`Progress saved successfully to browser storage!`);
    } catch (e) {
      showDialog(`Could not save game data.`);
    }
  }

  function hasSaveData() {
    return !!localStorage.getItem('cataclysm_zero_hour_save');
  }

  function loadGame() {
    const raw = localStorage.getItem('cataclysm_zero_hour_save');
    if (!raw) return false;
    try {
      const data = JSON.parse(raw);
      game.currentMapId = data.currentMapId || 'shelter';
      Object.assign(game.player, data.player);
      game.state = 'PLAYING';
      audio.playConfirm();
      showDialog(`Save file loaded! Welcome back, Survivor.`);
      return true;
    } catch (e) {
      return false;
    }
  }

  function startNewGame() {
    game.currentMapId = 'shelter';
    game.player.x = 12;
    game.player.y = 11;
    game.player.dir = 'up';
    game.player.sneaking = false;
    game.player.hp = 100;
    game.player.sp = 45;
    game.player.hunger = 90;
    game.player.thirst = 90;
    Object.keys(game.player.limbs).forEach(k => {
      game.player.limbs[k].hp = game.player.limbs[k].max;
    });

    game.player.inventory = [
      createItem('pocket_knife'),
      createItem('bandage'),
      createItem('canned_beans'),
      createItem('clean_water'),
      createItem('rag'),
      createItem('heavy_stick')
    ];
    game.player.wielded = game.player.inventory[0];

    buildAllMaps();
    game.state = 'PLAYING';
    audio.playConfirm();
    showDialog(`Awakened in the Safehouse Cabin.\n[TAB] Inventory & Limbs | [C] Crafting Bench | [ESC] System Menu\nWalk down to Central Street (West -> City, East -> Forest).`);
  }

  // --- MAP BUILDERS ---
  function buildAllMaps() {
    game.maps['town_street'] = createTownStreetMap();
    game.maps['shelter'] = createInteriorMap('Safehouse Cabin', 'town_street', 5, 7, 'down', [
      { x: 8, y: 5, type: 'bed', name: 'Survivor Cot' },
      { x: 16, y: 5, type: 'crate', name: 'Supply Trunk', items: ['pocket_knife', 'clean_water', 'bandage', 'rag', 'scrap_metal'] }
    ], []);
    game.maps['hardware_store'] = createInteriorMap('Hardware Store', 'town_street', 19, 7, 'down', [
      { x: 8, y: 5, type: 'crate', name: 'Tool Chest', items: ['crowbar', 'nails', 'duct_tape', 'wire'] },
      { x: 16, y: 5, type: 'crate', name: 'Weapon Locker', items: ['baseball_bat', 'pipe', 'scrap_metal', 'energy_bar'] }
    ], [
      { id: 'hw_1', x: 12, y: 8, name: 'Bloated Overseer', spriteKey: 'monster_bloated_mutant', hp: 60, attack: 14, loot: ['scrap_metal', 'nails', 'duct_tape'], frame: 0 }
    ]);
    game.maps['clinic'] = createInteriorMap('Emergency Clinic', 'town_street', 6, 12, 'up', [
      { x: 8, y: 5, type: 'bed', name: 'Clinic Bed' },
      { x: 16, y: 5, type: 'crate', name: 'Medicine Cabinet', items: ['painkillers', 'bandage', 'alcohol', 'clean_water'] }
    ], []);
    game.maps['forest'] = createForestMap();
    game.maps['bunker'] = createBunkerMap();

    // City District Expansion
    game.maps['city_downtown'] = createCityDowntownMap();
    game.maps['convenience_store'] = createInteriorMap('Mart-24 Store', 'city_downtown', 5, 7, 'down', [
      { x: 8, y: 5, type: 'crate', name: 'Pantry Shelf', items: ['canned_beans', 'energy_bar', 'plastic_bottle', 'dirty_water'] },
      { x: 16, y: 5, type: 'crate', name: 'Backroom Counter', items: ['alcohol', 'battery', 'rag', 'clean_water'] }
    ], [
      { id: 'mart_1', x: 12, y: 8, name: 'Infected Store Clerk', spriteKey: 'monster_decayed_walker', hp: 42, attack: 11, loot: ['energy_bar', 'plastic_bottle', 'battery'], frame: 0 }
    ], { floorTile: T.TILED_FLOOR, wallTile: T.CITY_WALL, roofTile: T.CITY_ROOF });

    game.maps['apartment'] = createInteriorMap('Metro Apartments 2B', 'city_downtown', 18, 7, 'down', [
      { x: 8, y: 5, type: 'bed', name: 'Survivor Sofa-Bed' },
      { x: 11, y: 5, type: 'crate', name: 'Kitchen Pantry', items: ['alcohol', 'glass_shard', 'tin_can', 'canned_beans'] },
      { x: 16, y: 5, type: 'crate', name: 'Bedroom Closet', items: ['rag', 'duct_tape', 'wire', 'painkillers'] }
    ], [
      { id: 'apt_1', x: 13, y: 9, name: 'Feral Nightstalker', spriteKey: 'monster_feral_stalker', hp: 50, attack: 14, loot: ['rag', 'alcohol', 'glass_shard'], frame: 0 }
    ], { floorTile: T.WOOD_FLOOR, wallTile: T.CITY_WALL, roofTile: T.CITY_ROOF });

    game.maps['scrapyard'] = createInteriorMap('City Auto Scrapyard', 'city_downtown', 12, 12, 'up', [
      { x: 8, y: 5, type: 'crate', name: 'Parts & Steel Bin', items: ['scrap_metal', 'scrap_metal', 'nails', 'duct_tape', 'pipe'] },
      { x: 16, y: 5, type: 'crate', name: 'Electrical Salvage', items: ['battery', 'wire', 'wire', 'tin_can'] },
      { x: 8, y: 9, type: 'car', name: 'Wrecked Van Chassis', items: ['battery', 'scrap_metal', 'rag', 'glass_shard'] }
    ], [
      { id: 'scrap_1', x: 14, y: 8, name: 'Scrapyard Riot Hulk', spriteKey: 'monster_riot_zombie', overworldKey: 'riot_overworld', hp: 82, attack: 17, defense: 6, exp: 70, loot: ['battery', 'wire', 'crowbar', 'duct_tape'], frame: 0 }
    ], { floorTile: T.PAVEMENT, wallTile: T.CITY_WALL, roofTile: T.CITY_ROOF });
  }

  // 1. Central Town Street (Exterior Overworld with Building Labels & Portals)
  function createTownStreetMap() {
    const grid = [];
    for (let y = 0; y < MAP_H; y++) {
      grid[y] = [];
      for (let x = 0; x < MAP_W; x++) grid[y][x] = T.GRASS;
    }

    const roadY = 9;
    for (let x = 0; x < MAP_W; x++) {
      grid[roadY - 1][x] = T.PAVEMENT; // Sidewalk North (y = 8)
      grid[roadY][x] = T.ROAD;         // Asphalt Lane (y = 9)
      grid[roadY + 1][x] = T.ROAD_LINE;// Center Line (y = 10)
      grid[roadY + 2][x] = T.ROAD;     // Asphalt Lane (y = 11)
      grid[roadY + 3][x] = T.PAVEMENT; // Sidewalk South (y = 12)
    }

    // Cabin Exterior (North-West, x: 2..8, y: 2..6)
    for (let cy = 2; cy <= 6; cy++) {
      for (let cx = 2; cx <= 8; cx++) {
        grid[cy][cx] = (cy <= 3) ? T.ROOF : T.WALL;
      }
    }
    grid[6][5] = T.DOOR;
    grid[7][5] = T.PAVEMENT;

    // Hardware Store Exterior (North-East, x: 16..23, y: 2..6)
    for (let cy = 2; cy <= 6; cy++) {
      for (let cx = 16; cx <= 23; cx++) {
        grid[cy][cx] = (cy <= 3) ? T.ROOF : T.WALL;
      }
    }
    grid[6][19] = T.DOOR;
    grid[7][19] = T.PAVEMENT;

    // Emergency Clinic Exterior (South-West, x: 3..10, y: 13..17)
    for (let cy = 13; cy <= 17; cy++) {
      for (let cx = 3; cx <= 10; cx++) {
        grid[cy][cx] = (cy <= 13) ? T.ROOF : T.WALL;
      }
    }
    grid[13][6] = T.DOOR;

    // Abandoned Cars parked on road & Side-Alley Dumpster
    grid[roadY][8] = T.CAR;
    grid[roadY + 2][17] = T.CAR;
    grid[5][13] = T.DUMPSTER;

    // Trees
    [[1, 1], [11, 2], [1, 14], [13, 14], [14, 16], [24, 15], [24, 1]].forEach(([tx, ty]) => {
      grid[ty][tx] = T.TREE;
    });

    return {
      name: 'Central Town Street',
      grid: grid,
      signs: [
        { x: 5, y: 3, text: 'SAFEHOUSE' },
        { x: 19, y: 3, text: 'HARDWARE & TOOLS' },
        { x: 6, y: 15, text: 'EMERGENCY PHARMACY' },
        { x: 2, y: 8, text: '<-- TO CITY' },
        { x: 23, y: 8, text: 'TO FOREST -->' }
      ],
      portals: [
        { x: 5, y: 6, targetMap: 'shelter', targetX: 12, targetY: 12, targetDir: 'up', label: 'Enter Safehouse Cabin' },
        { x: 19, y: 6, targetMap: 'hardware_store', targetX: 12, targetY: 12, targetDir: 'up', label: 'Enter Hardware Store' },
        { x: 6, y: 13, targetMap: 'clinic', targetX: 12, targetY: 12, targetDir: 'up', label: 'Enter Emergency Clinic' },
        { x: 0, y: 9, targetMap: 'city_downtown', targetX: MAP_W - 2, targetY: 9, targetDir: 'left', label: 'Enter Ruined City' },
        { x: 0, y: 10, targetMap: 'city_downtown', targetX: MAP_W - 2, targetY: 10, targetDir: 'left', label: 'Enter Ruined City' },
        { x: 0, y: 11, targetMap: 'city_downtown', targetX: MAP_W - 2, targetY: 11, targetDir: 'left', label: 'Enter Ruined City' },
        { x: MAP_W - 1, y: 9, targetMap: 'forest', targetX: 1, targetY: 9, targetDir: 'right', label: 'Travel to Forest' },
        { x: MAP_W - 1, y: 10, targetMap: 'forest', targetX: 1, targetY: 10, targetDir: 'right', label: 'Travel to Forest' },
        { x: MAP_W - 1, y: 11, targetMap: 'forest', targetX: 1, targetY: 11, targetDir: 'right', label: 'Travel to Forest' }
      ],
      interactables: {
        [`8,${roadY}`]: { type: 'car', name: 'Police Cruiser', items: ['pipe', 'clean_water', 'battery'] },
        [`17,${roadY + 2}`]: { type: 'car', name: 'Station Wagon', items: ['canned_beans', 'rag', 'duct_tape'] },
        ['13,5']: { type: 'dumpster', name: 'Alley Dumpster', items: ['tin_can', 'glass_shard', 'rag', 'plastic_bottle'] }
      },
      monsters: [
        { id: 'ts_1', x: 12, y: 10, name: 'Decayed Shambler', spriteKey: 'monster_decayed_walker', hp: 35, attack: 9, loot: ['rag', 'tin_can', 'glass_shard'], frame: 0 },
        { id: 'ts_2', x: 21, y: 11, name: 'Bloated Mutant', spriteKey: 'monster_bloated_mutant', hp: 55, attack: 13, loot: ['alcohol', 'scrap_metal', 'dirty_water'], frame: 0 }
      ]
    };
  }

  // 2. Interior Room Builder (Centered cozy room with dark void outside!)
  function createInteriorMap(mapName, returnMapId, returnX, returnY, returnDir, objects, monsters, opts = {}) {
    const floorTile = opts.floorTile || T.WOOD_FLOOR;
    const wallTile = opts.wallTile || T.WALL;
    const roofTile = opts.roofTile || T.ROOF;

    const grid = [];
    for (let y = 0; y < MAP_H; y++) {
      grid[y] = [];
      for (let x = 0; x < MAP_W; x++) grid[y][x] = T.VOID;
    }

    const rx1 = 5, rx2 = 19;
    const ry1 = 2, ry2 = 13;

    for (let cx = rx1; cx <= rx2; cx++) {
      grid[ry1][cx] = roofTile;
      grid[ry1 + 1][cx] = wallTile;
    }

    for (let cy = ry1 + 2; cy <= ry2; cy++) {
      grid[cy][rx1] = wallTile;
      grid[cy][rx2] = wallTile;
    }
    for (let cx = rx1; cx <= rx2; cx++) {
      grid[ry2][cx] = wallTile;
    }

    for (let cy = ry1 + 2; cy < ry2; cy++) {
      for (let cx = rx1 + 1; cx < rx2; cx++) {
        grid[cy][cx] = floorTile;
      }
    }

    const doorX = 12, doorY = ry2;
    grid[doorY][doorX] = T.DOOR;

    const interactables = {};
    objects.forEach(obj => {
      if (obj.type === 'bed') grid[obj.y][obj.x] = T.BED;
      else if (obj.type === 'car') grid[obj.y][obj.x] = T.CAR;
      else grid[obj.y][obj.x] = floorTile;
      interactables[`${obj.x},${obj.y}`] = obj;
    });

    return {
      name: mapName,
      grid: grid,
      floorTile: floorTile,
      signs: [],
      portals: [
        { x: doorX, y: doorY, targetMap: returnMapId, targetX: returnX, targetY: returnY, targetDir: returnDir, label: 'Exit to Street' }
      ],
      interactables: interactables,
      monsters: monsters || []
    };
  }

  // 3. Ruined City Downtown (West Expansion!)
  function createCityDowntownMap() {
    const grid = [];
    for (let y = 0; y < MAP_H; y++) {
      grid[y] = [];
      for (let x = 0; x < MAP_W; x++) grid[y][x] = T.PAVEMENT;
    }

    // Small ruined park / grassy median in top-middle & corners
    for (let y = 1; y <= 6; y++) {
      for (let x = 10; x <= 13; x++) grid[y][x] = T.GRASS;
    }
    for (let y = 14; y <= 16; y++) {
      for (let x = 2; x <= 6; x++) grid[y][x] = T.GRASS;
      for (let x = 18; x <= 23; x++) grid[y][x] = T.GRASS;
    }

    // Main East-West City Avenue
    const roadY = 9;
    for (let x = 0; x < MAP_W; x++) {
      grid[roadY - 1][x] = T.PAVEMENT;
      grid[roadY][x] = T.ROAD;
      grid[roadY + 1][x] = T.ROAD_LINE;
      grid[roadY + 2][x] = T.ROAD;
      grid[roadY + 3][x] = T.PAVEMENT;
    }

    // Mart-24 Convenience Store (North-West, x: 2..8, y: 2..6)
    for (let cy = 2; cy <= 6; cy++) {
      for (let cx = 2; cx <= 8; cx++) {
        grid[cy][cx] = (cy <= 3) ? T.CITY_ROOF : T.CITY_WALL;
      }
    }
    grid[6][5] = T.DOOR;
    grid[7][5] = T.PAVEMENT;

    // Metro Apartments (North-East, x: 15..22, y: 2..6)
    for (let cy = 2; cy <= 6; cy++) {
      for (let cx = 15; cx <= 22; cx++) {
        grid[cy][cx] = (cy <= 3) ? T.CITY_ROOF : T.CITY_WALL;
      }
    }
    grid[6][18] = T.DOOR;
    grid[7][18] = T.PAVEMENT;

    // City Auto Scrapyard Garage (South-Center, x: 8..16, y: 13..17)
    for (let cy = 13; cy <= 17; cy++) {
      for (let cx = 8; cx <= 16; cx++) {
        grid[cy][cx] = (cy >= 16) ? T.CITY_ROOF : T.CITY_WALL;
      }
    }
    grid[13][12] = T.DOOR;

    // Wrecked Vehicles on the Avenue
    grid[roadY][6] = T.CAR;
    grid[roadY + 2][14] = T.CAR;
    grid[roadY][20] = T.CAR;

    // City Dumpsters & Park Herb Patches
    grid[5][24] = T.DUMPSTER;
    grid[15][4] = T.DUMPSTER;
    grid[4][11] = T.HERBS;
    grid[15][20] = T.HERBS;
    [[10, 2], [13, 2], [2, 15], [22, 14]].forEach(([tx, ty]) => {
      grid[ty][tx] = T.TREE;
    });

    return {
      name: 'Ruined City Downtown',
      grid: grid,
      signs: [
        { x: 5, y: 3, text: 'MART-24' },
        { x: 18, y: 3, text: 'METRO APTS' },
        { x: 12, y: 15, text: 'AUTO SCRAPYARD' },
        { x: 23, y: 8, text: 'TO TOWN -->' }
      ],
      portals: [
        { x: 5, y: 6, targetMap: 'convenience_store', targetX: 12, targetY: 12, targetDir: 'up', label: 'Enter Mart-24 Store' },
        { x: 18, y: 6, targetMap: 'apartment', targetX: 12, targetY: 12, targetDir: 'up', label: 'Enter Metro Apartments' },
        { x: 12, y: 13, targetMap: 'scrapyard', targetX: 12, targetY: 12, targetDir: 'up', label: 'Enter Auto Scrapyard' },
        { x: MAP_W - 1, y: 9, targetMap: 'town_street', targetX: 1, targetY: 9, targetDir: 'right', label: 'Return to Town Street' },
        { x: MAP_W - 1, y: 10, targetMap: 'town_street', targetX: 1, targetY: 10, targetDir: 'right', label: 'Return to Town Street' },
        { x: MAP_W - 1, y: 11, targetMap: 'town_street', targetX: 1, targetY: 11, targetDir: 'right', label: 'Return to Town Street' }
      ],
      interactables: {
        [`6,${roadY}`]: { type: 'car', name: 'Swat Armored Van', items: ['scrap_metal', 'battery', 'wire', 'duct_tape'] },
        [`14,${roadY + 2}`]: { type: 'car', name: 'Abandoned Taxi', items: ['glass_shard', 'rag', 'clean_water'] },
        [`20,${roadY}`]: { type: 'car', name: 'Delivery Truck', items: ['canned_beans', 'tin_can', 'heavy_stick'] },
        ['24,5']: { type: 'dumpster', name: 'Alley Dumpster', items: ['plastic_bottle', 'tin_can', 'alcohol', 'glass_shard'] },
        ['4,15']: { type: 'dumpster', name: 'Street Trash Bin', items: ['rag', 'dirty_water', 'tin_can', 'nails'] },
        ['11,4']: { type: 'herbs', name: 'Park Planter Herbs', items: ['herbs', 'herbs'] },
        ['20,15']: { type: 'herbs', name: 'Overgrown Herb Patch', items: ['herbs', 'heavy_stick'] }
      },
      monsters: [
        { id: 'cd_1', x: 10, y: 10, name: 'Riot Police Zombie', spriteKey: 'monster_riot_zombie', overworldKey: 'riot_overworld', hp: 65, attack: 14, defense: 5, exp: 45, loot: ['scrap_metal', 'battery', 'wire', 'duct_tape'], frame: 0 },
        { id: 'cd_2', x: 16, y: 8, name: 'Urban Shambler', spriteKey: 'monster_decayed_walker', hp: 40, attack: 10, exp: 25, loot: ['rag', 'tin_can', 'glass_shard', 'dirty_water'], frame: 0 },
        { id: 'cd_3', x: 8, y: 12, name: 'Alley Nightstalker', spriteKey: 'monster_feral_stalker', hp: 48, attack: 15, exp: 35, loot: ['alcohol', 'rag', 'scrap_metal'], frame: 0 }
      ]
    };
  }

  // 4. Forest Outskirts
  function createForestMap() {
    const grid = [];
    for (let y = 0; y < MAP_H; y++) {
      grid[y] = [];
      for (let x = 0; x < MAP_W; x++) grid[y][x] = T.GRASS;
    }

    for (let x = 0; x < MAP_W; x++) {
      grid[0][x] = T.TREE;
      grid[MAP_H - 1][x] = T.TREE;
    }
    for (let y = 0; y < MAP_H; y++) {
      grid[y][MAP_W - 1] = T.TREE;
    }

    [[3, 4], [5, 7], [8, 3], [12, 6], [15, 12], [7, 13], [19, 5], [21, 9], [17, 14], [10, 11]].forEach(([tx, ty]) => {
      grid[ty][tx] = T.TREE;
    });

    // Wild Medicinal Herbs & Fallen Branches in Forest
    grid[11][6] = T.HERBS;
    grid[4][20] = T.HERBS;

    // Hidden Military Bunker Hatch in forest
    grid[6][16] = T.DOOR;

    return {
      name: 'Forest Outskirts',
      grid: grid,
      signs: [
        { x: 16, y: 5, text: 'MILITARY BUNKER HATCH' }
      ],
      portals: [
        { x: 0, y: 9, targetMap: 'town_street', targetX: MAP_W - 2, targetY: 9, targetDir: 'left', label: 'Return to Town Street' },
        { x: 0, y: 10, targetMap: 'town_street', targetX: MAP_W - 2, targetY: 10, targetDir: 'left', label: 'Return to Town Street' },
        { x: 0, y: 11, targetMap: 'town_street', targetX: MAP_W - 2, targetY: 11, targetDir: 'left', label: 'Return to Town Street' },
        { x: 16, y: 6, targetMap: 'bunker', targetX: 12, targetY: 12, targetDir: 'up', label: 'Descend to Fallout Bunker' }
      ],
      interactables: {
        [`14,5`]: { type: 'crate', name: 'Airdrop Crate', items: ['machete', 'clean_water', 'painkillers', 'duct_tape'] },
        [`6,11`]: { type: 'herbs', name: 'Wild Medicinal Herbs', items: ['herbs', 'heavy_stick'] },
        [`20,4`]: { type: 'herbs', name: 'Forest Herb Cluster', items: ['herbs', 'herbs', 'heavy_stick'] }
      },
      monsters: [
        { id: 'for_1', x: 14, y: 8, name: 'Feral Nightstalker', spriteKey: 'monster_feral_stalker', hp: 45, attack: 15, loot: ['rag', 'heavy_stick', 'herbs'], frame: 0 },
        { id: 'for_2', x: 18, y: 12, name: 'Decayed Shambler', spriteKey: 'monster_decayed_walker', hp: 35, attack: 9, loot: ['rag', 'heavy_stick', 'dirty_water'], frame: 0 }
      ]
    };
  }

  // 5. Secret Military Fallout Bunker
  function createBunkerMap() {
    const grid = [];
    for (let y = 0; y < MAP_H; y++) {
      grid[y] = [];
      for (let x = 0; x < MAP_W; x++) grid[y][x] = T.VOID;
    }

    const rx1 = 4, rx2 = 21;
    const ry1 = 2, ry2 = 13;

    for (let cx = rx1; cx <= rx2; cx++) {
      grid[ry1][cx] = T.WALL;
      grid[ry1 + 1][cx] = T.WALL;
      grid[ry2][cx] = T.WALL;
    }
    for (let cy = ry1; cy <= ry2; cy++) {
      grid[cy][rx1] = T.WALL;
      grid[cy][rx2] = T.WALL;
    }

    // Concrete pavement floor
    for (let cy = ry1 + 2; cy < ry2; cy++) {
      for (let cx = rx1 + 1; cx < rx2; cx++) {
        grid[cy][cx] = T.PAVEMENT;
      }
    }

    const ladderX = 12, ladderY = ry2;
    grid[ladderY][ladderX] = T.DOOR; // Ladder up

    return {
      name: 'Military Fallout Bunker',
      grid: grid,
      signs: [
        { x: 12, y: 4, text: 'STRATEGIC SURVIVAL CACHE' }
      ],
      portals: [
        { x: ladderX, y: ladderY, targetMap: 'forest', targetX: 16, targetY: 7, targetDir: 'down', label: 'Climb Ladder to Forest' }
      ],
      interactables: {
        [`8,5`]: { type: 'crate', name: 'Military Armory Locker', items: ['machete', 'baseball_bat', 'nails', 'battery', 'wire'] },
        [`17,5`]: { type: 'crate', name: 'Ration Vault', items: ['energy_bar', 'canned_beans', 'painkillers', 'clean_water', 'alcohol'] }
      },
      monsters: [
        { id: 'bnk_1', x: 13, y: 8, name: 'Mutated Security Bio-Hulk', spriteKey: 'monster_bloated_mutant', hp: 75, attack: 16, loot: ['battery', 'alcohol', 'scrap_metal'], frame: 0 }
      ]
    };
  }

  // --- COLLISION LOGIC ---
  function isSolid(x, y) {
    const curMap = game.maps[game.currentMapId];
    if (x < 0 || x >= MAP_W || y < 0 || y >= MAP_H) return true;

    const tile = curMap.grid[y][x];
    if (
      tile === T.VOID || tile === T.WALL || tile === T.ROOF ||
      tile === T.CITY_WALL || tile === T.CITY_ROOF ||
      tile === T.TREE || tile === T.CAR || tile === T.DUMPSTER || tile === T.HERBS
    ) return true;

    const key = `${x},${y}`;
    if (curMap.interactables && curMap.interactables[key]) {
      const obj = curMap.interactables[key];
      if (obj.type === 'crate' || obj.type === 'car' || obj.type === 'dumpster' || obj.type === 'herbs') return true;
    }

    return false;
  }

  // --- INTERACTION & ACTION KEY (<kbd>Space</kbd> / <kbd>Enter</kbd>) ---
  function interact() {
    audio.init();

    const curMap = game.maps[game.currentMapId];
    const offset = getFacingOffset(game.player.dir);
    const fx = game.player.x + offset.x;
    const fy = game.player.y + offset.y;
    const key = `${fx},${fy}`;

    // 1. Monster in front
    const targetMonster = curMap.monsters.find(m => m.x === fx && m.y === fy);
    if (targetMonster) {
      startBattleWith(targetMonster);
      return;
    }

    // 2. Interactable Object (Crate, Car, Dumpster, Herbs, Bed)
    const obj = curMap.interactables[key];
    if (obj) {
      if (obj.type === 'crate' || obj.type === 'car' || obj.type === 'dumpster' || obj.type === 'herbs') {
        if (!obj.looted) {
          obj.looted = true;
          audio.playLoot();
          let lootNames = [];
          (obj.items || []).forEach(id => {
            const item = createItem(id);
            if (item) {
              game.player.inventory.push(item);
              lootNames.push(item.name);
            }
          });
          const verb = obj.type === 'herbs' ? 'Harvested' : (obj.type === 'dumpster' ? 'Rummaged' : 'Searched');
          showDialog(`${verb} ${obj.name}!\nFound: ${lootNames.join(', ') || 'Nothing.'}`);
        } else {
          audio.playCancel();
          showDialog(`The ${obj.name} has already been scavenged clean.`);
        }
        return;
      }

      if (obj.type === 'bed') {
        audio.playHeal();
        game.player.hp = game.player.maxHp;
        game.player.sp = game.player.maxSp;
        Object.keys(game.player.limbs).forEach(k => {
          game.player.limbs[k].hp = game.player.limbs[k].max;
        });
        showDialog(`Rested in bed.\nAll limbs healed! HP & SP fully restored!\nProgress auto-saved.`);
        saveGame();
        return;
      }
    }

    // 3. Facing a Door / Portal
    const portal = curMap.portals.find(p => p.x === fx && p.y === fy);
    if (portal) {
      switchMap(portal.targetMap, portal.targetX, portal.targetY, portal.targetDir, portal.label);
      return;
    }
  }

  function getFacingOffset(dir) {
    if (dir === 'up') return { x: 0, y: -1 };
    if (dir === 'down') return { x: 0, y: 1 };
    if (dir === 'left') return { x: -1, y: 0 };
    if (dir === 'right') return { x: 1, y: 0 };
    return { x: 0, y: 0 };
  }

  function switchMap(targetMapId, targetX, targetY, targetDir, label) {
    audio.playConfirm();
    game.currentMapId = targetMapId;
    game.player.x = targetX;
    game.player.y = targetY;
    if (targetDir) game.player.dir = targetDir;
    const destMap = game.maps[targetMapId];
    if (destMap && destMap.monsters) {
      destMap.monsters.forEach(m => {
        m.awareness = 0;
        m.stunSteps = 2;
      });
    }
    showDialog(`Entered: ${label || game.maps[targetMapId].name}`);
  }

  function showDialog(text) {
    game.dialog = { text, timer: 180 };
  }

  function toggleSneak() {
    game.player.sneaking = !game.player.sneaking;
    audio.playCursor();
    if (game.player.sneaking) {
      showDialog(`Stealth Mode ON: Moving silently.\nMonsters cannot build awareness while you sneak out of bump range!`);
    } else {
      showDialog(`Stealth Mode OFF: Normal movement.\nMonsters within line of sight will spot you and chase!`);
    }
  }

  function blocksSight(x, y) {
    const curMap = game.maps[game.currentMapId];
    if (x < 0 || x >= MAP_W || y < 0 || y >= MAP_H) return true;
    const t = curMap.grid[y][x];
    return (
      t === T.VOID || t === T.WALL || t === T.ROOF ||
      t === T.CITY_WALL || t === T.CITY_ROOF ||
      t === T.TREE || t === T.CAR || t === T.DUMPSTER || t === T.DOOR
    );
  }

  function hasLineOfSight(x1, y1, x2, y2) {
    let cx = x1;
    let cy = y1;
    const dx = Math.abs(x2 - x1);
    const dy = Math.abs(y2 - y1);
    const sx = x1 < x2 ? 1 : -1;
    const sy = y1 < y2 ? 1 : -1;
    let err = dx - dy;

    while (!(cx === x2 && cy === y2)) {
      if (!(cx === x1 && cy === y1) && blocksSight(cx, cy)) {
        return false;
      }
      const e2 = 2 * err;
      if (e2 > -dy) { err -= dy; cx += sx; }
      if (e2 < dx) { err += dx; cy += sy; }
    }
    return true;
  }

  function isOccupiedByOtherMonster(curMap, self, x, y) {
    return curMap.monsters.some(m => m !== self && m.x === x && m.y === y);
  }

  // --- MOVEMENT & SURVIVAL NEEDS TICK ---
  function movePlayer(dx, dy, dirName) {
    game.player.dir = dirName;
    game.player.frame = 1 - game.player.frame;

    const curMap = game.maps[game.currentMapId];
    const nx = game.player.x + dx;
    const ny = game.player.y + dy;

    // Check portal step
    const portal = curMap.portals.find(p => p.x === nx && p.y === ny);
    if (portal) {
      switchMap(portal.targetMap, portal.targetX, portal.targetY, portal.targetDir, portal.label);
      return;
    }

    // Bump monster -> initiate combat
    const monster = curMap.monsters.find(m => m.x === nx && m.y === ny);
    if (monster) {
      startBattleWith(monster);
      return;
    }

    if (!isSolid(nx, ny)) {
      game.player.x = nx;
      game.player.y = ny;

      game.stepCounter++;
      if (game.stepCounter % 14 === 0) {
        game.player.thirst = Math.max(0, game.player.thirst - 1);
      }
      if (game.stepCounter % 20 === 0) {
        game.player.hunger = Math.max(0, game.player.hunger - 1);
      }

      updateMonstersAndAwareness(!game.player.sneaking);
    } else {
      audio.playCursor();
    }
  }

  function updateMonstersAndAwareness(playerMovedLoudly = false) {
    if (game.state !== 'PLAYING' || game.inBattle) return;
    const curMap = game.maps[game.currentMapId];
    if (!curMap || !curMap.monsters) return;

    const px = game.player.x;
    const py = game.player.y;

    for (let i = 0; i < curMap.monsters.length; i++) {
      const m = curMap.monsters[i];
      if (m.awareness === undefined) m.awareness = 0;
      if (m.stunSteps === undefined) m.stunSteps = 0;

      if (m.stunSteps > 0) {
        m.stunSteps--;
        continue;
      }

      const prevAwareness = m.awareness;
      const dist = Math.hypot(m.x - px, m.y - py);
      const canSee = dist <= 7.5 && hasLineOfSight(m.x, m.y, px, py);

      // Awareness calculation: sneaking keeps the meter from rising!
      if (game.player.sneaking) {
        if (!canSee || dist > 1.5) {
          m.awareness = Math.max(0, m.awareness - (canSee ? 8 : 14));
        }
      } else {
        if (canSee) {
          if (dist <= 2.2) m.awareness = Math.min(100, m.awareness + 55);
          else if (dist <= 4.5) m.awareness = Math.min(100, m.awareness + 35);
          else m.awareness = Math.min(100, m.awareness + 20);
        } else if (playerMovedLoudly && dist <= 3.5) {
          m.awareness = Math.min(100, m.awareness + 16);
        } else {
          m.awareness = Math.max(0, m.awareness - 8);
        }
      }

      if (prevAwareness < 100 && m.awareness >= 100) {
        audio.playCancel();
        showDialog(`! SPOTTED ! The ${m.name} saw you and is chasing!`);
      }

      // Movement & Chasing Logic
      if (m.awareness >= 100) {
        const dirs = [{ x: 0, y: -1 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 1, y: 0 }];
        const candidates = dirs
          .map(d => ({ x: m.x + d.x, y: m.y + d.y, dist: Math.hypot(m.x + d.x - px, m.y + d.y - py) }))
          .sort((a, b) => a.dist - b.dist);

        // Catch player if adjacent and stepping onto player tile
        const hitPlayer = candidates.find(c => c.x === px && c.y === py);
        if (hitPlayer) {
          startBattleWith(m, { ambushedPlayer: true });
          return;
        }

        const step = candidates.find(c => !isSolid(c.x, c.y) && !isOccupiedByOtherMonster(curMap, m, c.x, c.y));
        if (step && step.dist < dist + 0.5) {
          m.x = step.x;
          m.y = step.y;
          m.frame = 1 - m.frame;
        }
      } else if (m.awareness >= 30) {
        // Suspicious (?): slowly investigates toward player
        if (Math.random() < 0.45) {
          const dirs = [{ x: 0, y: -1 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 1, y: 0 }];
          const candidates = dirs
            .map(d => ({ x: m.x + d.x, y: m.y + d.y, dist: Math.hypot(m.x + d.x - px, m.y + d.y - py) }))
            .sort((a, b) => a.dist - b.dist);
          const step = candidates.find(c => !isSolid(c.x, c.y) && !(c.x === px && c.y === py) && !isOccupiedByOtherMonster(curMap, m, c.x, c.y));
          if (step && step.dist < dist) {
            m.x = step.x;
            m.y = step.y;
            m.frame = 1 - m.frame;
          }
        }
      } else if (Math.random() < 0.20) {
        // Calm: casual wandering
        const dirs = [{ x: 0, y: -1 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 1, y: 0 }];
        const d = dirs[Math.floor(Math.random() * dirs.length)];
        const mx = m.x + d.x;
        const my = m.y + d.y;
        if (!isSolid(mx, my) && !(mx === px && my === py) && !isOccupiedByOtherMonster(curMap, m, mx, my)) {
          m.x = mx;
          m.y = my;
          m.frame = 1 - m.frame;
        }
      }
    }
  }

  function syncPlayerHpFromLimbs() {
    const limbs = game.player.limbs;
    const total = limbs.head.hp + limbs.torso.hp + limbs.larm.hp + limbs.rarm.hp + limbs.lleg.hp + limbs.rleg.hp;
    const max = limbs.head.max + limbs.torso.max + limbs.larm.max + limbs.rarm.max + limbs.lleg.max + limbs.rleg.max;
    game.player.hp = Math.round((total / max) * game.player.maxHp);
  }

  function startBattleWith(monster, opts = {}) {
    const isSneakAmbush = !opts.ambushedPlayer && game.player.sneaking && (monster.awareness || 0) < 100;
    game.inBattle = true;
    battle.startBattle(monster, game.player, (victory) => {
      game.inBattle = false;
      const curMap = game.maps[game.currentMapId];
      if (victory) {
        curMap.monsters = curMap.monsters.filter(m => m !== monster);
        showDialog(`Defeated the ${monster.name}!`);
      } else {
        if (game.player.hp <= 0) {
          game.currentMapId = 'shelter';
          game.player.x = 8;
          game.player.y = 6;
          game.player.sneaking = false;
          game.player.hp = game.player.maxHp;
          Object.keys(game.player.limbs).forEach(k => {
            game.player.limbs[k].hp = game.player.limbs[k].max;
          });
          showDialog(`Awakened back at the safehouse cot...`);
        } else {
          // Escaped successfully: give brief breathing room so monster doesn't instant-reengage
          monster.awareness = 35;
          monster.stunSteps = 4;
          showDialog(`Escaped! Hold [SHIFT] to sneak away or break line of sight!`);
        }
      }
    }, { ambush: isSneakAmbush, ambushedPlayer: !!opts.ambushedPlayer });
  }

  // --- INVENTORY CONTROLLER (TAB / I) ---
  function openInventory() {
    game.inventoryOpen = true;
    game.craftingOpen = false;
    game.systemMenuOpen = false;
    game.invIndex = 0;
    audio.playConfirm();
  }

  function closeInventory() {
    game.inventoryOpen = false;
    audio.playCancel();
  }

  function handleInventoryInput(key) {
    const lower = key.toLowerCase();
    const inv = game.player.inventory;

    if (key === 'Tab' || key === 'Escape' || lower === 'i' || lower === 'x') {
      closeInventory();
      return;
    }

    if (lower === 'c') {
      openCrafting();
      return;
    }

    if (inv.length === 0) return;

    if (key === 'ArrowUp' || lower === 'w') {
      game.invIndex = (game.invIndex - 1 + inv.length) % inv.length;
      audio.playCursor();
    } else if (key === 'ArrowDown' || lower === 's') {
      game.invIndex = (game.invIndex + 1) % inv.length;
      audio.playCursor();
    } else if (key === 'Enter' || key === ' ' || lower === 'z') {
      const item = inv[game.invIndex];
      if (!item) return;

      if (item.type === 'weapon') {
        game.player.wielded = item;
        audio.playConfirm();
        showDialog(`Equipped ${item.name}!`);
        closeInventory();
      } else if (item.type === 'throwable' || item.type === 'material') {
        audio.playConfirm();
        openCrafting();
        showDialog(`${item.name} is used in [C] Crafting or Battle!`);
      } else if (item.healAmount || item.hungerRelief || item.thirstRelief) {
        if (item.healAmount) {
          const limbHeal = item.repairsCrippled ? item.healAmount : Math.round(item.healAmount * 0.7);
          Object.keys(game.player.limbs).forEach(k => {
            if (game.player.limbs[k].hp > 0 || item.repairsCrippled) {
              game.player.limbs[k].hp = Math.min(game.player.limbs[k].max, game.player.limbs[k].hp + limbHeal);
            }
          });
          syncPlayerHpFromLimbs();
        }
        if (item.hungerRelief) game.player.hunger = Math.min(100, game.player.hunger + item.hungerRelief);
        if (item.thirstRelief) game.player.thirst = Math.min(100, game.player.thirst + item.thirstRelief);
        if (item.nauseaDamage) {
          game.player.limbs.torso.hp = Math.max(1, game.player.limbs.torso.hp - item.nauseaDamage);
          syncPlayerHpFromLimbs();
        }
        const spGain = item.spRelief || item.staminaRelief || (item.hungerRelief || item.thirstRelief ? 15 : 0);
        if (spGain > 0) game.player.sp = Math.min(game.player.maxSp, game.player.sp + spGain);

        inv.splice(game.invIndex, 1);
        if (game.invIndex >= inv.length) game.invIndex = Math.max(0, inv.length - 1);
        audio.playHeal();
        const msg = item.nauseaDamage
          ? `Drank ${item.name}... Quenched thirst, but upset stomach (-${item.nauseaDamage} Torso HP)!`
          : `Used ${item.name}! Status restored.`;
        showDialog(msg);
        closeInventory();
      }
    }
  }

  // --- CRAFTING CONTROLLER (C) ---
  function countItem(itemId) {
    return game.player.inventory.filter(i => i.id === itemId).length;
  }

  function canCraft(recipe) {
    return recipe.inputs.every(inp => countItem(inp.id) >= inp.count);
  }

  function craftRecipe(recipe) {
    if (!canCraft(recipe)) {
      audio.playCancel();
      showDialog(`Missing required components for ${recipe.name}!`);
      return;
    }

    // Consume required components
    recipe.inputs.forEach(inp => {
      for (let c = 0; c < inp.count; c++) {
        const idx = game.player.inventory.findIndex(i => i.id === inp.id);
        if (idx !== -1) {
          const removed = game.player.inventory.splice(idx, 1)[0];
          if (game.player.wielded && (game.player.wielded === removed || (game.player.wielded.instanceId && game.player.wielded.instanceId === removed.instanceId))) {
            game.player.wielded = null;
          }
        }
      }
    });

    const totalOut = recipe.resultCount || 1;
    let firstCrafted = null;
    for (let n = 0; n < totalOut; n++) {
      const created = createItem(recipe.resultId);
      if (created) {
        game.player.inventory.push(created);
        if (!firstCrafted) firstCrafted = created;
      }
    }

    if (firstCrafted && firstCrafted.type === 'weapon' && !game.player.wielded) {
      game.player.wielded = firstCrafted;
    }

    audio.playHeal();
    showDialog(`Crafted ${recipe.name}! Added to your backpack.`);
  }

  function openCrafting() {
    game.craftingOpen = true;
    game.inventoryOpen = false;
    game.systemMenuOpen = false;
    game.craftIndex = 0;
    audio.playConfirm();
  }

  function closeCrafting() {
    game.craftingOpen = false;
    audio.playCancel();
  }

  function handleCraftingInput(key) {
    const lower = key.toLowerCase();
    if (key === 'Escape' || lower === 'c' || lower === 'x') {
      closeCrafting();
      return;
    }
    if (key === 'Tab' || lower === 'i') {
      openInventory();
      return;
    }
    if (RECIPES.length === 0) return;

    if (key === 'ArrowUp' || lower === 'w') {
      game.craftIndex = (game.craftIndex - 1 + RECIPES.length) % RECIPES.length;
      audio.playCursor();
    } else if (key === 'ArrowDown' || lower === 's') {
      game.craftIndex = (game.craftIndex + 1) % RECIPES.length;
      audio.playCursor();
    } else if (key === 'Enter' || key === ' ' || lower === 'z') {
      craftRecipe(RECIPES[game.craftIndex]);
    }
  }

  // --- SYSTEM / PAUSE MENU CONTROLLER (ESC) ---
  function openSystemMenu() {
    game.systemMenuOpen = true;
    game.inventoryOpen = false;
    game.craftingOpen = false;
    game.systemIndex = 0;
    audio.playConfirm();
  }

  function closeSystemMenu() {
    game.systemMenuOpen = false;
    audio.playCancel();
  }

  function handleSystemMenuInput(key) {
    const lower = key.toLowerCase();
    const totalOptions = 6; // Save, Load, Audio, Guide, Quit, Resume

    if (key === 'Escape' || lower === 'x') {
      closeSystemMenu();
      return;
    }

    if (key === 'ArrowUp' || lower === 'w') {
      game.systemIndex = (game.systemIndex - 1 + totalOptions) % totalOptions;
      audio.playCursor();
    } else if (key === 'ArrowDown' || lower === 's') {
      game.systemIndex = (game.systemIndex + 1) % totalOptions;
      audio.playCursor();
    } else if (key === 'Enter' || key === ' ' || lower === 'z') {
      if (game.systemIndex === 0) {
        // Save Game
        saveGame();
        closeSystemMenu();
      } else if (game.systemIndex === 1) {
        // Load Game
        if (hasSaveData()) {
          loadGame();
          closeSystemMenu();
        } else {
          audio.playCancel();
          showDialog('No saved game found!');
        }
      } else if (game.systemIndex === 2) {
        // Audio Toggle
        const on = audio.toggle();
        showDialog(`Audio Sound Effects: ${on ? 'ENABLED [ON]' : 'MUTED [OFF]'}`);
      } else if (game.systemIndex === 3) {
        // Survival Guide
        game.systemMenuOpen = false;
        game.state = 'GUIDE';
        audio.playConfirm();
      } else if (game.systemIndex === 4) {
        // Quit to Title Screen
        game.systemMenuOpen = false;
        game.state = 'TITLE';
        audio.playCancel();
        showDialog('Returned to Title Screen.');
      } else if (game.systemIndex === 5) {
        // Resume Game
        closeSystemMenu();
      }
    }
  }

  // --- TITLE SCREEN CONTROLLER ---
  function handleTitleInput(key) {
    const lower = key.toLowerCase();
    const canContinue = hasSaveData();

    if (game.state === 'GUIDE') {
      if (key === 'Escape' || key === 'Enter' || key === ' ' || lower === 'z') {
        game.state = 'TITLE';
        audio.playCancel();
      }
      return;
    }

    if (key === 'ArrowUp' || lower === 'w') {
      game.titleIndex = (game.titleIndex - 1 + 3) % 3;
      audio.playCursor();
    } else if (key === 'ArrowDown' || lower === 's') {
      game.titleIndex = (game.titleIndex + 1) % 3;
      audio.playCursor();
    } else if (key === 'Enter' || key === ' ' || lower === 'z') {
      if (game.titleIndex === 0) {
        startNewGame();
      } else if (game.titleIndex === 1) {
        if (canContinue) {
          loadGame();
        } else {
          audio.playCancel();
        }
      } else if (game.titleIndex === 2) {
        game.state = 'GUIDE';
        audio.playConfirm();
      }
    }
  }

  // --- RENDER TITLE SCREEN ---
  function renderTitleScreen(ctx, w, h) {
    // 1. Deep Atmospheric Gradient
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#06080e');
    grad.addColorStop(0.5, '#121724');
    grad.addColorStop(1, '#080a10');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Ruined City Skyline Silhouette
    ctx.fillStyle = '#0a0d14';
    ctx.fillRect(40, 260, 60, 200);
    ctx.fillRect(110, 220, 80, 240);
    ctx.fillRect(200, 280, 50, 180);
    ctx.fillRect(580, 240, 90, 220);
    ctx.fillRect(680, 200, 70, 260);
    ctx.fillRect(760, 270, 50, 190);

    // Glowing Red Blood Moon
    ctx.fillStyle = 'rgba(192, 57, 43, 0.2)';
    ctx.beginPath();
    ctx.arc(w / 2, 130, 80, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.arc(w / 2, 130, 50, 0, Math.PI * 2);
    ctx.fill();

    // 2. Main Title
    ctx.fillStyle = '#f1c40f';
    ctx.font = 'bold 36px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.shadowColor = '#000';
    ctx.shadowBlur = 10;
    ctx.fillText('CATACLYSM: ZERO HOUR', w / 2, 120);

    ctx.fillStyle = '#e74c3c';
    ctx.font = 'bold 16px Consolas, monospace';
    ctx.fillText('~ FEAR & HUNGER SURVIVAL RPG ~', w / 2, 155);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '12px Consolas, monospace';
    ctx.fillText('Survive the Ruins. Protect your Limbs. Target the Undead.', w / 2, 185);

    ctx.shadowBlur = 0; // Reset

    // 3. Selection Box
    const boxW = 280;
    const boxH = 150;
    const boxX = (w - boxW) / 2;
    const boxY = 280;
    drawWindow(ctx, boxX, boxY, boxW, boxH);

    const options = [
      { text: 'NEW GAME', enabled: true },
      { text: hasSaveData() ? 'CONTINUE' : 'CONTINUE (No Save)', enabled: hasSaveData() },
      { text: 'SURVIVAL GUIDE', enabled: true }
    ];

    options.forEach((opt, idx) => {
      const iy = boxY + 40 + idx * 36;
      const isSel = idx === game.titleIndex;

      if (!opt.enabled) {
        ctx.fillStyle = '#555e6d';
      } else if (isSel) {
        ctx.fillStyle = '#f1c40f';
      } else {
        ctx.fillStyle = '#ffffff';
      }

      ctx.font = 'bold 15px Consolas, monospace';
      ctx.textAlign = 'center';
      const prefix = isSel ? '▶ ' : '  ';
      ctx.fillText(`${prefix}[ ${opt.text} ]`, w / 2, iy);
    });

    // Footer
    ctx.fillStyle = '#64748b';
    ctx.font = '12px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('Arrow Keys / WASD: Navigate  |  [SPACE / ENTER]: Select', w / 2, h - 30);
  }

  // --- RENDER SURVIVAL GUIDE SCREEN ---
  function renderGuideScreen(ctx, w, h) {
    drawWindow(ctx, 40, 30, w - 80, h - 60);

    ctx.fillStyle = '#f1c40f';
    ctx.font = 'bold 18px Consolas, monospace';
    ctx.textAlign = 'left';
    ctx.fillText('SURVIVOR TACTICAL GUIDE', 65, 65);

    const tips = [
      '1. FEAR & HUNGER LIMB DAMAGE:',
      '   - 6 separate body zones: Head, Torso, Arms, Legs. Head/Torso at 0 HP is fatal.',
      '   - Broken arms cut attack damage (-45%). Broken legs make escape very hard.',
      '',
      '2. STEALTH [SHIFT] & MONSTER AWARENESS:',
      '   - Zombies in line of sight fill their Awareness Meter [?] and then CHASE you [!]!',
      '   - Press [SHIFT] or [F] to Sneak: awareness stays at 0% (hide behind cars/walls too).',
      '   - Attacking an unaware monster while sneaking triggers a +50% SNEAK AMBUSH!',
      '',
      '3. TARGETED COMBAT & CRAFTING [C]:',
      '   - Aim Attacks & Skills at Head (220% Crit), Arms (Disarm), or Torso.',
      '   - Guard/Rest (+SP) halves incoming damage and restores +15 SP.',
      '   - Press [C] to craft Weapons, Meds, & Battle Bombs from cans, glass, rags & wires.',
      '',
      '4. EXPLORING THE RUINED WORLD:',
      '   - Town Street links WEST to Ruined City Downtown and EAST to Forest & Bunker.',
      '   - Search Dumpsters, Cars, Crates & Herbs with [SPACE]. Rest in beds to save!'
    ];

    ctx.font = '12px Consolas, monospace';
    ctx.fillStyle = '#e2e8f0';
    tips.forEach((line, idx) => {
      ctx.fillText(line, 65, 92 + idx * 19);
    });

    ctx.fillStyle = '#f1c40f';
    ctx.font = 'bold 13px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('[SPACE / ENTER / ESC] Return to Title Screen', w / 2, h - 55);
  }

  // --- RENDER OVERWORLD & INTERIORS ---
  function render() {
    const ctx = game.ctx;
    const w = game.canvas.width;
    const h = game.canvas.height;

    if (game.state === 'TITLE') {
      renderTitleScreen(ctx, w, h);
      requestAnimationFrame(render);
      return;
    }

    if (game.state === 'GUIDE') {
      renderGuideScreen(ctx, w, h);
      requestAnimationFrame(render);
      return;
    }

    if (game.inBattle) {
      battle.render(ctx, w, h);
      requestAnimationFrame(render);
      return;
    }

    ctx.fillStyle = '#080a0f';
    ctx.fillRect(0, 0, w, h);

    const curMap = game.maps[game.currentMapId];

    // 1. Draw Map Tiles
    for (let y = 0; y < MAP_H; y++) {
      for (let x = 0; x < MAP_W; x++) {
        const px = x * TILE_SIZE;
        const py = y * TILE_SIZE;
        const tileType = curMap.grid[y][x];

        let sprKey = 'tile_void';
        if (tileType === T.GRASS) sprKey = 'tile_grass';
        else if (tileType === T.ROAD) sprKey = 'tile_road';
        else if (tileType === T.ROAD_LINE) sprKey = 'tile_road_line';
        else if (tileType === T.PAVEMENT) sprKey = 'tile_pavement';
        else if (tileType === T.WOOD_FLOOR) sprKey = 'tile_wood_floor';
        else if (tileType === T.TILED_FLOOR) sprKey = 'tile_tiled_floor';
        else if (tileType === T.WALL) sprKey = 'tile_wall';
        else if (tileType === T.ROOF) sprKey = 'tile_roof';
        else if (tileType === T.CITY_WALL) sprKey = 'tile_city_wall';
        else if (tileType === T.CITY_ROOF) sprKey = 'tile_city_roof';
        else if (tileType === T.DOOR) sprKey = 'tile_door';
        else if (tileType === T.CAR) sprKey = 'tile_car';
        else if (tileType === T.TREE) sprKey = 'tile_tree';
        else if (tileType === T.BED) sprKey = 'tile_bed';
        else if (tileType === T.DUMPSTER) sprKey = 'tile_dumpster';
        else if (tileType === T.HERBS) sprKey = 'tile_herb_patch';

        // Draw correct underlying floor for transparent sprites (Car, Tree, Dumpster, Herbs)
        if (tileType === T.CAR) {
          if (curMap.floorTile === T.PAVEMENT) {
            ctx.drawImage(Sprites.cache['tile_pavement'], px, py);
          } else if (y >= 9 && y <= 11) {
            ctx.drawImage(Sprites.cache['tile_road'], px, py);
          } else if (y === 8 || y === 12) {
            ctx.drawImage(Sprites.cache['tile_pavement'], px, py);
          } else {
            ctx.drawImage(Sprites.cache['tile_grass'], px, py);
          }
        } else if (tileType === T.TREE || tileType === T.HERBS) {
          ctx.drawImage(Sprites.cache['tile_grass'], px, py);
        } else if (tileType === T.DUMPSTER) {
          const under = (game.currentMapId === 'city_downtown') ? 'tile_pavement' : 'tile_grass';
          ctx.drawImage(Sprites.cache[under], px, py);
        }

        if (Sprites.cache[sprKey]) {
          ctx.drawImage(Sprites.cache[sprKey], px, py);
        }

        // Draw Crates
        const obj = curMap.interactables[`${x},${y}`];
        if (obj && obj.type === 'crate') {
          ctx.drawImage(Sprites.cache['tile_crate'], px, py);
        }
      }
    }

    // 2. Draw Building Signboards
    if (curMap.signs) {
      curMap.signs.forEach(sign => {
        const sx = sign.x * TILE_SIZE + 16;
        const sy = sign.y * TILE_SIZE + 16;
        ctx.font = 'bold 10px Consolas, monospace';
        ctx.textAlign = 'center';
        const textW = ctx.measureText(sign.text).width + 12;

        ctx.fillStyle = 'rgba(0, 0, 0, 0.78)';
        ctx.fillRect(sx - textW / 2, sy - 9, textW, 18);
        ctx.strokeStyle = '#f1c40f';
        ctx.lineWidth = 1;
        ctx.strokeRect(sx - textW / 2, sy - 9, textW, 18);

        ctx.fillStyle = '#f1c40f';
        ctx.fillText(sign.text, sx, sy + 4);
      });
    }

    // 3. Draw Overworld Monsters & Awareness Indicators
    curMap.monsters.forEach(m => {
      const mx = m.x * TILE_SIZE;
      const my = m.y * TILE_SIZE;
      const baseKey = m.overworldKey || 'zombie_overworld';
      const spr = Sprites.cache[`${baseKey}_${m.frame}`] || Sprites.cache[`zombie_overworld_${m.frame}`];
      if (spr) {
        ctx.drawImage(spr, mx, my);
      }

      const aw = m.awareness || 0;
      if (aw > 0) {
        // Mini Awareness Bar
        const barW = 24;
        const barX = mx + 4;
        const barY = my - 7;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.fillRect(barX - 1, barY - 1, barW + 2, 6);
        ctx.fillStyle = aw >= 100 ? '#e74c3c' : '#f1c40f';
        ctx.fillRect(barX, barY, Math.round((Math.min(100, aw) / 100) * barW), 4);

        // ? or ! Badge
        if (aw >= 100) {
          const bounce = Math.sin(Date.now() * 0.015) * 2;
          ctx.fillStyle = '#e74c3c';
          ctx.font = 'bold 14px Consolas, monospace';
          ctx.textAlign = 'center';
          ctx.fillText('!', mx + 16, barY - 4 + bounce);
        } else if (aw >= 30) {
          ctx.fillStyle = '#f1c40f';
          ctx.font = 'bold 13px Consolas, monospace';
          ctx.textAlign = 'center';
          ctx.fillText('?', mx + 16, barY - 4);
        }
      }
    });

    // 4. Draw Player Sprite (crouched/translucent aura when Sneaking!)
    const pSprKey = `player_${game.player.dir}_${game.player.frame}`;
    const pSpr = Sprites.cache[pSprKey] || Sprites.cache['player_down_0'];
    if (pSpr) {
      const px = game.player.x * TILE_SIZE;
      const py = game.player.y * TILE_SIZE + (game.player.sneaking ? 2 : 0);
      if (game.player.sneaking) {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(px + 16, game.player.y * TILE_SIZE + 28, 13, 5, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.save();
        ctx.globalAlpha = 0.82;
        ctx.drawImage(pSpr, px, py);
        ctx.restore();
      } else {
        ctx.drawImage(pSpr, px, py);
      }
    }

    // 5. Action Prompt Bubble
    const offset = getFacingOffset(game.player.dir);
    const fx = game.player.x + offset.x;
    const fy = game.player.y + offset.y;

    const portal = curMap.portals.find(p => p.x === fx && p.y === fy);
    const interactObj = curMap.interactables[`${fx},${fy}`];
    const monsterAhead = curMap.monsters.find(m => m.x === fx && m.y === fy);

    if (portal || interactObj || monsterAhead) {
      let promptText = '[SPACE]';
      if (portal) promptText = `[SPACE: ${portal.label}]`;
      else if (interactObj) promptText = `[SPACE: Search ${interactObj.name}]`;
      else if (monsterAhead) promptText = `[SPACE: Attack ${monsterAhead.name}]`;

      const bubbleX = game.player.x * TILE_SIZE + 16;
      const bubbleY = game.player.y * TILE_SIZE - 12 + Math.sin(Date.now() * 0.008) * 2;

      ctx.font = 'bold 11px Consolas, monospace';
      ctx.textAlign = 'center';
      const pw = ctx.measureText(promptText).width + 12;

      ctx.fillStyle = 'rgba(10, 15, 25, 0.9)';
      ctx.fillRect(bubbleX - pw / 2, bubbleY - 12, pw, 18);
      ctx.strokeStyle = '#f1c40f';
      ctx.lineWidth = 1;
      ctx.strokeRect(bubbleX - pw / 2, bubbleY - 12, pw, 18);

      ctx.fillStyle = '#f1c40f';
      ctx.fillText(promptText, bubbleX, bubbleY + 2);
    }

    // 6. Overworld HUD
    renderOverworldHUD(ctx, w);

    // 7. Dialogue Window
    if (game.dialog) {
      renderDialogue(ctx, w, h);
      game.dialog.timer--;
      if (game.dialog.timer <= 0) game.dialog = null;
    }

    // 8. Inventory, Crafting & System Menus
    if (game.inventoryOpen) {
      renderInventory(ctx, w, h);
    } else if (game.craftingOpen) {
      renderCrafting(ctx, w, h);
    } else if (game.systemMenuOpen) {
      renderSystemMenu(ctx, w, h);
    }

    requestAnimationFrame(render);
  }

  function drawWindow(ctx, x, y, w, h) {
    const grad = ctx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, '#102e6e');
    grad.addColorStop(1, '#061334');
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);

    ctx.strokeStyle = '#5a84db';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 4, y + 4, w - 8, h - 8);
  }

  function renderOverworldHUD(ctx, w) {
    drawWindow(ctx, 10, 8, 668, 52);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px Consolas, monospace';
    ctx.textAlign = 'left';

    const curMapName = game.maps[game.currentMapId].name;
    ctx.fillText(`${curMapName} | HP: ${game.player.hp}/${game.player.maxHp} | SP: ${game.player.sp}/${game.player.maxSp}`, 22, 25);

    const hColor = game.player.hunger > 50 ? '#2ecc71' : (game.player.hunger > 25 ? '#f39c12' : '#e74c3c');
    const tColor = game.player.thirst > 50 ? '#3498db' : (game.player.thirst > 25 ? '#f39c12' : '#e74c3c');

    ctx.fillStyle = hColor;
    ctx.fillText(`Hunger: ${game.player.hunger}%`, 22, 45);

    ctx.fillStyle = tColor;
    ctx.fillText(`Thirst: ${game.player.thirst}%`, 120, 45);

    const wieldName = game.player.wielded ? game.player.wielded.name : 'Bare Fists';
    ctx.fillStyle = '#f1c40f';
    ctx.fillText(`Wield: ${wieldName}`, 215, 45);

    ctx.fillStyle = '#94a3b8';
    ctx.fillText(`[TAB] Inv | [C] Craft | [ESC] Menu`, 420, 45);

    // Top-Right Stealth & Awareness Meter Window
    const stX = 686;
    const stW = 136;
    drawWindow(ctx, stX, 8, stW, 52);

    const curMap = game.maps[game.currentMapId];
    const maxAw = (curMap && curMap.monsters && curMap.monsters.length > 0)
      ? Math.max(...curMap.monsters.map(m => m.awareness || 0))
      : 0;

    ctx.font = 'bold 11px Consolas, monospace';
    ctx.textAlign = 'left';
    ctx.fillStyle = game.player.sneaking ? '#38bdf8' : '#f1c40f';
    ctx.fillText(game.player.sneaking ? 'SNEAK [SHIFT]' : 'WALK  [SHIFT]', stX + 10, 24);

    const awColor = maxAw >= 100 ? '#e74c3c' : (maxAw >= 30 ? '#f1c40f' : '#2ecc71');
    const awLabel = maxAw >= 100 ? 'CHASE!' : (maxAw >= 30 ? 'ALERT?' : 'SAFE');
    ctx.fillStyle = awColor;
    ctx.fillText(awLabel, stX + 10, 44);

    // Awareness bar next to label
    ctx.fillStyle = '#1c2128';
    ctx.fillRect(stX + 60, 36, 64, 8);
    ctx.fillStyle = awColor;
    ctx.fillRect(stX + 60, 36, Math.round((Math.min(100, maxAw) / 100) * 64), 8);
  }

  function renderDialogue(ctx, w, h) {
    const boxW = w - 40;
    const boxH = 86;
    const boxX = 20;
    const boxY = h - boxH - 16;

    drawWindow(ctx, boxX, boxY, boxW, boxH);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px Consolas, monospace';
    ctx.textAlign = 'left';

    const lines = game.dialog.text.split('\n');
    lines.forEach((line, idx) => {
      ctx.fillText(line, boxX + 16, boxY + 26 + idx * 21);
    });
  }

  // --- 1. RENDER INVENTORY & STATUS SCREEN (TAB / I) ---
  function renderInventory(ctx, w, h) {
    const boxW = 620;
    const boxH = 430;
    const boxX = (w - boxW) / 2;
    const boxY = (h - boxH) / 2;

    drawWindow(ctx, boxX, boxY, boxW, boxH);

    ctx.fillStyle = '#f1c40f';
    ctx.font = 'bold 15px Consolas, monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`SURVIVOR STATUS & INVENTORY`, boxX + 20, boxY + 28);

    ctx.strokeStyle = '#34495e';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(boxX + 270, boxY + 40);
    ctx.lineTo(boxX + 270, boxY + boxH - 35);
    ctx.stroke();

    // LEFT COLUMN: FEAR & HUNGER LIMBS & VITALS
    const leftX = boxX + 20;

    ctx.fillStyle = '#58a6ff';
    ctx.font = 'bold 12px Consolas, monospace';
    ctx.fillText(`SURVIVOR VITALS:`, leftX, boxY + 55);

    // HP Bar
    ctx.fillStyle = '#ffffff';
    ctx.font = '12px Consolas, monospace';
    ctx.fillText(`HP: ${game.player.hp}/${game.player.maxHp}`, leftX, boxY + 75);
    const hpRatio = game.player.hp / game.player.maxHp;
    ctx.fillStyle = '#1c2128';
    ctx.fillRect(leftX + 90, boxY + 66, 130, 8);
    ctx.fillStyle = hpRatio > 0.3 ? '#2ecc71' : '#e74c3c';
    ctx.fillRect(leftX + 90, boxY + 66, Math.round(130 * hpRatio), 8);

    // SP Bar
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`SP: ${game.player.sp}/${game.player.maxSp}`, leftX, boxY + 95);
    const spRatio = game.player.sp / game.player.maxSp;
    ctx.fillStyle = '#1c2128';
    ctx.fillRect(leftX + 90, boxY + 86, 130, 8);
    ctx.fillStyle = '#3498db';
    ctx.fillRect(leftX + 90, boxY + 86, Math.round(130 * spRatio), 8);

    // Hunger & Thirst
    const hColor = game.player.hunger > 50 ? '#2ecc71' : (game.player.hunger > 25 ? '#f39c12' : '#e74c3c');
    const tColor = game.player.thirst > 50 ? '#3498db' : (game.player.thirst > 25 ? '#f39c12' : '#e74c3c');
    ctx.fillStyle = hColor;
    ctx.fillText(`Hunger: ${game.player.hunger}%`, leftX, boxY + 120);
    ctx.fillStyle = tColor;
    ctx.fillText(`Thirst: ${game.player.thirst}%`, leftX + 110, boxY + 120);

    // Fear & Hunger Limbs Header
    ctx.fillStyle = '#58a6ff';
    ctx.font = 'bold 12px Consolas, monospace';
    ctx.fillText(`BODY INTEGRITY (Limbs):`, leftX, boxY + 152);

    const limbs = game.player.limbs;
    const limbList = [
      { key: 'head', label: 'Head' },
      { key: 'torso', label: 'Torso' },
      { key: 'larm', label: 'Left Arm' },
      { key: 'rarm', label: 'Right Arm' },
      { key: 'lleg', label: 'Left Leg' },
      { key: 'rleg', label: 'Right Leg' }
    ];

    limbList.forEach((item, idx) => {
      const ly = boxY + 175 + idx * 24;
      const lData = limbs[item.key];
      const ratio = lData.hp / lData.max;
      const color = ratio <= 0 ? '#e74c3c' : (ratio < 0.4 ? '#f39c12' : '#2ecc71');
      const text = ratio <= 0 ? `${item.label}: CRIPPLED` : `${item.label}: ${lData.hp}/${lData.max}`;

      ctx.fillStyle = color;
      ctx.font = '12px Consolas, monospace';
      ctx.fillText(text, leftX, ly);

      ctx.fillStyle = '#1c2128';
      ctx.fillRect(leftX + 130, ly - 9, 90, 6);
      ctx.fillStyle = color;
      ctx.fillRect(leftX + 130, ly - 9, Math.round(90 * Math.max(0, ratio)), 6);
    });

    const wieldName = game.player.wielded ? game.player.wielded.name : 'Bare Fists';
    ctx.fillStyle = '#f1c40f';
    ctx.font = '12px Consolas, monospace';
    ctx.fillText(`Wielding: ${wieldName}`, leftX, boxY + 345);

    // RIGHT COLUMN: SCROLLABLE BACKPACK INVENTORY
    const rightX = boxX + 290;

    const inv = game.player.inventory;
    const totalCount = inv.length;
    ctx.fillStyle = '#58a6ff';
    ctx.font = 'bold 12px Consolas, monospace';
    ctx.fillText(`BACKPACK (${totalCount} Items):`, rightX, boxY + 55);

    const maxVisible = 6;
    const scrollOffset = Math.max(0, Math.min(game.invIndex - (maxVisible - 1), Math.max(0, totalCount - maxVisible)));

    if (totalCount === 0) {
      ctx.fillStyle = '#7f8c8d';
      ctx.font = '13px Consolas, monospace';
      ctx.fillText(`Your backpack is completely empty.`, rightX, boxY + 85);
    } else {
      for (let i = 0; i < maxVisible; i++) {
        const itemIdx = scrollOffset + i;
        if (itemIdx >= totalCount) break;

        const isSel = itemIdx === game.invIndex;
        const iy = boxY + 85 + i * 24;

        if (isSel) {
          ctx.fillStyle = 'rgba(241, 196, 15, 0.2)';
          ctx.fillRect(rightX - 5, iy - 14, 305, 20);
          ctx.fillStyle = '#f1c40f';
        } else {
          ctx.fillStyle = '#ffffff';
        }

        ctx.font = '13px Consolas, monospace';
        const prefix = isSel ? '▶ ' : '  ';
        const item = inv[itemIdx];
        const isWielded = game.player.wielded && (
          game.player.wielded === item ||
          (game.player.wielded.instanceId && game.player.wielded.instanceId === item.instanceId)
        );
        const isEquip = isWielded ? ' [EQUIPPED]' : '';
        ctx.fillText(`${prefix}${item.name}${isEquip}`, rightX, iy);
      }

      // ITEM DETAIL PREVIEW BOX WITH PROPER WORD WRAPPING
      const selItem = inv[game.invIndex];
      const detailY = boxY + 245;

      ctx.fillStyle = 'rgba(16, 46, 110, 0.4)';
      ctx.fillRect(rightX, detailY, 305, 100);
      ctx.strokeStyle = '#34495e';
      ctx.strokeRect(rightX, detailY, 305, 100);

      if (selItem) {
        ctx.fillStyle = '#f1c40f';
        ctx.font = 'bold 12px Consolas, monospace';
        ctx.fillText(selItem.name, rightX + 10, detailY + 20);

        let statText = '';
        if (selItem.type === 'weapon') {
          statText = `Weapon | Bash: ${selItem.bash || 0} | Cut: ${selItem.cut || 0} | Pierce: ${selItem.pierce || 0}`;
        } else if (selItem.type === 'throwable') {
          statText = `Battle Throwable | Deals ${selItem.damage} DMG${selItem.cripples ? ' + Cripple' : ''}`;
        } else if (selItem.type === 'material') {
          statText = `Component | Used in [C] Crafting Bench`;
        } else if (selItem.healAmount) {
          statText = `Medical | +${selItem.healAmount} HP${selItem.spRelief ? ` | +${selItem.spRelief} SP` : ''}`;
        } else if (selItem.hungerRelief || selItem.thirstRelief) {
          statText = `Food/Drink | Hunger:+${selItem.hungerRelief || 0}% | Thirst:+${selItem.thirstRelief || 0}%`;
        } else {
          statText = `Utility`;
        }
        ctx.fillStyle = '#39c5cf';
        ctx.font = '11px Consolas, monospace';
        ctx.fillText(statText, rightX + 10, detailY + 38);

        ctx.fillStyle = '#d0d7de';
        ctx.font = '11px Consolas, monospace';
        const desc = selItem.desc || 'A scavenged survivor item.';
        drawWrappedText(ctx, desc, rightX + 10, detailY + 56, 280, 15);
      }
    }

    // Bottom Footer
    ctx.fillStyle = '#95a5a6';
    ctx.font = '11px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`[SPACE/ENTER] Use/Equip  |  [C] Open Crafting  |  [TAB/ESC] Close`, boxX + boxW / 2, boxY + boxH - 12);
  }

  // --- 1B. RENDER FIELD CRAFTING BENCH (C) ---
  function renderCrafting(ctx, w, h) {
    const boxW = 680;
    const boxH = 440;
    const boxX = (w - boxW) / 2;
    const boxY = (h - boxH) / 2;

    drawWindow(ctx, boxX, boxY, boxW, boxH);

    ctx.fillStyle = '#f1c40f';
    ctx.font = 'bold 15px Consolas, monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`FIELD CRAFTING BENCH (${RECIPES.length} Blueprints)`, boxX + 20, boxY + 28);

    ctx.strokeStyle = '#34495e';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(boxX + 325, boxY + 42);
    ctx.lineTo(boxX + 325, boxY + boxH - 34);
    ctx.stroke();

    // LEFT COLUMN: SCROLLABLE RECIPE LIST
    const leftX = boxX + 20;
    const maxVisible = 11;
    const total = RECIPES.length;
    const scrollOffset = Math.max(0, Math.min(game.craftIndex - (maxVisible - 1), Math.max(0, total - maxVisible)));

    ctx.fillStyle = '#58a6ff';
    ctx.font = 'bold 12px Consolas, monospace';
    ctx.fillText(`RECIPES:`, leftX, boxY + 54);

    for (let i = 0; i < maxVisible; i++) {
      const rIdx = scrollOffset + i;
      if (rIdx >= total) break;

      const rec = RECIPES[rIdx];
      const ready = canCraft(rec);
      const isSel = rIdx === game.craftIndex;
      const ry = boxY + 82 + i * 28;

      if (isSel) {
        ctx.fillStyle = 'rgba(241, 196, 15, 0.22)';
        ctx.fillRect(leftX - 6, ry - 14, 300, 22);
      }

      ctx.font = '12px Consolas, monospace';
      ctx.textAlign = 'left';
      const prefix = isSel ? '▶ ' : '  ';
      ctx.fillStyle = isSel ? '#f1c40f' : (ready ? '#ffffff' : '#64748b');
      ctx.fillText(`${prefix}${rec.name}`, leftX, ry);

      if (ready) {
        ctx.fillStyle = '#2ecc71';
        ctx.font = 'bold 10px Consolas, monospace';
        ctx.textAlign = 'right';
        ctx.fillText('[CRAFT]', leftX + 288, ry);
      }
    }

    // RIGHT COLUMN: BLUEPRINT PREVIEW & COMPONENT CHECKLIST
    const rightX = boxX + 345;
    const selRec = RECIPES[game.craftIndex];

    ctx.fillStyle = '#58a6ff';
    ctx.font = 'bold 12px Consolas, monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`BLUEPRINT & COMPONENTS:`, rightX, boxY + 54);

    if (selRec) {
      const resultTemplate = ITEMS[selRec.resultId];
      const ready = canCraft(selRec);

      // Output Summary Box
      ctx.fillStyle = 'rgba(16, 46, 110, 0.45)';
      ctx.fillRect(rightX, boxY + 68, 315, 130);
      ctx.strokeStyle = ready ? '#2ecc71' : '#34495e';
      ctx.strokeRect(rightX, boxY + 68, 315, 130);

      ctx.fillStyle = '#f1c40f';
      ctx.font = 'bold 13px Consolas, monospace';
      ctx.fillText(`${selRec.name}`, rightX + 10, boxY + 88);

      let outStats = `Category: ${selRec.category}`;
      if (resultTemplate) {
        if (resultTemplate.type === 'weapon') {
          outStats = `Weapon | Bash:${resultTemplate.bash || 0} Cut:${resultTemplate.cut || 0} Pierce:${resultTemplate.pierce || 0}`;
        } else if (resultTemplate.type === 'throwable') {
          outStats = `Battle Bomb | ${resultTemplate.damage} DMG${resultTemplate.cripples ? ' + Cripple' : ''}`;
        } else if (resultTemplate.healAmount && resultTemplate.thirstRelief) {
          outStats = `Tonic | +${resultTemplate.thirstRelief}% Thirst +${resultTemplate.spRelief || 0} SP`;
        } else if (resultTemplate.healAmount) {
          outStats = `Medical | +${resultTemplate.healAmount} HP${resultTemplate.repairsCrippled ? ' (Fixes Cripple!)' : ''}`;
        } else if (resultTemplate.thirstRelief) {
          outStats = `Hydration | +${resultTemplate.thirstRelief}% Thirst +${resultTemplate.hungerRelief || 0}% Hunger`;
        }
      }
      ctx.fillStyle = '#39c5cf';
      ctx.font = '11px Consolas, monospace';
      ctx.fillText(outStats, rightX + 10, boxY + 108);

      ctx.fillStyle = '#d0d7de';
      ctx.font = '11px Consolas, monospace';
      drawWrappedText(ctx, selRec.desc, rightX + 10, boxY + 130, 295, 15);

      // Required Ingredients Checklist
      ctx.fillStyle = '#58a6ff';
      ctx.font = 'bold 12px Consolas, monospace';
      ctx.fillText(`REQUIRED COMPONENTS:`, rightX, boxY + 225);

      selRec.inputs.forEach((inp, idx) => {
        const iy = boxY + 250 + idx * 28;
        const have = countItem(inp.id);
        const ok = have >= inp.count;
        const matName = ITEMS[inp.id] ? ITEMS[inp.id].name : inp.id;

        ctx.fillStyle = 'rgba(15, 23, 42, 0.5)';
        ctx.fillRect(rightX, iy - 14, 315, 22);

        ctx.fillStyle = ok ? '#2ecc71' : '#e74c3c';
        ctx.font = '12px Consolas, monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`${ok ? '✓' : '✗'} ${matName}`, rightX + 8, iy);

        ctx.textAlign = 'right';
        ctx.fillText(`(${have}/${inp.count})`, rightX + 306, iy);
      });

      // Craft Action Prompt
      ctx.textAlign = 'center';
      ctx.font = 'bold 13px Consolas, monospace';
      ctx.fillStyle = ready ? '#2ecc71' : '#94a3b8';
      ctx.fillText(ready ? '▶ Press [SPACE / ENTER] to Craft!' : 'Missing required components', rightX + 157, boxY + 382);
    }

    // Footer
    ctx.fillStyle = '#95a5a6';
    ctx.font = '11px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`[UP/DOWN] Recipe  |  [SPACE/ENTER] Craft  |  [TAB] Inventory  |  [C/ESC] Close`, boxX + boxW / 2, boxY + boxH - 12);
  }

  // --- 2. RENDER SYSTEM / PAUSE MENU (ESC) ---
  function renderSystemMenu(ctx, w, h) {
    const boxW = 380;
    const boxH = 290;
    const boxX = (w - boxW) / 2;
    const boxY = (h - boxH) / 2;

    drawWindow(ctx, boxX, boxY, boxW, boxH);

    ctx.fillStyle = '#f1c40f';
    ctx.font = 'bold 16px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`SYSTEM / PAUSE MENU`, w / 2, boxY + 32);

    const audioOn = audio.enabled;
    const canLoad = hasSaveData();

    const options = [
      { text: '💾 Save Game Progress', enabled: true },
      { text: canLoad ? '📂 Load Saved Game' : '📂 Load Saved Game (Empty)', enabled: canLoad },
      { text: `🔊 Audio Effects: ${audioOn ? '[ON]' : '[MUTED]'}`, enabled: true },
      { text: '📜 Survival Guide & Controls', enabled: true },
      { text: '🚪 Return to Title Screen', enabled: true },
      { text: '▶ Resume Game', enabled: true }
    ];

    options.forEach((opt, idx) => {
      const iy = boxY + 70 + idx * 30;
      const isSel = idx === game.systemIndex;

      if (!opt.enabled) {
        ctx.fillStyle = '#64748b';
      } else if (isSel) {
        ctx.fillStyle = '#f1c40f';
      } else {
        ctx.fillStyle = '#ffffff';
      }

      ctx.font = '14px Consolas, monospace';
      ctx.textAlign = 'left';
      const prefix = isSel ? '▶ ' : '  ';
      ctx.fillText(`${prefix}${opt.text}`, boxX + 35, iy);
    });

    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`[UP / DOWN] Select  |  [SPACE / ENTER] Confirm  |  [ESC] Close`, w / 2, boxY + boxH - 14);
  }

  // --- KEYBOARD SETUP ---
  function setupInput() {
    window.addEventListener('keydown', (e) => {
      audio.init();

      if (game.state === 'TITLE' || game.state === 'GUIDE') {
        handleTitleInput(e.key);
        return;
      }

      if (game.inBattle) {
        battle.handleInput(e.key);
        return;
      }

      if (game.inventoryOpen) {
        if (e.key === 'Tab' || e.key === ' ' || e.key.startsWith('Arrow')) e.preventDefault();
        handleInventoryInput(e.key);
        return;
      }

      if (game.craftingOpen) {
        if (e.key === 'Tab' || e.key === ' ' || e.key.startsWith('Arrow')) e.preventDefault();
        handleCraftingInput(e.key);
        return;
      }

      if (game.systemMenuOpen) {
        if (e.key === 'Tab' || e.key === ' ' || e.key.startsWith('Arrow')) e.preventDefault();
        handleSystemMenuInput(e.key);
        return;
      }

      if (e.key === 'Tab' || e.key.toLowerCase() === 'i') {
        e.preventDefault();
        openInventory();
        return;
      }

      if (e.key.toLowerCase() === 'c') {
        e.preventDefault();
        openCrafting();
        return;
      }

      if (e.key === 'Shift' || e.key.toLowerCase() === 'f') {
        e.preventDefault();
        toggleSneak();
        return;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        openSystemMenu();
        return;
      }

      if (e.key === ' ' || e.key === 'Enter' || e.key.toLowerCase() === 'e' || e.key.toLowerCase() === 'z') {
        e.preventDefault();
        interact();
        return;
      }

      const key = e.key;
      const lower = key.toLowerCase();

      if (key === 'ArrowUp' || lower === 'w') {
        e.preventDefault();
        movePlayer(0, -1, 'up');
      } else if (key === 'ArrowDown' || lower === 's') {
        e.preventDefault();
        movePlayer(0, 1, 'down');
      } else if (key === 'ArrowLeft' || lower === 'a') {
        e.preventDefault();
        movePlayer(-1, 0, 'left');
      } else if (key === 'ArrowRight' || lower === 'd') {
        e.preventDefault();
        movePlayer(1, 0, 'right');
      }
    });
  }

  // --- BOOTSTRAP ---
  window.addEventListener('DOMContentLoaded', () => {
    game.canvas = document.getElementById('game-canvas');
    game.canvas.width = MAP_W * TILE_SIZE; // 832px
    game.canvas.height = MAP_H * TILE_SIZE; // 576px
    game.ctx = game.canvas.getContext('2d');

    Sprites.init();
    buildAllMaps();
    setupInput();

    // Real-time awareness & chase patrol tick (650ms)
    setInterval(() => {
      if (
        game.state === 'PLAYING' &&
        !game.inBattle &&
        !game.inventoryOpen &&
        !game.craftingOpen &&
        !game.systemMenuOpen
      ) {
        updateMonstersAndAwareness(false);
      }
    }, 650);

    render();
  });

})();
