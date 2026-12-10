// Enhanced JRPG Battle Engine with Fear & Hunger Limb Damage & Guard Mechanics

class BattleEngine {
  constructor() {
    this.active = false;
    this.monster = null;
    this.player = null;
    this.state = 'COMMAND'; // 'COMMAND', 'TARGET_SELECT', 'SUBMENU_SKILLS', 'SUBMENU_ITEMS', 'ANIMATING', 'VICTORY', 'DEFEAT'
    this.selectedCmd = 0;
    this.selectedSubIndex = 0;
    this.selectedTarget = 0; // 0: Body, 1: Head, 2: Arms
    this.pendingSkill = null; // Offensive skill awaiting target selection
    this.logText = '';
    this.onBattleEnd = null;

    this.playerGuarding = false;
    this.monsterShake = 0;
    this.monsterFlash = 0;
    this.slashAnim = null;
    this.damagePopups = [];
    this.animTimer = 0;
  }

  startBattle(monsterData, playerRef, onEndCallback, opts = {}) {
    this.active = true;
    this.player = playerRef;
    this.playerGuarding = false;
    this.playerAmbush = !!opts.ambush;
    this.onBattleEnd = onEndCallback;
    this.state = 'COMMAND';
    this.selectedCmd = 0;
    this.selectedSubIndex = 0;
    this.selectedTarget = 0;

    this.monster = {
      id: monsterData.id,
      name: monsterData.name,
      spriteKey: monsterData.spriteKey || 'monster_decayed_walker',
      hp: monsterData.hp,
      maxHp: monsterData.hp,
      attack: monsterData.attack,
      defense: monsterData.defense || 2,
      armsIntact: true,
      exp: monsterData.exp || 25,
      loot: monsterData.loot || ['canned_beans', 'bandage', 'scrap_metal']
    };

    audio.playBattleEncounter();
    if (opts.ambush) {
      this.setLog(`SNEAK AMBUSH! Caught ${this.monster.name} off-guard! (+50% First Strike!)`);
    } else if (opts.ambushedPlayer) {
      this.setLog(`SPOTTED! The ${this.monster.name} hunted you down and lunges!`);
    } else {
      this.setLog(`A terrifying ${this.monster.name} attacks!`);
    }
  }

  setLog(msg) {
    this.logText = msg;
  }

  // --- INPUT HANDLING ---
  handleInput(key) {
    if (!this.active) return;
    const lower = key.toLowerCase();

    if (this.state === 'ANIMATING') return;

    if (this.state === 'VICTORY' || this.state === 'DEFEAT') {
      if (key === 'Enter' || key === ' ' || lower === 'z') {
        this.endBattle(this.state === 'VICTORY');
      }
      return;
    }

    if (this.state === 'COMMAND') {
      // 5 Commands: 0: Attack, 1: Skills, 2: Guard/Rest, 3: Items, 4: Escape
      if (key === 'ArrowUp' || lower === 'w') {
        this.selectedCmd = (this.selectedCmd - 1 + 5) % 5;
        audio.playCursor();
      } else if (key === 'ArrowDown' || lower === 's') {
        this.selectedCmd = (this.selectedCmd + 1) % 5;
        audio.playCursor();
      } else if (key === 'Enter' || key === ' ' || lower === 'z') {
        this.executeCommandSelection();
      }
    } else if (this.state === 'TARGET_SELECT') {
      // Fear & Hunger Target Parts: 0: Torso, 1: Head, 2: Arms
      if (key === 'Escape' || lower === 'x') {
        if (this.pendingSkill) {
          this.pendingSkill = null;
          this.state = 'SUBMENU_SKILLS';
        } else {
          this.state = 'COMMAND';
        }
        audio.playCancel();
      } else if (key === 'ArrowUp' || lower === 'w') {
        this.selectedTarget = (this.selectedTarget - 1 + 3) % 3;
        audio.playCursor();
      } else if (key === 'ArrowDown' || lower === 's') {
        this.selectedTarget = (this.selectedTarget + 1) % 3;
        audio.playCursor();
      } else if (key === 'Enter' || key === ' ' || lower === 'z') {
        this.executeTargetedAttack();
      }
    } else if (this.state === 'SUBMENU_SKILLS') {
      const skills = this.getSkills();
      if (key === 'Escape' || lower === 'x') {
        this.state = 'COMMAND';
        audio.playCancel();
      } else if (key === 'ArrowUp' || lower === 'w') {
        this.selectedSubIndex = (this.selectedSubIndex - 1 + skills.length) % skills.length;
        audio.playCursor();
      } else if (key === 'ArrowDown' || lower === 's') {
        this.selectedSubIndex = (this.selectedSubIndex + 1) % skills.length;
        audio.playCursor();
      } else if (key === 'Enter' || key === ' ' || lower === 'z') {
        this.useSkill(skills[this.selectedSubIndex]);
      }
    } else if (this.state === 'SUBMENU_ITEMS') {
      const items = this.getUsableItems();
      if (key === 'Escape' || lower === 'x') {
        this.state = 'COMMAND';
        audio.playCancel();
      } else if (items.length === 0) {
        return;
      } else if (key === 'ArrowUp' || lower === 'w') {
        this.selectedSubIndex = (this.selectedSubIndex - 1 + items.length) % items.length;
        audio.playCursor();
      } else if (key === 'ArrowDown' || lower === 's') {
        this.selectedSubIndex = (this.selectedSubIndex + 1) % items.length;
        audio.playCursor();
      } else if (key === 'Enter' || key === ' ' || lower === 'z') {
        this.useItem(items[this.selectedSubIndex]);
      }
    }
  }

