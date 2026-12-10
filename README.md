# CATACLYSM: ZERO HOUR (Fear & Hunger Retro JRPG Edition)
> A nostalgic 16-bit post-apocalyptic JRPG featuring retro title screens, save/load, Fear & Hunger targeted combat & limb mechanics, and an expansive multi-map world.

---

## 🎮 How to Play
Open `index.html` directly in any web browser:
```powershell
Start-Process "C:\Users\user\.gemini\antigravity\scratch\cataclysm-mini\index.html"
```
Or open [index.html](file:///C:/Users/user/.gemini/antigravity/scratch/cataclysm-mini/index.html).

---

## 📺 Retro Title Screen & Save System
* **[NEW GAME]:** Starts a fresh survivor run in the Safehouse Cabin.
* **[CONTINUE]:** Loads your saved location, inventory, limbs, and stats directly from browser storage.
* **[SURVIVAL GUIDE]:** Full tactical guide with combat tips and limb survival rules.
* **In-Game Save:** Select `[SAVE GAME PROGRESS]` in your backpack menu (<kbd>Esc</kbd>) or rest in any bed/cot to auto-save!

---

## 🗺️ 10 Interconnected Locations (Including City Expansion!)
1. **Safehouse Cabin (`shelter`):** Your safe haven. Rest on the cot to restore HP, SP, heal all limbs, and auto-save.
2. **Central Town Street (`town_street`):** Hub connecting **[<-- TO CITY]** (West) and **[TO FOREST -->]** (East), plus **Safehouse**, **Hardware & Tools**, and **Emergency Pharmacy**.
3. **Ruined City Downtown (`city_downtown`):** Urban avenue west of town featuring wrecked cars, city dumpsters, park herbs, Armored Riot Zombies, and 3 enterable buildings:
   * **Mart-24 Convenience Store (`convenience_store`):** Pantry shelves, bottles, alcohol, batteries, and rations.
   * **Metro Apartments (`apartment`):** Resting sofa-bed, kitchen pantry, and bedroom supplies.
   * **City Auto Scrapyard (`scrapyard`):** Steel parts bins, electrical salvage, wrecked van, and the Scrapyard Riot Hulk.
4. **Hardware Store (`hardware_store`):** Toolboxes and weapon lockers guarded by a Bloated Overseer.
5. **Emergency Clinic (`clinic`):** Stocked with sterile bandages, rubbing alcohol, painkillers, and clean water.
6. **Forest Outskirts (`forest`):** Dense pine forest with wild medicinal herb patches, airdrop crate, and the **Military Bunker Hatch**.
7. **Military Fallout Bunker (`bunker`):** Concrete underground bunker with high-tier armory lockers and ration vaults.

---

## 🔧 Field Crafting Bench (<kbd>C</kbd>)
Every scavenged component & scrap item is useful! Press <kbd>C</kbd> anywhere (or inside Inventory) to craft 15 blueprints:
* **Trash & Component Salvage:** Flatten *Empty Tin Cans* into *Scrap Metal*, wrap *Broken Glass* + *Cotton Rags* into a *Glass Shiv*, filter *Murky Water* through *Rags* into *Clean Water*, or steep *Wild Herbs* in *Plastic Bottles* into *Infused Herbal Tonic*.
* **Crafted Weapons:** *Wrapped Glass Shiv*, *Spiked Nail Club*, *Makeshift Spear*, *Scrap Saw Cleaver*, and *Voltaic Stun Baton* (Pipe + Power Cell + Wire + Duct Tape).
* **Medical & Combat Throwables:** *Herbal Poultice*, *Field Antiseptic Wrap*, *Improvised Limb Splint*, *Molotov Cocktail*, *Nail Can Bomb*, and *Arc Shock Bomb* (usable in battle `[Items]`).

---

## 👁️ Monster Awareness & Stealth System (<kbd>Shift</kbd> / <kbd>F</kbd>)
* **Active Sight & Chasing:** Roaming zombies and mutants spot you within line of sight (`7` tiles) and hear loud footsteps (`3` tiles).
  * `?` (**Suspicious**, yellow bar): Investigating your movement.
  * `!` (**Alert**, pulsing red bar): **Actively chases you across the map** and initiates combat if it reaches you!
* **Stealth / Sneak Stance (<kbd>Shift</kbd> or <kbd>F</kbd>):**
  * Crouch into **Sneak Mode** (`SNEAK` cyan HUD indicator & aura) to move silently—**your awareness meter will NOT rise while sneaking**, letting you slip past zombies or hide behind cars, dumpsters, trees, and walls to cool alert levels down.
  * **Sneak Ambush:** Attacking an unaware zombie while sneaking grants a **+50% First-Strike Ambush Bonus** (+25% Crit)!

---

## 🩸 Fear & Hunger Targeted Combat & Skills
* **Target Specific Enemy Parts:**
  * **Head:** 60% Accuracy, high-risk **220% Critical Strike**!
  * **Arms / Claws:** 85% Accuracy, chance to **cripple and cut enemy attack power in half**!
  * **Torso / Body:** 95% Accuracy, steady reliable damage.
* **Targeted Skills:** Offensive skills like **Heavy Bash** and **Aimed Strike** now ALSO prompt you to pick which enemy body part to smash!
  * Aim a *Heavy Bash* at the Head for devastating 400% skull-crushing damage!
  * Aim a *Heavy Bash* at the Arms to shatter their claws!
* **Guard / Rest (+SP):** Halves incoming damage, restores **+15 SP**, and protects limbs from fractures.

---

## 🎒 Separated Inventory & System Menus
* **Press <kbd>Tab</kbd> (or <kbd>I</kbd>) — Survivor Status & Backpack:**
  * **Left Column:** Real-time visual health bars for all 6 limbs (Head, Torso, Left/Right Arm, Left/Right Leg), HP, SP, Hunger %, and Thirst %.
  * **Right Column:** Scrollable backpack with a dedicated **Item Preview Box** with automatic text-wrapping and stats (Bash, Cut, Pierce, Healing, Relief).
  * Equip weapons, bandage wounded limbs, or eat/drink with <kbd>Space</kbd> / <kbd>Enter</kbd>.
* **Press <kbd>Esc</kbd> — System / Pause Menu:**
  * **Save Game Progress:** Saves location, vitals, limb integrity, and backpack into browser storage.
  * **Load Saved Game:** Instant load without restarting.
  * **Audio Toggle:** Turn sound effects ON or MUTED.
  * **Survival Guide & Controls:** View all rules & combat advice.
  * **Return to Title Screen:** Gracefully exit back to the main title screen.
  * **Resume Game:** Return to the wasteland.
