// Pixel Art Sprites & Procedural Graphics Generator with 100% Alpha Transparency
const Sprites = {
  cache: {},

  createCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  },

  init() {
    this.createTileSprites();
    this.createPlayerSprites();
    this.createOverworldMonsterSprites();
    this.createBattleMonsterSprites();
  },

  // --- TILES (32x32) ---
  createTileSprites() {
    const T = 32;

    // 0. Void / Interior Darkness
    {
      const c = this.createCanvas(T, T);
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#080a0f';
      ctx.fillRect(0, 0, T, T);
      this.cache['tile_void'] = c;
    }

    // 1. Grass Tile
    {
      const c = this.createCanvas(T, T);
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#407a04';
      ctx.fillRect(0, 0, T, T);

      // Texture tufts
      ctx.fillStyle = '#529608';
      for (let i = 0; i < 16; i++) {
        const x = (i * 7 + 3) % (T - 2);
        const y = (i * 11 + 5) % (T - 2);
        ctx.fillRect(x, y, 2, 3);
      }
      // Daisies
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(8, 14, 2, 2);
      ctx.fillRect(22, 24, 2, 2);
      ctx.fillStyle = '#ffcc00';
      ctx.fillRect(9, 15, 1, 1);
      ctx.fillRect(23, 25, 1, 1);
      this.cache['tile_grass'] = c;
    }

    // 2. Asphalt Road
    {
      const c = this.createCanvas(T, T);
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#262930';
      ctx.fillRect(0, 0, T, T);
      ctx.fillStyle = '#1e2026';
      for (let i = 0; i < 20; i++) {
        ctx.fillRect((i * 9) % T, (i * 13) % T, 2, 2);
      }
      this.cache['tile_road'] = c;
    }

    // 3. Road with Center Yellow Line
    {
      const c = this.createCanvas(T, T);
      const ctx = c.getContext('2d');
      ctx.drawImage(this.cache['tile_road'], 0, 0);
      ctx.fillStyle = '#dca818';
      ctx.fillRect(0, 14, T, 4);
      this.cache['tile_road_line'] = c;
    }

    // 4. Concrete Sidewalk
    {
      const c = this.createCanvas(T, T);
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#7a818c';
      ctx.fillRect(0, 0, T, T);
      ctx.strokeStyle = '#5a616b';
      ctx.lineWidth = 1;
      ctx.strokeRect(0.5, 0.5, T - 1, T - 1);
      this.cache['tile_pavement'] = c;
    }

    // 5. Wooden Flooring (Indoor)
    {
      const c = this.createCanvas(T, T);
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#8b5a2b';
      ctx.fillRect(0, 0, T, T);
      ctx.fillStyle = '#6b421b';
      for (let y = 0; y < T; y += 8) {
        ctx.fillRect(0, y, T, 1);
      }
      ctx.fillRect(16, 0, 1, 8);
      ctx.fillRect(8, 8, 1, 8);
      ctx.fillRect(24, 16, 1, 8);
      ctx.fillRect(12, 24, 1, 8);
      this.cache['tile_wood_floor'] = c;
    }

    // 6. Brick House Wall
    {
      const c = this.createCanvas(T, T);
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#8c3826';
      ctx.fillRect(0, 0, T, T);
      ctx.fillStyle = '#542015';
      for (let y = 0; y < T; y += 6) {
        ctx.fillRect(0, y, T, 1);
      }
      for (let y = 0; y < T; y += 12) {
        ctx.fillRect(10, y, 1, 6);
        ctx.fillRect(24, y, 1, 6);
        ctx.fillRect(17, y + 6, 1, 6);
        ctx.fillRect(3, y + 6, 1, 6);
      }
      this.cache['tile_wall'] = c;
    }

    // 7. House Roof (Shingles)
    {
      const c = this.createCanvas(T, T);
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#2c3e50';
      ctx.fillRect(0, 0, T, T);
      ctx.fillStyle = '#1a252f';
      for (let y = 0; y < T; y += 8) {
        ctx.fillRect(0, y, T, 2);
      }
      this.cache['tile_roof'] = c;
    }

    // 8. Wooden Door (Doorway)
    {
      const c = this.createCanvas(T, T);
      const ctx = c.getContext('2d');
      // Draw wood floor beneath
      ctx.drawImage(this.cache['tile_wood_floor'], 0, 0);
      // Door frame
      ctx.fillStyle = '#3e240c';
      ctx.fillRect(2, 0, 4, T);
      ctx.fillRect(26, 0, 4, T);
      // Door plank
      ctx.fillStyle = '#6e4420';
      ctx.fillRect(6, 2, 20, T - 4);
      // Brass handle
      ctx.fillStyle = '#f1c40f';
      ctx.fillRect(20, 16, 3, 3);
      this.cache['tile_door'] = c;
    }

    // 9. Treasure Crate / Supply Chest (Fully Transparent Background)
    {
      const c = this.createCanvas(T, T);
      const ctx = c.getContext('2d');
      // No black background!
      // Shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
      ctx.beginPath();
      ctx.ellipse(16, 28, 12, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      // Crate box
      ctx.fillStyle = '#9c6634';
      ctx.fillRect(4, 8, 24, 20);
      ctx.strokeStyle = '#4a280c';
      ctx.lineWidth = 1;
      ctx.strokeRect(4, 8, 24, 20);

      // Metal Straps
      ctx.fillStyle = '#7f8c8d';
      ctx.fillRect(6, 8, 3, 20);
      ctx.fillRect(23, 8, 3, 20);
      ctx.fillRect(4, 16, 24, 3);

      // Lock
      ctx.fillStyle = '#f1c40f';
      ctx.fillRect(14, 15, 4, 5);
      this.cache['tile_crate'] = c;
    }

    // 10. Abandoned Car (Fully Transparent Background!)
    {
      const c = this.createCanvas(T, T);
      const ctx = c.getContext('2d');
      // Clean transparent canvas - no black fill!

      // Shadow under vehicle
      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.beginPath();
      ctx.ellipse(16, 26, 14, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Tires
      ctx.fillStyle = '#1c1c1c';
      ctx.fillRect(4, 8, 4, 6);
      ctx.fillRect(24, 8, 4, 6);
      ctx.fillRect(4, 18, 4, 6);
      ctx.fillRect(24, 18, 4, 6);

      // Car Body
      ctx.fillStyle = '#2980b9'; // Blue Sedan
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(6, 6, 20, 20, 3) : ctx.fillRect(6, 6, 20, 20);
      ctx.fill();

      // Roof & Windshields
      ctx.fillStyle = '#1f618d';
      ctx.fillRect(9, 10, 14, 12);
      ctx.fillStyle = '#a9cce3'; // Glass
      ctx.fillRect(10, 8, 12, 3); // Front windshield
      ctx.fillRect(10, 21, 12, 3); // Rear windshield

      // Headlights
      ctx.fillStyle = '#f9e79f';
      ctx.fillRect(7, 6, 3, 2);
      ctx.fillRect(22, 6, 3, 2);
      this.cache['tile_car'] = c;
    }

    // 11. Pine Tree (Fully Transparent Background!)
    {
      const c = this.createCanvas(T, T);
      const ctx = c.getContext('2d');
      // Clean transparent canvas - no black fill!

      // Shadow under tree
      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.beginPath();
      ctx.ellipse(16, 28, 11, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      // Trunk
      ctx.fillStyle = '#5d4037';
      ctx.fillRect(13, 18, 6, 12);

      // Dark lush needle layers
      ctx.fillStyle = '#195b24';
      ctx.beginPath();
      ctx.moveTo(16, 2);
      ctx.lineTo(6, 15);
      ctx.lineTo(26, 15);
      ctx.fill();

      ctx.fillStyle = '#237330';
      ctx.beginPath();
      ctx.moveTo(16, 9);
      ctx.lineTo(4, 21);
      ctx.lineTo(28, 21);
      ctx.fill();
      this.cache['tile_tree'] = c;
    }

    // 12. Cot / Bed
    {
      const c = this.createCanvas(T, T);
      const ctx = c.getContext('2d');
      ctx.drawImage(this.cache['tile_wood_floor'], 0, 0);
      // Bed frame
      ctx.fillStyle = '#5d4037';
      ctx.fillRect(6, 4, 20, 24);
      // Mattress & Blanket
      ctx.fillStyle = '#8e44ad';
      ctx.fillRect(8, 10, 16, 16);
      // White Pillow
      ctx.fillStyle = '#ecf0f1';
      ctx.fillRect(9, 6, 14, 5);
      this.cache['tile_bed'] = c;
    }

    // 13. City Concrete Building Wall (with lit/shattered windows)
    {
      const c = this.createCanvas(T, T);
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#475569';
      ctx.fillRect(0, 0, T, T);
      ctx.fillStyle = '#334155';
      ctx.fillRect(0, 28, T, 4);
      ctx.fillRect(0, 0, T, 2);
      // Two dark glass windows
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(4, 7, 10, 14);
      ctx.fillRect(18, 7, 10, 14);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(5, 8, 3, 5);
      ctx.fillRect(19, 8, 3, 5);
      this.cache['tile_city_wall'] = c;
    }

    // 14. City Flat Roof
    {
      const c = this.createCanvas(T, T);
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 0, T, T);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1;
      ctx.strokeRect(0.5, 0.5, T - 1, T - 1);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(6, 6, 8, 8);
      ctx.fillStyle = '#475569';
      ctx.fillRect(7, 7, 6, 2);
      ctx.fillRect(7, 11, 6, 2);
      this.cache['tile_city_roof'] = c;
    }

    // 15. Store Linoleum Checkered Floor
    {
      const c = this.createCanvas(T, T);
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(0, 0, T, T);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillRect(16, 16, 16, 16);
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 1;
      ctx.strokeRect(0.5, 0.5, T - 1, T - 1);
      this.cache['tile_tiled_floor'] = c;
    }

    // 16. City Metal Dumpster (Transparent Background)
    {
      const c = this.createCanvas(T, T);
      const ctx = c.getContext('2d');
      ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
      ctx.beginPath();
      ctx.ellipse(16, 28, 13, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1e5631';
      ctx.fillRect(3, 9, 26, 18);
      ctx.strokeStyle = '#0d2b17';
      ctx.strokeRect(3, 9, 26, 18);
      // Black hinged lid
      ctx.fillStyle = '#1f2937';
      ctx.fillRect(2, 6, 28, 5);
      // Vertical ribs
      ctx.fillStyle = '#143d22';
      ctx.fillRect(9, 12, 3, 13);
      ctx.fillRect(20, 12, 3, 13);
      this.cache['tile_dumpster'] = c;
    }

    // 17. Wild Medicinal Herb Patch (Transparent Background)
    {
      const c = this.createCanvas(T, T);
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#1b5e20';
      ctx.fillRect(10, 16, 12, 10);
      ctx.fillStyle = '#2ecc71';
      ctx.fillRect(8, 12, 6, 8);
      ctx.fillRect(18, 13, 6, 8);
      ctx.fillRect(13, 9, 6, 8);
      ctx.fillStyle = '#f1c40f';
      ctx.fillRect(11, 13, 2, 2);
      ctx.fillRect(19, 15, 2, 2);
      ctx.fillRect(15, 10, 2, 2);
      this.cache['tile_herb_patch'] = c;
    }
  },

  // --- HERO OVERWORLD SPRITES (32x32, 4 Directions, 2 Animation Frames) ---
  createPlayerSprites() {
    const T = 32;
    const dirs = ['down', 'up', 'left', 'right'];

    dirs.forEach(dir => {
      [0, 1].forEach(frame => {
        const c = this.createCanvas(T, T);
        const ctx = c.getContext('2d');

        const legOffset = frame === 1 ? (dir === 'left' || dir === 'right' ? 2 : 1) : 0;

        // Shadow under character
        ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
        ctx.beginPath();
        ctx.ellipse(16, 29, 9, 3, 0, 0, Math.PI * 2);
        ctx.fill();

        // Legs (Blue Denim Jeans)
        ctx.fillStyle = '#2c3e50';
        if (dir === 'down' || dir === 'up') {
          ctx.fillRect(11, 21, 4, 8 - (frame === 1 ? 2 : 0));
          ctx.fillRect(17, 21, 4, 8 - (frame === 0 ? 2 : 0));
        } else {
          ctx.fillRect(13 + legOffset, 21, 6, 8);
        }

        // Boots
        ctx.fillStyle = '#4a2e18';
        if (dir === 'down' || dir === 'up') {
          ctx.fillRect(10, 27 - (frame === 1 ? 2 : 0), 5, 3);
          ctx.fillRect(17, 27 - (frame === 0 ? 2 : 0), 5, 3);
        } else {
          ctx.fillRect(12 + legOffset, 27, 7, 3);
        }

        // Torso / Survivor Jacket (Brown Leather)
        ctx.fillStyle = '#784212';
        ctx.fillRect(10, 11, 12, 11);

        // Backpack / Scarf
        if (dir === 'up') {
          ctx.fillStyle = '#2e4053'; // Backpack
          ctx.fillRect(9, 11, 14, 10);
        } else if (dir === 'down') {
          ctx.fillStyle = '#c0392b'; // Red survivor scarf
          ctx.fillRect(12, 10, 8, 4);
        }

        // Head (Skin tone)
        ctx.fillStyle = '#f5cba7';
        ctx.fillRect(11, 3, 10, 9);

        // Hair (Dark Brown)
        ctx.fillStyle = '#341f10';
        ctx.fillRect(10, 2, 12, 4);
        if (dir === 'up') {
          ctx.fillRect(10, 2, 12, 8);
        } else if (dir === 'down') {
          ctx.fillStyle = '#17202a'; // Eyes
          ctx.fillRect(13, 6, 2, 2);
          ctx.fillRect(17, 6, 2, 2);
        } else if (dir === 'left') {
          ctx.fillRect(10, 2, 8, 6);
          ctx.fillStyle = '#17202a';
          ctx.fillRect(12, 6, 2, 2);
        } else if (dir === 'right') {
          ctx.fillRect(14, 2, 8, 6);
          ctx.fillStyle = '#17202a';
          ctx.fillRect(18, 6, 2, 2);
        }

        this.cache[`player_${dir}_${frame}`] = c;
      });
    });
  },

  // --- OVERWORLD ROAMING MONSTER SPRITES (32x32) ---
  createOverworldMonsterSprites() {
    const T = 32;
    [0, 1].forEach(frame => {
      const c = this.createCanvas(T, T);
      const ctx = c.getContext('2d');
      const bob = frame === 1 ? 1 : 0;

      // Shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.beginPath();
      ctx.ellipse(16, 29, 8, 3, 0, 0, Math.PI * 2);
      ctx.fill();

      // Torn Pants
      ctx.fillStyle = '#34495e';
      ctx.fillRect(11, 21 + bob, 4, 7);
      ctx.fillRect(17, 21 - bob, 4, 7);

      // Rotting Torso
      ctx.fillStyle = '#27ae60';
      ctx.fillRect(10, 11 + bob, 12, 11);

      // Shambling Outstretched Arms
      ctx.fillStyle = '#7d9d70';
      ctx.fillRect(7, 12 + bob, 4, 10);
      ctx.fillRect(21, 10 + bob, 4, 10);

      // Head
      ctx.fillStyle = '#7d9d70';
      ctx.fillRect(11, 3 + bob, 10, 9);

      // Glowing eerie eyes
      ctx.fillStyle = '#e74c3c';
      ctx.fillRect(13, 6 + bob, 2, 2);
      ctx.fillRect(17, 6 + bob, 2, 2);

      this.cache[`zombie_overworld_${frame}`] = c;

      // Armored Riot / Urban Zombie overworld sprite
      const rc = this.createCanvas(T, T);
      const rctx = rc.getContext('2d');
      rctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      rctx.beginPath();
      rctx.ellipse(16, 29, 9, 3, 0, 0, Math.PI * 2);
      rctx.fill();
      rctx.fillStyle = '#1e293b';
      rctx.fillRect(10, 21 + bob, 5, 7);
      rctx.fillRect(17, 21 - bob, 5, 7);
      // Kevlar chest armor
      rctx.fillStyle = '#334155';
      rctx.fillRect(9, 10 + bob, 14, 12);
      rctx.fillStyle = '#64748b';
      rctx.fillRect(11, 12 + bob, 10, 4);
      // Gauntlet arms
      rctx.fillStyle = '#475569';
      rctx.fillRect(6, 11 + bob, 4, 10);
      rctx.fillRect(22, 11 + bob, 4, 10);
      // Riot helmet & cracked visor
      rctx.fillStyle = '#0f172a';
      rctx.fillRect(10, 3 + bob, 12, 9);
      rctx.fillStyle = '#38bdf8';
      rctx.fillRect(12, 5 + bob, 8, 3);
      rctx.fillStyle = '#ef4444';
      rctx.fillRect(13, 6 + bob, 2, 2);
      rctx.fillRect(17, 6 + bob, 2, 2);
      this.cache[`riot_overworld_${frame}`] = rc;
    });
  },

  // --- FRONT-VIEW BATTLE MONSTER PORTRAITS (96x96) ---
  createBattleMonsterSprites() {
    const S = 96;

    // 1. Decayed Shambler
    {
      const c = this.createCanvas(S, S);
      const ctx = c.getContext('2d');

      ctx.fillStyle = 'rgba(20, 0, 0, 0.4)';
      ctx.beginPath();
      ctx.ellipse(48, 88, 36, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Torn Flannel Body
      ctx.fillStyle = '#922b21';
      ctx.fillRect(28, 42, 40, 42);
      ctx.fillStyle = '#1c2833';
      ctx.fillRect(36, 52, 6, 12);
      ctx.fillRect(52, 60, 8, 14);

      // Sickly Arms & Claws
      ctx.fillStyle = '#617d58';
      ctx.fillRect(14, 46, 14, 34);
      ctx.fillRect(68, 40, 14, 38);
      ctx.fillStyle = '#1c2833';
      ctx.fillRect(14, 78, 4, 6);
      ctx.fillRect(20, 78, 4, 6);
      ctx.fillRect(68, 76, 4, 6);
      ctx.fillRect(74, 76, 4, 6);

      // Zombie Head
      ctx.fillStyle = '#617d58';
      ctx.fillRect(32, 14, 32, 30);
      ctx.fillStyle = '#17202a';
      ctx.fillRect(38, 32, 20, 8);
      ctx.fillStyle = '#f4d03f';
      ctx.fillRect(40, 32, 3, 4);
      ctx.fillRect(46, 32, 3, 4);
      ctx.fillRect(52, 36, 3, 4);

      // Eyes
      ctx.fillStyle = '#e74c3c';
      ctx.fillRect(38, 22, 6, 5);
      ctx.fillRect(52, 22, 6, 5);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(40, 23, 2, 2);
      ctx.fillRect(54, 23, 2, 2);

      this.cache['monster_decayed_walker'] = c;
    }

    // 2. Bloated Toxic Mutant
    {
      const c = this.createCanvas(S, S);
      const ctx = c.getContext('2d');

      ctx.fillStyle = 'rgba(46, 204, 113, 0.4)';
      ctx.beginPath();
      ctx.ellipse(48, 88, 42, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Huge Bloated Body
      ctx.fillStyle = '#3d6333';
      ctx.beginPath();
      ctx.ellipse(48, 56, 36, 30, 0, 0, Math.PI * 2);
      ctx.fill();

      // Toxic Boils
      ctx.fillStyle = '#2ecc71';
      ctx.beginPath();
      ctx.arc(32, 48, 8, 0, Math.PI * 2);
      ctx.arc(62, 54, 10, 0, Math.PI * 2);
      ctx.arc(44, 68, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f1c40f';
      ctx.fillRect(31, 47, 3, 3);
      ctx.fillRect(61, 53, 3, 3);

      // Head
      ctx.fillStyle = '#2d4a25';
      ctx.fillRect(38, 14, 22, 20);
      ctx.fillStyle = '#f39c12';
      ctx.fillRect(44, 20, 8, 6);
      ctx.fillRect(40, 24, 3, 3);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(46, 21, 3, 3);

      // Acid Drip
      ctx.fillStyle = '#2ecc71';
      ctx.fillRect(46, 30, 6, 10);
      this.cache['monster_bloated_mutant'] = c;
    }

    // 3. Feral Nightstalker
    {
      const c = this.createCanvas(S, S);
      const ctx = c.getContext('2d');

      ctx.fillStyle = 'rgba(128, 0, 128, 0.35)';
      ctx.beginPath();
      ctx.ellipse(48, 88, 30, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#1c1c24';
      ctx.fillRect(34, 34, 28, 48);

      ctx.fillStyle = '#2e2e38';
      ctx.fillRect(16, 26, 12, 50);
      ctx.fillRect(68, 26, 12, 50);

      ctx.fillStyle = '#bdc3c7';
      ctx.beginPath();
      ctx.moveTo(16, 76);
      ctx.lineTo(8, 92);
      ctx.lineTo(24, 76);
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(78, 76);
      ctx.lineTo(88, 92);
      ctx.lineTo(68, 76);
      ctx.fill();

      ctx.fillStyle = '#2e2e38';
      ctx.fillRect(36, 12, 24, 24);
      ctx.fillStyle = '#e74c3c';
      ctx.fillRect(40, 20, 6, 3);
      ctx.fillRect(50, 20, 6, 3);
      this.cache['monster_feral_stalker'] = c;
    }

    // 4. Armored Riot Zombie
    {
      const c = this.createCanvas(S, S);
      const ctx = c.getContext('2d');

      ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
      ctx.beginPath();
      ctx.ellipse(48, 88, 38, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Heavy Kevlar Armor Torso
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(24, 38, 48, 46);
      ctx.fillStyle = '#334155';
      ctx.fillRect(28, 42, 40, 20);
      ctx.fillStyle = '#475569';
      ctx.fillRect(32, 46, 32, 4);
      ctx.fillRect(32, 54, 32, 4);
      // Tactical Belt
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(24, 68, 48, 6);
      ctx.fillStyle = '#f1c40f';
      ctx.fillRect(44, 68, 8, 6);

      // Armored Arms + Claws
      ctx.fillStyle = '#334155';
      ctx.fillRect(10, 42, 14, 36);
      ctx.fillRect(72, 42, 14, 36);
      ctx.fillStyle = '#617d58';
      ctx.fillRect(11, 78, 12, 8);
      ctx.fillRect(73, 78, 12, 8);

      // Riot Helmet & Shattered Visor
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(30, 10, 36, 30);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(34, 18, 28, 10);
      // Cracks & Glowing Red Eyes behind visor
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(46, 18, 2, 10);
      ctx.fillRect(44, 22, 6, 2);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(38, 21, 5, 4);
      ctx.fillRect(53, 21, 5, 4);

      this.cache['monster_riot_zombie'] = c;
    }
  }
};