  executeCommandSelection() {
    audio.playConfirm();
    if (this.selectedCmd === 0) {
      // Open Fear & Hunger target selection
      this.state = 'TARGET_SELECT';
      this.selectedTarget = 0;
    } else if (this.selectedCmd === 1) {
      // Skills
      this.state = 'SUBMENU_SKILLS';
      this.selectedSubIndex = 0;
    } else if (this.selectedCmd === 2) {
      // Guard & Rest (recovers 15 SP!)
      this.executeGuardRest();
    } else if (this.selectedCmd === 3) {
      // Items
      this.state = 'SUBMENU_ITEMS';
      this.selectedSubIndex = 0;
    } else if (this.selectedCmd === 4) {
      // Escape
      this.tryEscape();
    }
  }

  getSkills() {
    return [
      { name: 'Heavy Bash', sp: 10, power: 1.8, desc: 'Crushing blow dealing 180% damage.' },
      { name: 'Aimed Strike', sp: 14, power: 1.6, crit: 0.6, desc: 'Precision attack with high critical chance.' },
      { name: 'Emergency Bandage', sp: 12, heal: 40, desc: 'Quickly bind wounds and heal damaged limbs.' },
      { name: 'Adrenaline Surge', sp: 8, buff: true, desc: 'Surge of adrenaline. Restores 20 HP & 12 SP.' }
    ];
  }

  getUsableItems() {
    return this.player.inventory.filter(i => i.type === 'medical' || i.type === 'food' || i.type === 'throwable');
  }

  // --- REST / GUARD MECHANIC (Restores SP!) ---
  executeGuardRest() {
    this.state = 'ANIMATING';
    this.playerGuarding = true;

    // Recover 15 SP
    const restoredSp = Math.min(this.player.maxSp - this.player.sp, 15);
    this.player.sp += restoredSp;

    audio.playConfirm();
    this.addPopup(`+${restoredSp} SP (GUARD)`, 520, 360, '#3498db');
    this.setLog(`Survivor takes a defensive guard and catches breath (+${restoredSp} SP, Def +50%)!`);

    setTimeout(() => {
      this.monsterTurn();
    }, 1100);
  }

