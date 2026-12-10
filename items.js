// Items Catalog & Crafting System for Cataclysm: Zero Hour

const ITEMS = {
  // --- WEAPONS ---
  pocket_knife: {
    id: 'pocket_knife',
    name: 'Pocket Knife',
    symbol: '/',
    color: '#d0d7de',
    type: 'weapon',
    bash: 1,
    cut: 6,
    pierce: 5,
    speed: 80,
    desc: 'A small folding utility knife. Fast, sharp, and easy to conceal.'
  },
  glass_shiv: {
    id: 'glass_shiv',
    name: 'Wrapped Glass Shiv',
    symbol: '/',
    color: '#79c0ff',
    type: 'weapon',
    bash: 1,
    cut: 9,
    pierce: 10,
    speed: 85,
    desc: 'Broken bottle shard wrapped tightly in cloth grip. Cheap, vicious makeshift blade.'
  },
  pipe: {
    id: 'pipe',
    name: 'Iron Pipe',
    symbol: '/',
    color: '#8b949e',
    type: 'weapon',
    bash: 14,
    cut: 0,
    pierce: 0,
    speed: 110,
    desc: 'A heavy length of galvanized steel pipe. Deals substantial blunt trauma.'
  },
  crowbar: {
    id: 'crowbar',
    name: 'Crowbar',
    symbol: '/',
    color: '#d29922',
    type: 'weapon',
    bash: 12,
    cut: 0,
    pierce: 3,
    speed: 105,
    canPry: true,
    desc: 'Sturdy tool of hardened steel. Great for cracking skulls and prying doors open.'
  },
  baseball_bat: {
    id: 'baseball_bat',
    name: 'Baseball Bat',
    symbol: '/',
    color: '#e3b341',
    type: 'weapon',
    bash: 16,
    cut: 0,
    pierce: 0,
    speed: 115,
    desc: 'Wooden sports bat. Excellent kinetic transfer on impact.'
  },
  spiked_club: {
    id: 'spiked_club',
    name: 'Spiked Nail Club',
    symbol: '/',
    color: '#e67e22',
    type: 'weapon',
    bash: 18,
    cut: 0,
    pierce: 6,
    speed: 115,
    desc: 'Heavy branch studded with steel nails. Punches straight through rotting bone.'
  },
  makeshift_spear: {
    id: 'makeshift_spear',
    name: 'Makeshift Spear',
    symbol: '/',
    color: '#58a6ff',
    type: 'weapon',
    bash: 3,
    cut: 0,
    pierce: 18,
    speed: 110,
    reach: true,
    desc: 'A sturdy branch tipped with honed scrap metal and bound with cloth.'
  },
  machete: {
    id: 'machete',
    name: 'Machete',
    symbol: '/',
    color: '#f85149',
    type: 'weapon',
    bash: 2,
    cut: 20,
    pierce: 6,
    speed: 95,
    desc: 'Heavy jungle knife. Slices through zombie flesh with brutal efficiency.'
  },
  scrap_cleaver: {
    id: 'scrap_cleaver',
    name: 'Scrap Saw Cleaver',
    symbol: '/',
    color: '#ff7b72',
    type: 'weapon',
    bash: 4,
    cut: 24,
    pierce: 5,
    speed: 100,
    desc: 'Two jagged steel plates taped to a reinforced handle. Terrifying cutting power.'
  },
  stun_baton: {
    id: 'stun_baton',
    name: 'Voltaic Stun Baton',
    symbol: '/',
    color: '#39c5cf',
    type: 'weapon',
    bash: 22,
    cut: 0,
    pierce: 12,
    speed: 90,
    desc: 'Iron pipe jury-rigged with live batteries and copper coils. Electrocutes targets.'
  },

  // --- COMBAT THROWABLES (CRAFTABLE) ---
  molotov: {
    id: 'molotov',
    name: 'Molotov Cocktail',
    symbol: '*',
    color: '#ff7b72',
    type: 'throwable',
    damage: 55,
    desc: 'Glass bottle filled with alcohol and a cloth fuse. Shatters in flames for 55 battle damage.'
  },
  shrapnel_bomb: {
    id: 'shrapnel_bomb',
    name: 'Nail Can Bomb',
    symbol: '*',
    color: '#f39c12',
    type: 'throwable',
    damage: 65,
    cripples: true,
    desc: 'Tin can packed with nails and volatile fuel. Blasts 65 damage & shreds enemy claws.'
  },
  shock_grenade: {
    id: 'shock_grenade',
    name: 'Arc Shock Bomb',
    symbol: '*',
    color: '#39c5cf',
    type: 'throwable',
    damage: 70,
    cripples: true,
    desc: 'Overloaded power cell inside a wired tin shell. Deals 70 damage & paralyzes enemy limbs.'
  },

  // --- MEDICAL & SURVIVAL CONSUMABLES ---
  bandage: {
    id: 'bandage',
    name: 'Sterile Bandage',
    symbol: '%',
    color: '#ffffff',
    type: 'medical',
    healAmount: 20,
    desc: 'Antiseptic gauze. Bandages wounded limbs and restores +20 HP.'
  },
  herbal_poultice: {
    id: 'herbal_poultice',
    name: 'Herbal Poultice',
    symbol: '%',
    color: '#2ecc71',
    type: 'medical',
    healAmount: 28,
    spRelief: 12,
    desc: 'Crushed medicinal herbs wrapped in cloth. Heals +28 HP to limbs and +12 SP.'
  },
  antiseptic_dressing: {
    id: 'antiseptic_dressing',
    name: 'Field Antiseptic Wrap',
    symbol: '+',
    color: '#58a6ff',
    type: 'medical',
    healAmount: 42,
    desc: 'Alcohol-sterilized trauma wrap. Prevents infection and restores +42 HP to limbs.'
  },
  limb_splint: {
    id: 'limb_splint',
    name: 'Improvised Limb Splint',
    symbol: '=',
    color: '#f1c40f',
    type: 'medical',
    healAmount: 35,
    repairsCrippled: true,
    desc: 'Sturdy wood splint secured with duct tape. Stabilizes crippled limbs (+35 HP).'
  },
  painkillers: {
    id: 'painkillers',
    name: 'Bottle of Painkillers',
    symbol: '!',
    color: '#bc8cff',
    type: 'medical',
    healAmount: 18,
    spRelief: 20,
    desc: 'Prescription analgesics. Numbs pain, heals +18 HP, and restores +20 SP.'
  },
  clean_water: {
    id: 'clean_water',
    name: 'Clean Water (500ml)',
    symbol: '~',
    color: '#39c5cf',
    type: 'food',
    thirstRelief: 45,
    desc: 'Safe, purified drinking water in a sealed plastic bottle.'
  },
  herbal_tea: {
    id: 'herbal_tea',
    name: 'Infused Herbal Tonic',
    symbol: '~',
    color: '#3fb950',
    type: 'food',
    thirstRelief: 40,
    hungerRelief: 15,
    spRelief: 20,
    healAmount: 10,
    desc: 'Bottled medicinal brew. Quenches thirst (+40%), feeds (+15%), and restores +20 SP.'
  },
  dirty_water: {
    id: 'dirty_water',
    name: 'Murky Water Bottle',
    symbol: '~',
    color: '#8b949e',
    type: 'food',
    thirstRelief: 20,
    nauseaDamage: 6,
    desc: 'Unfiltered city water. Unsafe to drink raw (-6 HP), or purify with Rag / Alcohol.'
  },
  canned_beans: {
    id: 'canned_beans',
    name: 'Canned Beans',
    symbol: '%',
    color: '#d29922',
    type: 'food',
    hungerRelief: 40,
    thirstRelief: 10,
    desc: 'Pre-cooked pinto beans in rich tomato sauce. High calorie and nutritious.'
  },
  energy_bar: {
    id: 'energy_bar',
    name: 'Survival Ration Bar',
    symbol: '%',
    color: '#3fb950',
    type: 'food',
    hungerRelief: 25,
    spRelief: 30,
    desc: 'Dense carbohydrate bar. Restores +30 SP and suppresses hunger.'
  },

  // --- RAW MATERIALS & SCAVENGED COMPONENTS (ALL USEFUL FOR CRAFTING!) ---
  rag: {
    id: 'rag',
    name: 'Cotton Rag',
    symbol: '=',
    color: '#d0d7de',
    type: 'material',
    desc: 'Torn cloth. Craft into bandages, shivs, molotovs, splints, or water filters.'
  },
  heavy_stick: {
    id: 'heavy_stick',
    name: 'Sturdy Heavy Stick',
    symbol: '/',
    color: '#8b5a2b',
    type: 'material',
    desc: 'Solid branch or plank. Shape into spears, spiked clubs, or limb splints.'
  },
  scrap_metal: {
    id: 'scrap_metal',
    name: 'Piece of Scrap Metal',
    symbol: ',',
    color: '#8b949e',
    type: 'material',
    desc: 'Jagged steel fragment. Forge into spears, cleavers, or heavy blades.'
  },
  nails: {
    id: 'nails',
    name: 'Box of Nails',
    symbol: ';',
    color: '#768390',
    type: 'material',
    desc: 'Steel carpenter nails. Reinforce clubs or pack into shrapnel bombs.'
  },
  tin_can: {
    id: 'tin_can',
    name: 'Empty Tin Can',
    symbol: 'o',
    color: '#95a5a6',
    type: 'material',
    desc: 'Discarded metal tin. Melt/flatten into scrap metal or build explosive shells.'
  },
  plastic_bottle: {
    id: 'plastic_bottle',
    name: 'Empty Plastic Bottle',
    symbol: 'U',
    color: '#79c0ff',
    type: 'material',
    desc: 'Reusable plastic container. Combine with herbs to brew Infused Herbal Tonic.'
  },
  glass_shard: {
    id: 'glass_shard',
    name: 'Broken Glass Shard',
    symbol: '^',
    color: '#a9cce3',
    type: 'material',
    desc: 'Razor-sharp bottle shard. Wrap into a Glass Shiv or pack into a Molotov.'
  },
  duct_tape: {
    id: 'duct_tape',
    name: 'Roll of Duct Tape',
    symbol: '0',
    color: '#bdc3c7',
    type: 'material',
    desc: 'Industrial adhesive tape. Essential for advanced weapons, cleavers, and splints.'
  },
  alcohol: {
    id: 'alcohol',
    name: 'Rubbing Alcohol',
    symbol: '!',
    color: '#58a6ff',
    type: 'material',
    desc: 'High-proof medical ethanol. Craft antiseptic wraps, clean water, or Molotovs.'
  },
  herbs: {
    id: 'herbs',
    name: 'Wild Medicinal Herbs',
    symbol: '*',
    color: '#2ecc71',
    type: 'material',
    desc: 'Aromatic healing leaves. Craft Herbal Poultices or Infused Herbal Tonics.'
  },
  battery: {
    id: 'battery',
    name: 'Heavy Power Cell',
    symbol: '+',
    color: '#f1c40f',
    type: 'material',
    desc: 'High-voltage battery pack. Powers Voltaic Stun Batons or Arc Shock Bombs.'
  },
  wire: {
    id: 'wire',
    name: 'Copper Wire Coil',
    symbol: '~',
    color: '#d35400',
    type: 'material',
    desc: 'Salvaged electrical wiring. Conducts power for stun batons and shock bombs.'
  }
};

