    function renderRoster() {
      const attending = getTurnOrder();
      const absent = CHARACTERS.filter((character) => (state.absentCharacterIds || []).includes(character.id));
      const roster = [...attending, ...absent];
      document.getElementById("roster-count").textContent = `${attending.length}/${CHARACTERS.length}`;
      document.getElementById("roster").innerHTML = roster.map((character) => {
        const isAbsent = absent.includes(character);
        const isCurrent = !isAbsent && getCurrentCharacter().id === character.id;
        const initiative = state.initiativeScores?.[character.id];
        return `<button class="nav-button ${state.selectedId === character.id && state.view === "sheet" ? "active" : ""} ${isAbsent ? "is-absent" : ""}" data-character="${character.id}" ${isAbsent ? 'aria-label="' + escapeHtml(character.name) + ', absent this session"' : ""}>
          ${avatarStyle(character)}
          <span class="roster-person"><span class="roster-name">${escapeHtml(character.name)}</span><span class="roster-class">${escapeHtml(characterSummary(character))}</span></span>
          ${isAbsent ? '<span class="roster-status">Absent</span>' : Number.isSafeInteger(initiative) ? `<span class="roster-initiative">${initiative}</span>` : ""}
          ${isCurrent ? '<span class="turn-indicator">Turn</span>' : ""}
        </button>`;
      }).join("");
    }

    function renderSummary() {
      const allResources = CHARACTERS.flatMap((character) => {
        const current = state.characters[character.id].resources;
        return Object.keys(character.resources).map((resource) => current[resource] / character.resources[resource]);
      });
      const average = Math.round((allResources.reduce((sum, value) => sum + value, 0) / allResources.length) * 100);
      const totalAbilities = CHARACTERS.reduce((total, character) => total + allCharacterAbilities(character).length, 0);
      const current = getCurrentCharacter();
      return `<div class="summary-grid">
        <article class="summary-card"><div class="summary-top"><span class="summary-label">Party members</span><span class="summary-icon">♙</span></div><div class="summary-value">${CHARACTERS.length}</div><div class="summary-foot">Adventurers in the party</div></article>
        <article class="summary-card"><div class="summary-top"><span class="summary-label">Party rotation</span><span class="summary-icon">◷</span></div><div class="summary-value">${state.turn}</div><div class="summary-foot">Advances after everyone takes a turn</div></article>
        <article class="summary-card"><div class="summary-top"><span class="summary-label">Next in order</span><span class="summary-icon">➜</span></div><div class="summary-value" style="font-size:20px">${escapeHtml(current.name.split(" ")[0])}</div><div class="summary-foot">${escapeHtml(characterSummary(current))}</div></article>
        <article class="summary-card"><div class="summary-top"><span class="summary-label">Party resources</span><span class="summary-icon">◈</span></div><div class="summary-value">${average}<span style="font:12px system-ui;color:var(--muted)">%</span></div><div class="summary-foot">${totalAbilities} abilities ready to track</div></article>
      </div>`;
    }

    function renderPlayerCard(character) {
      const current = getCurrentCharacter().id === character.id;
      return `<article class="player-card ${current ? "current-turn" : ""}" data-open-character="${character.id}" tabindex="0" role="button" aria-label="Open ${escapeHtml(character.name)}'s character sheet">
        <div class="player-card-head">
          ${avatarStyle(character)}
          <div class="player-card-info"><div class="player-card-name">${escapeHtml(character.name)}</div><div class="player-card-class">${escapeHtml(characterSummary(character))}</div></div>
          ${current ? '<span class="turn-tag">CURRENT TURN</span>' : ""}
        </div>
        <div class="card-bars">
          ${resourceBar(character, "health", "Health")}
          ${resourceBar(character, "mana", "Mana")}
          ${resourceBar(character, "stamina", "Stamina")}
        </div>
        <div class="essence-list card-essences" aria-label="Essences">${character.essences.map((essence) => `<span class="essence-chip">${escapeHtml(essence)}</span>`).join("")}</div>
        <div class="quick-stats">
          <div class="quick-stat"><b>${renderStatValue(character, "physicalAttack")}</b><span>Phys. atk</span></div>
          <div class="quick-stat"><b>${renderStatValue(character, "magic")}</b><span>Magic</span></div>
          <div class="quick-stat"><b>${renderStatValue(character, "speed")}</b><span>Speed</span></div>
        </div>
      </article>`;
    }

    function renderInitiativePanel() {
      const character = getSelectedCharacter();
      const order = getTurnOrder();
      const attending = order.length;
      const allRolled = attending > 0 && order.every((player) => Number.isSafeInteger(state.initiativeScores?.[player.id]));
      const present = !(state.absentCharacterIds || []).includes(character.id);
      const score = state.initiativeScores?.[character.id];
      const row = `<div class="initiative-row ${present ? "" : "is-absent"}">
          <div class="initiative-player">${avatarStyle(character)}<div><div class="next-name">${escapeHtml(character.name)}</div><div class="next-label">${present ? "Attending" : "Absent this session"}</div></div></div>
          <label class="initiative-score"><span>Initiative</span><input type="number" min="-999" max="999" step="1" inputmode="numeric" data-initiative="${escapeHtml(character.id)}" value="${Number.isSafeInteger(score) ? score : ""}" ${present ? "" : "disabled"} aria-label="${escapeHtml(character.name)} initiative"></label>
          <label class="attendance-toggle"><input type="checkbox" data-attendance="${escapeHtml(character.id)}" ${present ? "checked" : ""}><span>Attending</span></label>
        </div>`;
      const orderSummary = order.map((player, index) => `<span class="initiative-order-chip">${index + 1}. ${escapeHtml(player.name)}${Number.isSafeInteger(state.initiativeScores?.[player.id]) ? ` · ${state.initiativeScores[player.id]}` : ""}</span>`).join("");
      return `<section class="panel initiative-panel"><div class="initiative-heading"><div><div class="section-title">Session initiative</div><div class="section-helper">Set ${escapeHtml(character.name)}'s initiative and attendance here. Highest initiative acts first; tied rolls keep the roster order.</div></div><button class="button" data-action="new-initiative-session">↻ New session</button></div><div class="initiative-list">${row}</div><div class="initiative-footer"><div><div class="section-helper">${attending} attending · ${CHARACTERS.length - attending} absent</div><div class="initiative-order">${orderSummary || "No players attending"}</div></div><span class="initiative-status ${allRolled ? "ready" : ""}">${allRolled ? "Initiative ready" : "Waiting for initiative rolls"}</span></div></section>`;
    }

    function renderOverview() {
      return `<div class="page-head"><div><div class="eyebrow">Campaign dashboard</div><h1>The party at a glance</h1><p class="subtitle">A clear view of your adventurers, their resources, and what comes next.</p></div><button class="button" data-action="confirm-reset">↻ <span>Reset campaign</span></button></div>
        ${turnBanner()}
        ${renderSummary()}
        <section>
          <div class="section-head"><div class="section-title">Adventuring party</div><div class="section-helper">Select a character to open their full sheet</div></div>
          <div class="player-grid">${CHARACTERS.map(renderPlayerCard).join("")}</div>
        </section>`;
    }

   // Keep the requested stat pairings together as columns, not row-major grid cells.
    function renderCoreStats(character) {
      const columns = [
        [["manaRecovery", "Mana recovery / turn"], ["staminaRecovery", "Stamina recovery / turn"]],
        [["physicalAttack", "Physical attack"], ["damageResistance", "Damage resistance"]],
        [["magic", "Magic"], ["magicResistance", "Magic resistance"]],
        [["reflexes", "Reflexes"], ["speed", "Speed"]]
      ];
      return `<div class="stat-columns">${columns.map((column) =>
        `<div class="stat-column">${column.map(([stat, label]) => statTile(character, stat, label)).join("")}</div>`
      ).join("")}</div>`;
    }

    function renderCharacterCollection(character, field, title) {
      const entries = Array.isArray(character[field]) ? character[field] : [];
      const rows = entries
        .filter((entry) => entry && typeof entry.name === "string")
        .map((entry) => `<div class="ability-row equipment-row">
          <div><div class="ability-name">${escapeHtml(entry.name)}</div>${entry.description ? `<div class="ability-description">${escapeHtml(entry.description)}</div>` : ""}${field === "inventory" ? renderWeaponImbuementControls(character, entry) : ""}</div>
        </div>`)
        .join("");
      return `<section class="ability-section">
        <div class="ability-heading"><div class="section-title">${escapeHtml(title)}</div><div class="section-helper">${entries.length} configured</div></div>
        <div class="ability-group"><div class="ability-list">${rows || `<div class="empty-note">No ${escapeHtml(title.toLowerCase())} configured for this character yet.</div>`}</div></div>
      </section>`;
    }

    function renderWeaponImbuementControls(character, source, equipped = false) {
      if (!source.weaponImbuement) return "";
      if (!isValidWeaponImbuementConfiguration(source)) {
        return '<div class="section-helper">Invalid weapon imbuement configuration. Check the code.</div>';
      }

      const currentImbuements = getSourceWeaponImbuements(character.id, source.id);
      const maximum = source.weaponImbuement.maxWeapons;
      const count = currentImbuements.length;
      const availableWeapons = CHARACTERS.flatMap((weaponOwner) =>
        (weaponOwner.equipment || [])
          .filter((weapon) =>
            weapon.type === "weapon" &&
            !currentImbuements.some((entry) =>
              entry.weaponOwnerId === weaponOwner.id && entry.weaponId === weapon.id
            ) &&
            !weaponAlreadyHasImbuementEffect(weaponOwner, weapon, source)
          )
          .map((weapon) => ({ weaponOwner, weapon }))
      );
      const requiresEquipped = source.weaponImbuement.requiresEquipped === true;
      const sourceReady = !requiresEquipped || equipped;
      const status = maximum === undefined ? `${count} weapon${count === 1 ? "" : "s"} imbued` : `${count}/${maximum} weapons imbued`;
      let action = "";
      if (!sourceReady) {
        action = '<span class="section-helper">Equip this item before imbuing a weapon.</span>';
      } else if (maximum !== undefined && count >= maximum) {
        action = '<span class="section-helper">Imbuement limit reached.</span>';
      } else if (!availableWeapons.length) {
        action = '<span class="section-helper">No unimbued weapons available.</span>';
      } else {
        action = `<select class="variant-select" data-imbue-weapon aria-label="${escapeHtml(source.name)} weapon to imbue">${availableWeapons.map(({ weaponOwner, weapon }) =>
          `<option value="${escapeHtml(weapon.id)}" data-imbue-owner="${escapeHtml(weaponOwner.id)}">${escapeHtml(weaponOwner.name)} — ${escapeHtml(weapon.name)}</option>`
        ).join("")}</select><button class="button subtle" data-imbue-source="${escapeHtml(source.id)}">Imbue weapon</button>`;
      }
      return `<div class="equipment-attack-option weapon-imbuement-controls"><span class="section-helper">${escapeHtml(status)}</span>${action}</div>`;
    }

    function renderWeaponImbuements(character, weapon) {
      return getWeaponImbuements(character, weapon.id).map((imbuement) => {
        const sourceCharacter = characterById(imbuement.sourceCharacterId || character.id);
        const source = sourceCharacter && getWeaponImbuementSource(sourceCharacter, imbuement.sourceItemId);
        if (!source) return "";
        const afflictionNames = source.weaponImbuement.afflictionEffects
          .map((effect) => AFFLICTION_GLOSSARY[effect.afflictionId]?.name || effect.afflictionId)
          .join(", ");
        return `<div class="equipment-attack-option"><span class="section-helper">Imbued with ${escapeHtml(source.name)} (${escapeHtml(sourceCharacter.name)}) · ${escapeHtml(afflictionNames)}</span><button class="button subtle" data-remove-weapon-imbuement="${escapeHtml(imbuement.id)}">Remove imbuement</button></div>`;
      }).join("");
    }

    function getSummonStatModifiers(character, stat) {
      const modifiers = getStatModifiers(character, stat, false, false);
      const progress = state.characters[character.id];
      for (const ability of allCharacterAbilities(character)) {
        for (const configuration of [ability, ...(ability.variants || [])]) {
          const isPassive = isPassiveConfiguration(configuration);
          const isActiveToggle = configuration.activeMode === "toggle" &&
            progress.activeAbilities?.[abilityStateKey(ability, configuration === ability ? null : configuration)];
          if (!isPassive && !isActiveToggle) continue;
          for (const effect of configuration.statEffects || []) {
            if (effect.stat !== stat || effect.target !== "others") continue;
            modifiers.push({
              bonus: enhancedAbilityEffectBonus(character, ability, configuration, stat, effect.bonus),
              source: ability.name,
              detail: isPassive ? "Passive effect" : "Active"
            });
          }
        }
      }

      const activeOthersEffects = new Map();
      for (const activeEffect of state.activeStatEffects) {
        if (activeEffect.sourceCharacterId !== character.id) continue;
        const effect = findConfiguredStatEffect(
          activeEffect.sourceCharacterId,
          activeEffect.sourceAbilityId,
          activeEffect.sourceConfigurationId,
          activeEffect.effectId,
          activeEffect.sourceItemId
        );
        if (!effect || effect.stat !== stat || effect.target !== "others") continue;
        const eventKey = activeEffect.id.slice(0, activeEffect.id.lastIndexOf(":"));
        if (activeOthersEffects.has(eventKey)) continue;

        const ability = allCharacterAbilities(character).find((entry) => entry.id === activeEffect.sourceAbilityId);
        const sourceItem = activeEffect.sourceItemId
          ? character.equipment?.find((item) => item.id === activeEffect.sourceItemId)
          : null;
        const configuration = [ability, ...(ability.variants || [])]
          .find((entry) => entry.id === activeEffect.sourceConfigurationId) || ability;
        activeOthersEffects.set(eventKey, {
          bonus: sourceItem
            ? effect.bonus
            : activeEffect.boosted
              ? activeEffect.bonus
              : enhancedAbilityEffectBonus(character, ability, configuration, stat, effect.bonus),
          source: sourceItem?.name || ability.name,
          detail: `${activeEffect.remainingTurns} turn${activeEffect.remainingTurns === 1 ? "" : "s"} remaining`
        });
      }
      modifiers.push(...activeOthersEffects.values());
      return modifiers;
    }

    function renderSummons(character) {
      const summons = state.characters[character.id].summons || [];
      if (!summons.length) return "";
      const summonStats = [
        ["physicalAttack", "Physical attack"], ["damageResistance", "Damage resistance"],
        ["magic", "Magic"], ["magicResistance", "Magic resistance"],
        ["speed", "Speed"], ["reflexes", "Reflexes"]
      ];
      const modifiersByStat = new Map(summonStats.map(([stat]) => [
        stat,
        getSummonStatModifiers(character, stat)
      ]));
      const effects = new Map();
      for (const [stat, label] of summonStats) {
        for (const modifier of modifiersByStat.get(stat)) {
          const key = JSON.stringify([modifier.source, modifier.detail, String(modifier.bonus)]);
          const entry = effects.get(key) || { ...modifier, stats: [] };
          entry.stats.push(label);
          effects.set(key, entry);
        }
      }
      const effectRows = [...effects.values()].map((effect) => {
        const bonus = String(effect.bonus);
        const displayBonus = /^[+-]/.test(bonus) ? bonus : `+${bonus}`;
        return `<div class="summon-buff-entry"><strong>${escapeHtml(effect.source)} ${escapeHtml(displayBonus)}</strong><span>${escapeHtml(effect.stats.join(", "))} · ${escapeHtml(effect.detail)}</span></div>`;
      }).join("");
      return `<section class="ability-section summon-section">
        <div class="ability-heading"><div><div class="section-title">Active summons & familiars</div><div class="section-helper">Each summon has its own health pool and base stats. Effects that target the party or allies also affect these summons; effects targeting only their summoner do not.</div></div><div class="section-helper">${summons.length} active</div></div>
        <div class="summon-grid">${summons.map((summon) => `<article class="panel summon-card" data-summon-id="${escapeHtml(summon.id)}">
          <div class="summon-head"><strong>${escapeHtml(summon.name)}</strong><button class="button subtle" data-remove-summon="${escapeHtml(summon.id)}">Dismiss</button></div>
          <div class="summon-health">
            <label>Current HP <input type="number" min="0" step="1" data-summon-value="health" value="${summon.health}"></label>
            <label>Max HP <input type="number" min="0" step="1" data-summon-value="maxHealth" value="${summon.maxHealth}"></label>
            <button class="button subtle" data-summon-health="${escapeHtml(summon.id)}" data-field="health">Set HP</button>
            <button class="button subtle" data-summon-health="${escapeHtml(summon.id)}" data-field="maxHealth">Set max</button>
          </div>
          <div class="summon-track"><div class="summon-fill" style="width:${summon.maxHealth > 0 ? Math.max(0, Math.min(100, summon.health / summon.maxHealth * 100)) : 0}%"></div></div>
          <div class="section-helper">${summon.health} / ${summon.maxHealth} HP</div>
          <div class="summon-stat-heading">Stats</div>
          <div class="summon-stat-grid">${summonStats.map(([key, label]) => {
            const modifiers = modifiersByStat.get(key);
            const modifierChips = modifiers.map((modifier) => {
              const bonus = String(modifier.bonus);
              const displayBonus = /^[+-]/.test(bonus) ? bonus : `+${bonus}`;
              return `<span class="stat-modifier" title="${escapeHtml(modifier.source)} · ${escapeHtml(modifier.detail)}">${escapeHtml(displayBonus)}</span>`;
            }).join("");
            return `<label class="summon-stat"><span>${label}</span><input type="text" maxlength="40" placeholder="Not set" data-summon-stat="${key}" value="${escapeHtml(summon.stats?.[key] ?? "")}" aria-label="${escapeHtml(summon.name)} ${label} base stat">${modifierChips ? `<span class="summon-stat-modifiers">${modifierChips}</span>` : ""}</label>`;
          }).join("")}</div>
          ${effectRows ? `<div class="summon-stat-heading">Applied buffs &amp; effects</div><div class="summon-buff-list">${effectRows}</div>` : ""}
        </article>`).join("")}</div>
      </section>`;
    }

    function renderSheet() {
      const character = getSelectedCharacter();
      const order = getTurnOrder();
      const next = order.length > 1 ? order[(state.turnIndex + 1) % order.length] : null;
      return `<div class="page-head"><div><div class="eyebrow">Character sheet · ${escapeHtml(character.rank)}</div><h1>${escapeHtml(character.name)}</h1><p class="subtitle">${escapeHtml(characterSummary(character))}</p></div><button class="button" data-action="confirm-reset">↻ <span>Reset campaign</span></button></div>
        <div class="sheet-layout">
          <div class="sheet-main">
            <div class="identity-card">
              ${avatarStyle(character, "identity-avatar")}
              <div class="identity-info"><div class="identity-name">${escapeHtml(character.name)}</div><div class="identity-sub">${escapeHtml(characterSummary(character))}</div><div class="essence-list">${character.essences.map((essence) => `<span class="essence-chip">${escapeHtml(essence)}</span>`).join("")}</div></div><div class="identity-shields">${(state.characters[character.id].shields || []).map((shield) => `<span class="shield-chip">${escapeHtml(shield.name)}${Number.isSafeInteger(shield.remainingTurns) ? ` · ${shield.remainingTurns} turn${shield.remainingTurns === 1 ? "" : "s"} left` : ""} <button data-remove-shield="${escapeHtml(shield.id)}" aria-label="Remove ${escapeHtml(shield.name)}">×</button></span>`).join("")}</div>
              ${getCurrentCharacter().id === character.id ? '<span class="turn-tag">CURRENT TURN</span>' : ""}
            </div>
            <section class="panel resource-panel">
              <div class="section-head" style="margin:0"><div class="section-title">Resources</div><label class="resource-adjustment">Adjust by <input type="number" min="1" step="1" inputmode="numeric" value="${escapeHtml(resourceAdjustmentAmount)}" data-resource-adjustment aria-label="Resource adjustment amount"></label></div>
              <div class="resource-list">
                ${resourceControl(character, "health", "Health")}
                ${resourceControl(character, "mana", "Mana")}
                ${resourceControl(character, "stamina", "Stamina")}
              </div>
            </section>
            <section class="panel stats-panel">
              <div class="section-head" style="margin:0"><div class="section-title">Core stats</div><div class="section-helper">Configured stats</div></div>
              <div class="core-stats">
                ${renderCoreStats(character)}
              </div>
            </section>
          </div>
          <aside class="sheet-aside">
            <section class="panel aside-panel">
              <div class="aside-heading">Turn order</div>
              <div class="next-turn">${avatarStyle(getCurrentCharacter())}<div><div class="next-name">${escapeHtml(getCurrentCharacter().name)}</div><div class="next-label">Current · Round ${state.turn}</div></div></div>
              ${next ? `<div class="next-turn" style="margin-top:12px">${avatarStyle(next)}<div><div class="next-name">${escapeHtml(next.name)}</div><div class="next-label">Up next</div></div></div>` : '<div class="empty-note">No other attending players.</div>'}
              <div class="turn-actions"><button class="button primary" data-action="end-turn">End ${escapeHtml(getCurrentCharacter().name.split(" ")[0])}'s turn →</button><button class="button subtle" data-action="confirm-reset">↻ Reset session</button></div>
              <div class="regen-note">Ending the current turn restores mana and stamina, then reduces that character’s cooldowns. Active durations count down on the owner’s turns; cooldowns pause until an effect expires.</div>
            </section>
            <section class="panel aside-panel">
              <div class="aside-heading">Session</div>
              <div class="next-turn"><div class="turn-symbol" style="width:32px;height:32px">◷</div><div><div class="next-name">Round ${state.turn}</div><div class="next-label">Full attending-party rotation counter</div></div></div>
              ${renderInitiativePanel()}
              <div class="regen-note">Progress is saved automatically. Starting a new session clears initiative and attendance, but keeps character progress.</div>
            </section>
          </aside>
        </div>
        ${renderRacialGifts(character)}
        ${renderAbilities(character)}
        ${renderEquipment(character)}
        ${renderCharacterCollection(character, "titles", "Titles")}
        ${renderCharacterCollection(character, "inventory", "Inventory")}
        ${renderSummons(character)}
        ${renderCharacterNotebook(character)}`;
    }

    function turnBanner() {
      const order = getTurnOrder();
      const ready = order.length > 0 && order.every((character) => Number.isSafeInteger(state.initiativeScores?.[character.id]));
      const current = getCurrentCharacter();
      return `<div class="turn-banner"><div class="turn-left"><div class="turn-symbol" aria-hidden="true">◷</div><div><div class="turn-label">${ready ? "Current turn" : "Initiative setup"}</div><div class="turn-player">${ready ? escapeHtml(current.name) : "Roll initiative for everyone attending"} <span class="turn-meta">${ready ? `· ${escapeHtml(characterSummary(current))}` : "· Turn rotation unlocks when all rolls are entered"}</span></div></div></div><button class="button primary" data-action="end-turn" ${ready ? "" : "disabled"}>${ready ? "End turn →" : "Awaiting rolls"}</button></div>`;
    }



    function resourceControl(character, key, label) {
      const current = state.characters[character.id].resources[key];
      const maximum = getResourceMaximum(character, key);
      return `<div class="resource-row">
        <div class="resource-title">${label}<small>Max ${maximum}</small></div>
        <div class="resource-track" aria-label="${label} ${current} of ${maximum}"><div class="resource-fill ${key} ${(key === "health" && (state.characters[character.id].shields || []).length) ? "shielded" : ""}" style="width:${resourcePercent(character, key)}%"></div></div>
        <div class="resource-controls">
          <button class="mini-button" data-resource="${key}" data-delta="-1" aria-label="Decrease ${label} by adjustment amount">−</button>
          <span class="resource-number">${current} / ${maximum}</span>
          <button class="mini-button" data-resource="${key}" data-delta="1" aria-label="Increase ${label} by adjustment amount">+</button>
        </div>
      </div>`;
    }

    function statTile(character, stat, label) {
      return `<div class="stat-tile"><div class="stat-value">${renderStatValue(character, stat)}</div><div class="stat-label">${escapeHtml(label)}</div></div>`;
    }

    function renderEquipment(character) {
      const equipment = character.equipment || [];
      const equippedIds = new Set(state.characters[character.id].equippedEquipment || []);
      const rows = equipment.length ? equipment.map((item) => {
        const equipped = equippedIds.has(item.id);
        const effects = (item.statEffects || []).map((effect) => {
          const label = effect.stat.replace(/[A-Z]/g, (letter) => ` ${letter.toLowerCase()}`);
          const bonus = /^[+-]/.test(effect.bonus) ? effect.bonus : `+${effect.bonus}`;
          return `<span class="cost-chip active-chip">${escapeHtml(label)} ${escapeHtml(bonus)}</span>`;
        }).join("");
        const attacks = item.type === "weapon" ? equipmentAttacks(item) : [];
        const weaponEffects = item.type === "weapon"
          ? weaponAfflictionConfigurations(character, item).map(({ effect }) => effect)
          : item.afflictionEffects || [];
        const attackOptions = attacks.map((attack) => {
          const validConfiguration = isValidAttackConfiguration(character, item, attack) &&
            weaponEffects.every(isValidWeaponAfflictionEffect);
          return `<div class="equipment-attack-option"><span class="section-helper">${escapeHtml(equipmentAttackSummary(character, item, attack))}</span>${equipped ? `<button class="button primary" data-equipment-attack="${escapeHtml(item.id)}" data-equipment-attack-id="${escapeHtml(attack.id)}" ${validConfiguration ? "" : "disabled"}>${escapeHtml(attack.name)}</button>` : ""}</div>`;
        }).join("");
        const imbuedEffects = item.type === "weapon" ? renderWeaponImbuements(character, item) : "";
        const imbuementControls = renderWeaponImbuementControls(character, item, equipped);
        const description = item.description
          ? renderAbilityDescription(item)
          : item.summary ? `<div class="ability-description">${escapeHtml(item.summary)}</div>` : "";
        const elementChoices = item.elementalAbilityChoices;
        const elementChoiceControl = Array.isArray(elementChoices)
          ? `<label class="section-helper">Element for Music abilities <select class="variant-select" data-equipment-element-choice="${escapeHtml(item.id)}" data-element-choice-character="${escapeHtml(character.id)}" aria-label="${escapeHtml(item.name)} element"><option value="">Choose an element</option>${elementChoices.map((choice) =>
            `<option value="${escapeHtml(choice)}" ${state.characters[character.id].equipmentElementChoices?.[item.id] === choice ? "selected" : ""}>${escapeHtml(choice)}</option>`
          ).join("")}</select>${equipped ? "" : " · Equip to apply"}</label>`
          : "";
        const recentAttacks = item.type === "weapon"
          ? (state.equipmentAttackLog || [])
            .filter((entry) => entry.characterId === character.id && entry.equipmentId === item.id)
            .slice(-5)
            .reverse()
            .map((entry) => {
              const attack = attacks.find((configuredAttack) =>
                configuredAttack.id === (entry.attackId || "default")
              );
              return attack
                ? `<div class="equipment-attack-entry">Round ${entry.turn}: ${escapeHtml(attack.name)} — ${escapeHtml(entry.damageSummary || equipmentAttackSummary(character, item, attack))}.</div>`
                : "";
            })
            .join("")
          : "";
        return `<div class="ability-row equipment-row">
          <div><div class="equipment-title"><span class="ability-name">${escapeHtml(item.name)}</span>${item.type ? `<span class="equipment-type">${escapeHtml(item.type)}</span>` : ""}${equipped ? '<span class="equipment-status">Equipped</span>' : ""}</div>${description}<div class="ability-costs">${effects}</div>${elementChoiceControl}${imbuedEffects}${imbuementControls}</div>
          <div class="equipment-actions"><button class="button ${equipped ? "" : "primary"}" data-equipment-toggle="${escapeHtml(item.id)}" aria-pressed="${equipped}">${equipped ? "Unequip" : "Equip"}</button>${equipped ? attackOptions : ""}${recentAttacks ? `<div class="equipment-attack-log" aria-live="polite">${recentAttacks}</div>` : ""}</div>
        </div>`;
      }).join("") : '<div class="empty-note">No equipment configured for this character yet.</div>';
      return `<section class="ability-section equipment-section">
        <div class="ability-heading"><div><div class="section-title">Equipment</div><div class="section-helper" style="margin-top:5px">Equip items independently. Equipped stat bonuses are applied to this sheet; weapon attacks use the selected stat and modifier and are recorded without damage tracking.</div></div><div class="section-helper">${equipment.length} configured</div></div>
        <div class="ability-group"><div class="ability-list">${rows}</div></div>
      </section>`;
    }



    function renderBuffs() {
      const characterOptions = CHARACTERS.map((character) =>
        `<option value="${escapeHtml(character.id)}" ${character.id === state.selectedId ? "selected" : ""}>${escapeHtml(character.name)}</option>`
      ).join("");
      const afflictionOptions = Object.entries(AFFLICTION_GLOSSARY).map(([id, entry]) =>
        `<option value="${escapeHtml(id)}">${escapeHtml(entry.name)}</option>`
      ).join("");
      const characterSections = CHARACTERS.map((character) => {
        const entries = state.activeAfflictions.filter((entry) => entry.characterId === character.id);
        const afflictionRows = entries.map((entry) => {
          const affliction = AFFLICTION_GLOSSARY[entry.afflictionId] || {
            name: entry.afflictionId,
            description: "Unknown affliction."
          };
          const duration = entry.remainingTurns === null ? "No expiry" : `${entry.remainingTurns} turn${entry.remainingTurns === 1 ? "" : "s"} remaining`;
          const source = entry.source ? ` · ${entry.source}` : "";
          return `<div class="affliction-entry">
            <div><div class="affliction-entry-name">${escapeHtml(affliction.name)} <span class="section-helper">×${entry.stacks}</span></div><div class="affliction-entry-detail">${escapeHtml(affliction.description)}<br>${escapeHtml(duration + source)}</div></div>
            <div class="affliction-entry-actions"><button class="mini-button" data-affliction-remove="${escapeHtml(entry.id)}" aria-label="Remove one ${escapeHtml(affliction.name)} stack from ${escapeHtml(character.name)}">−</button><span class="affliction-count">${entry.stacks} stack${entry.stacks === 1 ? "" : "s"}</span><button class="button subtle" data-affliction-clear="${escapeHtml(entry.id)}">Remove</button></div>
          </div>`;
        }).join("");
        const healingEffects = state.characters[character.id].healingOverTime || [];
        const healingRows = healingEffects.map((effect) => {
          const sourceCharacter = characterById(effect.sourceCharacterId);
          const sourceAbility = sourceCharacter && allCharacterAbilities(sourceCharacter)
            .find((ability) => ability.id === effect.sourceAbilityId);
          const source = sourceCharacter && sourceAbility
            ? ` · ${sourceCharacter.name} · ${sourceAbility.name}`
            : "";
          return `<div class="affliction-entry">
            <div><div class="affliction-entry-name">Amulet Healing over Time</div><div class="affliction-entry-detail">Restores +${effect.amountPerTurn} HP at the end of this character's turn.<br>${effect.remainingTurns} turn${effect.remainingTurns === 1 ? "" : "s"} remaining${escapeHtml(source)}</div></div>
            <div class="affliction-entry-actions"><button class="button subtle" data-remove-healing-over-time="${escapeHtml(effect.id)}" data-healing-target="${escapeHtml(character.id)}">Remove</button></div>
          </div>`;
        }).join("");
        const manaEffects = state.characters[character.id].manaOverTime || [];
        const manaRows = manaEffects.map((effect) => {
          const sourceCharacter = characterById(effect.sourceCharacterId);
          const sourceAbility = sourceCharacter && allCharacterAbilities(sourceCharacter)
            .find((ability) => ability.id === effect.sourceAbilityId);
          const sourceItem = sourceCharacter?.equipment?.find((item) => item.id === effect.sourceItemId);
          const source = sourceCharacter && sourceAbility
            ? ` · ${sourceCharacter.name} · ${sourceAbility.name}`
            : "";
          return `<div class="affliction-entry">
            <div><div class="affliction-entry-name">${escapeHtml(sourceItem?.name || "Mana over Time")}</div><div class="affliction-entry-detail">Restores +${effect.amountPerTurn} mana at the end of this character's turn.<br>${effect.remainingTurns} turn${effect.remainingTurns === 1 ? "" : "s"} remaining${escapeHtml(source)}</div></div>
            <div class="affliction-entry-actions"><button class="button subtle" data-remove-mana-over-time="${escapeHtml(effect.id)}" data-mana-target="${escapeHtml(character.id)}">Remove</button></div>
          </div>`;
        }).join("");
        const rows = afflictionRows + healingRows + manaRows;
        const activeEffects = entries.reduce((total, entry) => total + entry.stacks, 0) + healingEffects.length + manaEffects.length;
        return `<section class="affliction-player">
          <div class="affliction-player-head">${avatarStyle(character)}<div class="section-title">${escapeHtml(character.name)}</div><span class="section-helper">${activeEffects} active effect${activeEffects === 1 ? "" : "s"}</span></div>
          ${rows || '<div class="empty-note">No active buffs or afflictions.</div>'}
        </section>`;
      }).join("");
      return `<div class="page-head"><div><div class="eyebrow">Campaign effects</div><h1>Buffs &amp; Afflictions</h1><p class="subtitle">Track effects for the whole party. Durations decrease at the end of each affected character’s turn; entries without a duration remain until removed.</p></div></div>
        <section class="ability-section">
          <div class="ability-heading"><div><div class="section-title">Apply an affliction</div><div class="section-helper" style="margin-top:5px">Add or remove stacks for any player. Leave duration blank for a permanent effect.</div></div></div>
          <form class="affliction-form" data-add-affliction>
            <label>Character<select name="characterId">${characterOptions}</select></label>
            <label>Buff or affliction<select name="afflictionId">${afflictionOptions}</select></label>
            <label>Stacks<input type="number" name="stacks" min="1" max="999" step="1" value="1" required></label>
            <label>Duration (turns)<input type="number" name="duration" min="1" max="999" step="1" placeholder="No expiry"></label>
            <button class="button primary" type="submit">Apply</button>
          </form>
        </section>
        <section class="ability-section">
          <div class="ability-heading"><div><div class="section-title">Party effects</div><div class="section-helper" style="margin-top:5px">Stat effects configured on afflictions are reflected on character sheets and the DM overview.</div></div></div>
          ${characterSections}
        </section>`;
    }