  // --- TARGETED ATTACK & SKILL STRIKE (FEAR & HUNGER STYLE) ---
  executeTargetedAttack() {
    this.state = 'ANIMATING';
    const targetType = this.selectedTarget; // 0: Torso, 1: Head, 2: Arms
    const skill = this.pendingSkill;

    let hitChance = 0.95;
    let critChance = 0.15;
    let dmgMult = 1.0;
    let targetName = 'Body';

    if (targetType === 1) {
      // Head
      targetName = 'Head';
      hitChance = 0.60;
      critChance = 0.50;
      dmgMult = 2.2;
    } else if (targetType === 2) {
      // Arms / Claws
      targetName = 'Claws/Arms';
      hitChance = 0.85;
      dmgMult = 1.1;
    }

    if (skill) {
      this.player.sp -= skill.sp;
      if (skill.crit) critChance = Math.max(critChance, skill.crit);
      if (skill.power) dmgMult *= skill.power;
    }

    // Check hit
    if (Math.random() > hitChance) {
      audio.playCancel();
      const actionTitle = skill ? skill.name : 'Attack';
      this.setLog(`${actionTitle} aimed at ${this.monster.name}'s ${targetName} missed!`);
      this.pendingSkill = null;
      setTimeout(() => this.monsterTurn(), 1000);
      return;
    }

    // Calculate damage
    const armPenalty = (this.player.limbs.larm.hp <= 0 ? 0.35 : 0) + (this.player.limbs.rarm.hp <= 0 ? 0.45 : 0);
    const weaponAtk = this.player.wielded ? (this.player.wielded.bash || this.player.wielded.cut || 8) : 4;
    const baseDmg = Math.max(3, (this.player.stats.attack + weaponAtk) * (1 - armPenalty) - this.monster.defense);

    const ambushMult = this.playerAmbush ? 1.5 : 1.0;
    if (this.playerAmbush) critChance += 0.25;
    this.playerAmbush = false;

    const isCrit = Math.random() < critChance;
    const totalDmg = Math.max(1, Math.round(baseDmg * dmgMult * ambushMult * (isCrit ? 1.6 : 1.0)));

    if (targetType === 2 && this.monster.armsIntact && (Math.random() < 0.65 || (skill && skill.power > 1.5))) {
      this.monster.armsIntact = false;
      this.monster.attack = Math.max(3, Math.round(this.monster.attack * 0.55));
      this.setLog(`CRIPPLED! Disarmed the ${this.monster.name}'s arms/claws! Enemy attack power halved!`);
    } else if (skill) {
      this.setLog(`Survivor executes ${skill.name} on ${this.monster.name}'s ${targetName}!`);
    }

    this.pendingSkill = null;

    this.triggerMonsterHit(totalDmg, isCrit, () => {
      if (this.monster.hp <= 0) {
        this.triggerVictory();
      } else {
        this.monsterTurn();
      }
    });
  }

  useSkill(skill) {
    if (this.player.sp < skill.sp) {
      audio.playCancel();
      this.setLog(`Not enough SP for ${skill.name}! (Use [Guard/Rest] to recover SP)`);
      return;
    }

    if (skill.heal) {
      this.player.sp -= skill.sp;
      audio.playConfirm();
      this.state = 'ANIMATING';
      audio.playHeal();
      this.healAllLimbs(skill.heal);
      this.addPopup(`+${skill.heal} HP`, 520, 360, '#2ecc71');
      this.setLog(`Survivor uses ${skill.name}! Wounds treated.`);
      setTimeout(() => this.monsterTurn(), 1100);
    } else if (skill.buff) {
      this.player.sp -= skill.sp;
      audio.playConfirm();
      this.state = 'ANIMATING';
      audio.playHeal();
      this.healAllLimbs(20);
      this.player.sp = Math.min(this.player.maxSp, this.player.sp + 12);
      this.addPopup(`ADRENALINE!`, 520, 360, '#f1c40f');
      this.setLog(`Adrenaline surges! Restored HP and refueled stamina.`);
      setTimeout(() => this.monsterTurn(), 1100);
    } else {
      // Offensive skill: PROMPT TARGET PART!
      audio.playConfirm();
      this.pendingSkill = skill;
      this.state = 'TARGET_SELECT';
      this.selectedTarget = 0;
      this.setLog(`Target where to strike with ${skill.name}?`);
    }
  }