// Crafting Recipes (sorted logically: Medical/Survival, Weapons, Throwables, Material Salvage)
const RECIPES = [
  // --- MEDICAL & SURVIVAL ---
  {
    resultId: 'bandage',
    name: 'Sterile Bandage (x2)',
    resultCount: 2,
    category: 'Medical',
    desc: 'Fold and twist clean rags into two emergency trauma dressings.',
    inputs: [
      { id: 'rag', count: 2 }
    ]
  },
  {
    resultId: 'herbal_poultice',
    name: 'Herbal Poultice',
    resultCount: 1,
    category: 'Medical',
    desc: 'Crush wild medicinal herbs into cloth to heal +28 HP and +12 SP.',
    inputs: [
      { id: 'herbs', count: 1 },
      { id: 'rag', count: 1 }
    ]
  },
  {
    resultId: 'antiseptic_dressing',
    name: 'Field Antiseptic Wrap',
    resultCount: 1,
    category: 'Medical',
    desc: 'Soak cloth in strong rubbing alcohol for deep wound sterilization (+42 HP).',
    inputs: [
      { id: 'alcohol', count: 1 },
      { id: 'rag', count: 1 }
    ]
  },
  {
    resultId: 'limb_splint',
    name: 'Improvised Limb Splint',
    resultCount: 1,
    category: 'Medical',
    desc: 'Bind a sturdy stick with cloth and tape to brace crippled limbs (+35 HP).',
    inputs: [
      { id: 'heavy_stick', count: 1 },
      { id: 'rag', count: 1 },
      { id: 'duct_tape', count: 1 }
    ]
  },
  {
    resultId: 'clean_water',
    name: 'Purified Water (Cloth Filter)',
    resultCount: 1,
    category: 'Survival',
    desc: 'Strain murky city water through cloth layers to safely hydrate (+45% Thirst).',
    inputs: [
      { id: 'dirty_water', count: 1 },
      { id: 'rag', count: 1 }
    ]
  },
  {
    resultId: 'herbal_tea',
    name: 'Infused Herbal Tonic',
    resultCount: 1,
    category: 'Survival',
    desc: 'Steep medicinal herbs inside an empty bottle for a revitalizing survival drink.',
    inputs: [
      { id: 'plastic_bottle', count: 1 },
      { id: 'herbs', count: 1 }
    ]
  },

  // --- WEAPONS ---
  {
    resultId: 'glass_shiv',
    name: 'Wrapped Glass Shiv',
    resultCount: 1,
    category: 'Weapon',
    desc: 'Turn broken bottle glass and a rag into a fast cutting & piercing knife.',
    inputs: [
      { id: 'glass_shard', count: 1 },
      { id: 'rag', count: 1 }
    ]
  },
  {
    resultId: 'spiked_club',
    name: 'Spiked Nail Club',
    resultCount: 1,
    category: 'Weapon',
    desc: 'Drive carpenter nails into a heavy branch for brutal crushing impact.',
    inputs: [
      { id: 'heavy_stick', count: 1 },
      { id: 'nails', count: 1 }
    ]
  },
  {
    resultId: 'makeshift_spear',
    name: 'Makeshift Spear',
    resultCount: 1,
    category: 'Weapon',
    desc: 'Bind a sharpened steel scrap tip onto a sturdy pole with cloth.',
    inputs: [
      { id: 'heavy_stick', count: 1 },
      { id: 'scrap_metal', count: 1 },
      { id: 'rag', count: 1 }
    ]
  },
  {
    resultId: 'scrap_cleaver',
    name: 'Scrap Saw Cleaver',
    resultCount: 1,
    category: 'Weapon',
    desc: 'Lash twin scrap plates with cloth and duct tape into a lethal cleaver.',
    inputs: [
      { id: 'scrap_metal', count: 2 },
      { id: 'duct_tape', count: 1 },
      { id: 'rag', count: 1 }
    ]
  },
  {
    resultId: 'stun_baton',
    name: 'Voltaic Stun Baton',
    resultCount: 1,
    category: 'Weapon',
    desc: 'Electrify an Iron Pipe using a live power cell, copper wire, and tape.',
    inputs: [
      { id: 'pipe', count: 1 },
      { id: 'battery', count: 1 },
      { id: 'wire', count: 1 },
      { id: 'duct_tape', count: 1 }
    ]
  },

  // --- COMBAT THROWABLES ---
  {
    resultId: 'molotov',
    name: 'Molotov Cocktail',
    resultCount: 1,
    category: 'Throwable',
    desc: 'Incendiary bottle that erupts for 55 fire damage against any enemy.',
    inputs: [
      { id: 'alcohol', count: 1 },
      { id: 'glass_shard', count: 1 },
      { id: 'rag', count: 1 }
    ]
  },
  {
    resultId: 'shrapnel_bomb',
    name: 'Nail Can Bomb',
    resultCount: 1,
    category: 'Throwable',
    desc: 'Pack a tin can with nails and alcohol to deal 65 blast damage & cripple claws.',
    inputs: [
      { id: 'tin_can', count: 1 },
      { id: 'nails', count: 1 },
      { id: 'alcohol', count: 1 }
    ]
  },
  {
    resultId: 'shock_grenade',
    name: 'Arc Shock Bomb',
    resultCount: 1,
    category: 'Throwable',
    desc: 'Short-circuit a power cell in a wired tin shell for 70 shock damage & stun.',
    inputs: [
      { id: 'battery', count: 1 },
      { id: 'wire', count: 1 },
      { id: 'tin_can', count: 1 }
    ]
  },

  // --- MATERIAL SALVAGE ---
  {
    resultId: 'scrap_metal',
    name: 'Flatten Tin Cans -> Scrap Metal',
    resultCount: 1,
    category: 'Material',
    desc: 'Hammer discarded empty tin cans into usable flat scrap metal plating.',
    inputs: [
      { id: 'tin_can', count: 2 }
    ]
  }
];

// Helper to create instance of an item
function createItem(id) {
  const template = ITEMS[id];
  if (!template) return null;
  return {
    ...template,
    instanceId: 'item_' + Math.random().toString(36).substr(2, 9)
  };
}