  useItem(item) {
    const idx = this.player.inventory.indexOf(item);
    if (idx !== -1) this.player.inventory.splice(idx, 1);

    this.state = 'ANIMATING';

    if (item.type === 'throwable' && item.damage) {
      if (item.cripples && this.monster.armsIntact) {
        this.monster.armsIntact = false;
        this.monster.attack = Math.max(3, Math.round(this.monster.attack * 0.55));
        this.setLog(`Threw ${item.name}! Blasted ${this.monster.name} and crippled its claws!`);
      } else {
        this.setLog(`Threw ${item.name}! Engulfed ${this.monster.name}!`);
      }
      this.triggerMonsterHit(item.damage, true, () => {
        if (this.monster.hp <= 0) {
          this.triggerVictory();
        } else {
          this.monsterTurn();
        }
      });
      return;
    }

    audio.playHeal();

    if (item.healAmount) {
      this.healAllLimbs(item.healAmount);
      this.addPopup(`+${item.healAmount} HP`, 520, 360, '#2ecc71');
      this.setLog(`Applied ${item.name}! Treated damaged limbs.`);
    }
    if (item.hungerRelief || item.thirstRelief) {
      if (item.hungerRelief) this.player.hunger = Math.min(100, this.player.hunger + item.hungerRelief);
      if (item.thirstRelief) this.player.thirst = Math.min(100, this.player.thirst + item.thirstRelief);
      if (!item.healAmount) {
        this.healAllLimbs(item.nauseaDamage ? 0 : 12);
      }
      this.addPopup(`VITALIZED!`, 520, 360, '#3498db');
      this.setLog(`Consumed ${item.name}. Restored survival vitals.`);
    }
    const spGain = item.spRelief || item.staminaRelief || 0;
    if (spGain > 0) {
      this.player.sp = Math.min(this.player.maxSp, this.player.sp + spGain);
      this.addPopup(`+${spGain} SP`, 520, 338, '#58a6ff');
    }

    setTimeout(() => this.monsterTurn(), 1100);
  }

  healAllLimbs(amount) {
    const limbs = this.player.limbs;
    Object.keys(limbs).forEach(k => {
      limbs[k].hp = Math.min(limbs[k].max, limbs[k].hp + Math.round(amount * 0.7));
    });
    this.updatePlayerTotalHp();
  }

  updatePlayerTotalHp() {
    const limbs = this.player.limbs;
    this.player.hp = Math.round(
      (limbs.head.hp + limbs.torso.hp + limbs.larm.hp + limbs.rarm.hp + limbs.lleg.hp + limbs.rleg.hp) /
      (limbs.head.max + limbs.torso.max + limbs.larm.max + limbs.rarm.max + limbs.lleg.max + limbs.rleg.max) *
      this.player.maxHp
    );
  }

  tryEscape() {
    this.state = 'ANIMATING';
    // If legs are crippled, escape is much harder
    const legPenalty = (this.player.limbs.lleg.hp <= 0 ? 0.3 : 0) + (this.player.limbs.rleg.hp <= 0 ? 0.3 : 0);
    const canFlee = Math.random() < (0.75 - legPenalty);

    if (canFlee) {
      audio.playConfirm();
      this.setLog(`Survivor managed to scramble away into the ruins!`);
      setTimeout(() => this.endBattle(false), 1200);
    } else {
      audio.playHit();
      this.setLog(`Escape failed! The ${this.monster.name} cut off your retreat!`);
      setTimeout(() => this.monsterTurn(), 1200);
    }
  }

  triggerMonsterHit(damage, isCrit, callback) {
    audio.playSlash();
    this.slashAnim = { x: 320, y: 150, frame: 0 };
    this.monsterShake = 16;
    this.monsterFlash = 8;
    this.monster.hp = Math.max(0, this.monster.hp - damage);

    setTimeout(() => {
      audio.playHit(isCrit);
      this.addPopup(`-${damage}`, 320, 130, isCrit ? '#f1c40f' : '#e74c3c');
      this.setLog(isCrit ? `CRITICAL STRIKE! Dealt ${damage} damage!` : `Hit ${this.monster.name} for ${damage} damage!`);
    }, 150);

    setTimeout(() => {
      this.slashAnim = null;
      if (callback) callback();
    }, 900);
  }

  // --- MONSTER TURN & FEAR & HUNGER LIMB DAMAGE ---
  monsterTurn() {
    this.setLog(`The ${this.monster.name} lunges with vicious intent!`);

    setTimeout(() => {
      // Pick targeted limb
      const limbRoll = Math.random();
      let targetLimb = 'torso';
      let limbLabel = 'Torso';

      if (limbRoll < 0.15) { targetLimb = 'head'; limbLabel = 'Head'; }
      else if (limbRoll < 0.50) { targetLimb = 'torso'; limbLabel = 'Torso'; }
      else if (limbRoll < 0.65) { targetLimb = 'larm'; limbLabel = 'Left Arm'; }
      else if (limbRoll < 0.80) { targetLimb = 'rarm'; limbLabel = 'Right Arm'; }
      else if (limbRoll < 0.90) { targetLimb = 'lleg'; limbLabel = 'Left Leg'; }
      else { targetLimb = 'rleg'; limbLabel = 'Right Leg'; }

      let rawDmg = Math.max(3, this.monster.attack - this.player.stats.defense + (Math.floor(Math.random() * 4) - 2));

      // Guarding cuts damage in half!
      if (this.playerGuarding) {
        rawDmg = Math.max(1, Math.round(rawDmg * 0.5));
      }

      const limb = this.player.limbs[targetLimb];
      limb.hp = Math.max(0, limb.hp - rawDmg);
      this.updatePlayerTotalHp();

      audio.playHit(true);
      this.addPopup(`-${rawDmg} [${limbLabel}]`, 520, 360, '#e74c3c');

      if (limb.hp <= 0) {
        this.setLog(`BRUTAL HIT! ${this.monster.name} CRIPPLED your ${limbLabel} for ${rawDmg} damage!`);
      } else {
        this.setLog(`The ${this.monster.name} tears into your ${limbLabel} for ${rawDmg} damage!`);
      }

      this.playerGuarding = false; // Reset guard

      // Fatal head or torso check
      if (this.player.limbs.head.hp <= 0 || this.player.limbs.torso.hp <= 0) {
        setTimeout(() => this.triggerDefeat(), 1200);
      } else {
        setTimeout(() => {
          this.state = 'COMMAND';
          this.setLog(`What will Survivor do?`);
        }, 1200);
      }
    }, 800);
  }

  triggerVictory() {
    this.state = 'VICTORY';
    audio.playVictory();

    this.player.stats.exp += this.monster.exp;
    let lootName = 'None';
    if (this.monster.loot && this.monster.loot.length > 0) {
      const chosenId = this.monster.loot[Math.floor(Math.random() * this.monster.loot.length)];
      const item = createItem(chosenId);
      if (item) {
        this.player.inventory.push(item);
        lootName = item.name;
      }
    }

    this.setLog(`VICTORY! Gained ${this.monster.exp} EXP! Found: ${lootName}! [Press Space]`);
  }

  triggerDefeat() {
    this.state = 'DEFEAT';
    audio.playCancel();
    this.setLog(`FATAL TRAUMA... Your body was broken in the ruins. [Press Space]`);
  }

  endBattle(victory) {
    this.active = false;
    if (this.onBattleEnd) {
      this.onBattleEnd(victory);
    }
  }

  addPopup(text, x, y, color) {
    this.damagePopups.push({ text, x, y, color, life: 30, vy: -1.5 });
  }

  // --- RENDER BATTLE SCENE ---
  render(ctx, width, height) {
    if (!this.active) return;
    this.animTimer++;

    // 1. Dark Atmospheric Background
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, '#0a0d14');
    grad.addColorStop(0.6, '#141820');
    grad.addColorStop(1, '#080a0e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Retro grid floor
    ctx.strokeStyle = '#212733';
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 240);
      ctx.lineTo(x + (x - width / 2) * 1.5, height);
      ctx.stroke();
    }
    for (let y = 240; y < height; y += 25) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // 2. Render Monster Sprite in Center
    if (this.monster) {
      let mx = width / 2 - 48;
      let my = 85 + Math.sin(this.animTimer * 0.08) * 3;

      if (this.monsterShake > 0) {
        mx += (Math.random() * 8 - 4);
        this.monsterShake--;
      }

      const spr = Sprites.cache[this.monster.spriteKey] || Sprites.cache['monster_decayed_walker'];
      if (spr) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.beginPath();
        ctx.ellipse(width / 2, 190, 50, 12, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.drawImage(spr, mx, my);

        if (this.monsterFlash > 0) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
          ctx.fillRect(mx, my, 96, 96);
          this.monsterFlash--;
        }
      }

      // Monster Name & Health Bar
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 15px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(this.monster.name, width / 2, 45);

      const barW = 160;
      const barH = 8;
      const barX = width / 2 - barW / 2;
      const barY = 55;
      ctx.fillStyle = '#1c2128';
      ctx.fillRect(barX, barY, barW, barH);
      const hpRatio = this.monster.hp / this.monster.maxHp;
      ctx.fillStyle = hpRatio > 0.4 ? '#2ecc71' : '#e74c3c';
      ctx.fillRect(barX, barY, Math.round(barW * hpRatio), barH);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.strokeRect(barX, barY, barW, barH);
    }

    // 3. Slash Anim
    if (this.slashAnim) {
      ctx.strokeStyle = '#f1c40f';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(width / 2 - 40, 110);
      ctx.lineTo(width / 2 + 40, 170);
      ctx.stroke();
    }

    // 4. Damage Popups
    for (let i = this.damagePopups.length - 1; i >= 0; i--) {
      const p = this.damagePopups[i];
      ctx.fillStyle = p.color;
      ctx.font = 'bold 17px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(p.text, p.x, p.y);
      p.y += p.vy;
      p.life--;
      if (p.life <= 0) this.damagePopups.splice(i, 1);
    }

    // 5. Classic Blue RPG Maker Windows
    this.renderBattleUI(ctx, width, height);
  }

  drawWindow(ctx, x, y, w, h) {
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

  renderBattleUI(ctx, width, height) {
    const pad = 10;
    const boxH = 150;
    const boxY = height - boxH - pad;

    // Top Message Window
    this.drawWindow(ctx, pad, pad, width - pad * 2, 40);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px Consolas, monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`> ${this.logText}`, pad + 14, pad + 25);

    // Bottom Left: Command / Submenu Window
    const cmdW = 270;
    this.drawWindow(ctx, pad, boxY, cmdW, boxH);

    // Bottom Right: Fear & Hunger Limb Status Window
    const statusX = pad + cmdW + 10;
    const statusW = width - statusX - pad;
    this.drawWindow(ctx, statusX, boxY, statusW, boxH);

    // --- FEAR & HUNGER LIMB HUD ---
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px Consolas, monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`SURVIVOR STATUS (Lv. ${this.player.stats.level || 1})`, statusX + 14, boxY + 22);

    // SP Bar
    ctx.font = '12px Consolas, monospace';
    ctx.fillText(`SP: ${this.player.sp}/${this.player.maxSp}`, statusX + 14, boxY + 40);
    const spRatio = this.player.sp / this.player.maxSp;
    ctx.fillStyle = '#1c2128';
    ctx.fillRect(statusX + 85, boxY + 31, 120, 8);
    ctx.fillStyle = '#3498db';
    ctx.fillRect(statusX + 85, boxY + 31, Math.round(120 * spRatio), 8);

    // 6 Limbs Grid
    const limbs = this.player.limbs;
    const limbList = [
      { key: 'head', label: 'Head' },
      { key: 'torso', label: 'Torso' },
      { key: 'larm', label: 'L.Arm' },
      { key: 'rarm', label: 'R.Arm' },
      { key: 'lleg', label: 'L.Leg' },
      { key: 'rleg', label: 'R.Leg' }
    ];

    limbList.forEach((item, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const lx = statusX + 14 + col * 140;
      const ly = boxY + 60 + row * 22;

      const lData = limbs[item.key];
      const ratio = lData.hp / lData.max;
      const color = ratio <= 0 ? '#e74c3c' : (ratio < 0.4 ? '#f39c12' : '#2ecc71');
      const text = ratio <= 0 ? `${item.label}: CRIPPLED` : `${item.label}: ${lData.hp}/${lData.max}`;

      ctx.fillStyle = color;
      ctx.font = '12px Consolas, monospace';
      ctx.fillText(text, lx, ly);
    });

    const wieldName = this.player.wielded ? this.player.wielded.name : 'Bare Fists';
    ctx.fillStyle = '#f1c40f';
    ctx.fillText(`Weapon: ${wieldName}`, statusX + 14, boxY + boxH - 12);

    // --- COMMAND BOX ---
    if (this.state === 'COMMAND') {
      const cmds = ['⚔️ Attack', '⚡ Skills', '🛡️ Guard / Rest (+SP)', '🎒 Items', '🏃 Escape'];
      cmds.forEach((cmd, idx) => {
        const cx = pad + 20;
        const cy = boxY + 26 + idx * 24;
        const isSel = idx === this.selectedCmd;
        ctx.fillStyle = isSel ? '#f1c40f' : '#d0d7de';
        ctx.fillText(`${isSel ? '▶ ' : '  '}${cmd}`, cx, cy);
      });
    } else if (this.state === 'TARGET_SELECT') {
      // Fear & Hunger Target Parts
      ctx.fillStyle = '#58a6ff';
      ctx.font = 'bold 12px Consolas, monospace';
      const targetTitle = this.pendingSkill ? `TARGET FOR ${this.pendingSkill.name.toUpperCase()}:` : 'SELECT TARGET PART:';
      ctx.fillText(targetTitle, pad + 15, boxY + 22);

      const parts = [
        { name: 'Torso / Body', desc: '95% Acc, Standard damage' },
        { name: 'Head', desc: '60% Acc, 220% Critical damage' },
        { name: 'Arms / Claws', desc: '85% Acc, Chance to Cripple Atk' }
      ];

      parts.forEach((p, idx) => {
        const cx = pad + 15;
        const cy = boxY + 45 + idx * 30;
        const isSel = idx === this.selectedTarget;

        ctx.fillStyle = isSel ? '#f1c40f' : '#ffffff';
        ctx.font = 'bold 13px Consolas, monospace';
        ctx.fillText(`${isSel ? '▶ ' : '  '}${p.name}`, cx, cy);

        ctx.fillStyle = '#8b949e';
        ctx.font = '11px Consolas, monospace';
        ctx.fillText(`   ${p.desc}`, cx, cy + 14);
      });
    } else if (this.state === 'SUBMENU_SKILLS') {
      const skills = this.getSkills();
      skills.forEach((sk, idx) => {
        const cx = pad + 15;
        const cy = boxY + 26 + idx * 26;
        const isSel = idx === this.selectedSubIndex;
        ctx.fillStyle = isSel ? '#f1c40f' : (this.player.sp >= sk.sp ? '#ffffff' : '#7f8c8d');
        ctx.fillText(`${isSel ? '▶ ' : '  '}${sk.name} (${sk.sp} SP)`, cx, cy);
      });
    } else if (this.state === 'SUBMENU_ITEMS') {
      const items = this.getUsableItems();
      if (items.length === 0) {
        ctx.fillStyle = '#7f8c8d';
        ctx.fillText('No usable items!', pad + 20, boxY + 45);
        ctx.fillText('[ESC] to go back', pad + 20, boxY + 75);
      } else {
        const maxVisible = 4;
        const scrollOffset = Math.max(0, Math.min(this.selectedSubIndex - (maxVisible - 1), Math.max(0, items.length - maxVisible)));
        for (let i = 0; i < maxVisible; i++) {
          const itemIdx = scrollOffset + i;
          if (itemIdx >= items.length) break;
          const it = items[itemIdx];
          const cx = pad + 15;
          const cy = boxY + 26 + i * 24;
          const isSel = itemIdx === this.selectedSubIndex;
          ctx.fillStyle = isSel ? '#f1c40f' : (it.type === 'throwable' ? '#ff7b72' : '#ffffff');
          ctx.fillText(`${isSel ? '▶ ' : '  '}${it.name}`, cx, cy);
        }
      }
    }
  }
}

const battle = new BattleEngine();
