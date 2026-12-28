    /*
     * CAMPAIGN SETUP
     * Stats may be numbers or dice-formula strings; base recovery stats must stay numeric.
     * Add statEffects to an ability or racial gift to apply a source-labeled stat bonus. Numeric bonuses and flat strings such as "+6" or "6" are valid; recovery modifiers must be flat numeric bonuses, not dice.
     * Effects stack and render separately; active effects need duration, while "passive" effects apply continuously.
     * Add costEffects to a passive to reduce mana/stamina costs for selected targets; abilityTags can limit which abilities are affected.
     * Add enhancements to a receiving ability; supported entries include { stat, bonus }, { effect, bonus }, cooldown/recharge reductions, resource maximum increases, and { costReduction: { mana, stamina } }. Cost reductions apply to activation and upkeep (upkeep uses the existing 6-second-turn conversion) when a matching enhancement passive or Boost effect applies.
     * Equipment can define cooldownEffects: [{ amount, abilityTags }] to reduce cooldowns of matching tagged abilities while equipped.
     * Equipment can define elementalAbilityChoices; while equipped, the selected choice adds "Elemental" and that element tag to matching Music-tagged abilities.
     * Equipment may define healingOverTime: { amountPerTurn, duration, abilityTags }; matching healing abilities apply a separate timed heal to the recipient selected by that ability.
     * Equipment may define manaOverTime with the same shape for matching targeted shield abilities, and triggeredStatEffects: [{ id, stat, bonus, duration, abilityTags }] for temporary bonuses granted when a matching ability is used.
     * A variant of a passive ability can set activeVersion: true to expose its own costs, cooldown, inputs, and effects as a usable action while keeping the parent passive.
     * Targeted shields can set shieldDuration in turns; the timer expires at the end of the shield recipient's turn. Omit it for toggleable or persistent shields.
     * Passive abilities can set manualAfflictionButtons: [{ id, afflictionId, target: "self" }] to add individual afflictions for triggers tracked outside the app.
     * Healing effects display their final dice formula for players to roll; update HP manually rather than resolving dice in the app.
     * Add inputFields: [{ id, label, min }] to request a whole-number value on use. Affliction effects can convert it to stacks with stacksFromInput: { field, divisor }.
     * Add afflictionEffects to abilities to apply glossary statuses: { id, afflictionId, target, stacks, duration, maxStacksPerTurn }.
     * Add "unlocked-potential" to a character's tags to allow mana/stamina ability spending below zero. While either is negative, they cannot activate any abilities until both are nonnegative.
     * Use trigger: "resourceChange" with resourceEffectId and condition: "increase" or "decrease" for conditional applications.
     * Set stacksFromPercentageOfMax: true to apply one stack per 1% of the actual resource change, rounded up.
     * maxStacksPerTurn is counted per ability effect and target, then resets when its source character ends their turn.
     * A missing duration or duration: null means permanent; timed effects decrease on the affected character's turns.
     * Use maxTotalStacks to cap an ability's stacks from that source; maxStacksPerTurn caps its additions per source turn.
     * Example: afflictionEffects: [{ id: "equilibrium-ward", afflictionId: "impervious", target: "self", stacks: 1, duration: null, maxStacksPerTurn: 2, maxTotalStacks: 10 }].
     * Glossary entries may define statEffects: [{ stat, bonus, perStack }]; perStack defaults to true. Use null duration for a status that does not expire.
     * Glossary resourceEffects use { resource, amountPerStack } and restore that resource on each affected character's turn.
     * Toggle abilities use activeMode: "toggle" and may define upkeep costs per owner turn. Cost reductions apply normally on activation; for upkeep, each normal reduction is divided by 10 per second and multiplied by the 6-second turn length.
     * Toggle statEffects stay active until the ability is turned off and do not require a duration.
     * Cost effect targets can also use "others" to affect everyone except the source.
     * Mana Tide uses { durationRounds, maxRecovery, manaPerRecovery, growth }.
     * Mana spent after cost reductions while it is active adds the matching recovery bonus to the character who paid it.
     * Crystal summon abilities can use { crystalSummon: { max, disableTurns } } to track a limited number of crystals with independent owner-turn disable timers.
     * Count enhancements belong on the receiving ability: enhancements: [{ effect: "summonCount" | "orbCount" | "crystalCount" | "afflictionStacks", bonus: 1 }].
     * A passive enhancement ability targets those abilities with enhancement: { target: "self" | "others" | "party" | "tagged" | "self-and-tagged", targetTags: ["Summon"] }.
     * Summon abilities may define summonStats in code, e.g. summonStats: { physicalAttack: "2D8", damageResistance: "3", magic: "1D6", magicResistance: "2", speed: "4", reflexes: "1D4", maxHealth: 30 }. Summons spawn at maxHealth; current health is then tracked on the summon sheet.

     * Each effect uses { id, resource, amount, target }; set amount to "XX" to ask on use.
     * Resource effect amounts may be negative to spend a resource, or positive to restore it.
     * Targets can be "self", "others"/"allies" (everyone except the source), "party", "tagged", or "self-and-tagged" (characters with abilities carrying one configured tag, matched case-insensitively).
     * Durations count down on each affected character's turn.
     * Example: statEffects: [{ id: "focus-magic", stat: "magic", bonus: "1D8", duration: 1, target: "self" }]. For tagged targets, add tags: ["Melee"].
     *
     * Shared ability tags are ordinary tags such as "movement" and "blood".
     * Use "passive" to remove costs, cooldowns, and the use button.
     * Ability variants are separate configurations nested on the ability, not separate category entries.
     * Variant fields override the base ability fields; set duration to keep a cooldown paused while the effect is active. \
     * Racial gifts are free to use and may have cooldown and duration fields.
     * Configure equipment as [{ id, name, type, summary, description, statEffects }].
     * Items that imbue weapons use weaponImbuement: { afflictionEffects, maxWeapons?, requiresEquipped? }; omit maxWeapons for no limit. They can target any party member's weapon; imbuements persist through session resets until removed and apply on each hit.
     * Optional summary and description text is shown below the equipment name.
     * Configure character titles and inventory as [{ name, description }].
     * Weapons use attacks: [{ id, name, stat, modifier }]; attack amounts include matching active/passive ability and racial-gift statEffects.
     * Tag an ability with "attack" to show its attack buttons. Configure attacks: [{ id, name, stats: ["physicalAttack", "magic"], modifier }] to add those stats together; statMode: "highest" uses only the stat with the highest average formula. A tagged ability without attacks defaults to physicalAttack.
     * Ability attacks use the same formula options as weapons (damageMultiplier and damageDieSides), but do not spend the ability's resources or trigger its cooldown.
     * Set damageMultiplier on a weapon (for example 0.75) to scale the selected stat and its bonuses, rounding up after the roll, before adding the weapon modifier.
     * Set damageDieSides on a weapon to convert every die in its attack stat, stat bonuses, and weapon modifier to that die size before damage scaling. Flat bonuses are unchanged.
     * A weapon without attacks gets a default Attack using item.stat (or physicalAttack) and item.modifier.
     * Weapon afflictionEffects use { id, afflictionId, target, stacks, duration }; attacks apply "wielder" effects, and only the wielder portion of "wielder-and-selected" effects. Selected-target effects are not applied by weapon attacks.
     * Example: { id: "spectres-blade", name: "Spectre's Blade", type: "weapon", attacks: [
     *   { id: "standard", name: "Standard Attack", stat: "physicalAttack", modifier: "1D8" },
     *   { id: "sneak", name: "Sneak Attack", stat: "physicalAttack", modifier: "2D8" }
     * ] }.
     * Equipped statEffects use { id, stat, bonus }.
     * Active abilities default to one use per owner turn.
     * Set usesPerTurn above 1 for an ability that can be used multiple times on its owner's turn.
     * Abilities may define charges and recharge; each spent charge restores after that many owner turns.
     * Set mana, stamina, or cooldown to "XX" to ask for that value when the ability is used.
     * Example: { mana: "XX", stamina: 10, cooldown: "XX" } asks for mana and cooldown.
     */
    const CHARACTERS = [
      {
        id: "Jamez", name: "Bob Smith", race: "Smoulder", magicspecialty: "Astral",
        rank: "Bronze", initials: "BS", color: "#d4cece", avatarBg: "#454340",
        resources: { health: 50, mana: 300, stamina: 300 },
        stats: { manaRecovery: 12, staminaRecovery: 64, physicalAttack: "2D8-2", damageResistance: "2D8", magic: "3D8+3.01", magicResistance: "3D8", speed: 32, reflexes: 5 },
        essences: ["Magic", "Mirror", "Flesh", "Doppelganger"],
        abilities: [
          { id: "bob-teleport", name: "Teleport", category: "Magic", summary: "Teleport to a point within sight.", description: "Teleports the user to a point within sight, with a maximum limit of 100 km, and You can also teleport essence users of Bronze rank and below with you for a cost of +5 per person; Iron rankers and below don\'t have a mana cost to teleport", mana: 40, stamina: 0, cooldown: 10, tags: ["Special Ability", "Magic", "Teleport"] },
          { id: "bob-spirit-reaper", name: "Spirit Reaper", category: "Magic", summary: "+1D8 disruptive force damage; can stun incorporeal foes.", description: "Inflicts additional disruptive force damage (+1D8) and drains mana equal to damage. Doubles mana drain and inflicts [stunned] on incorporeal and semi-incorporeal entities.", mana: 10, stamina: 10, cooldown: 0, tags: ["Melee", "Dimension", "Drain"], statEffects: [
            { id: "spirit-reaper-magic", stat: "magic", bonus: "1D8", duration: 1, target: "self" },
            { id: "spirit-reaper-attack", stat: "physicalAttack", bonus: "1D8", duration: 1, target: "self" }
          ], enhancements: [
            { stat: "magic", bonus: "+1" },
            { stat: "physicalAttack", bonus: "+1" }
          ] },
          { id: "bob-juxtapose", name: "Juxtapose", category: "Magic", summary: "Swap the location of two entities.", description: "Swap the location of two allies and/or enemies. You must be able to see both subjects. If an ally resists or prevents it, it is negated.Enemies affected by this ability take +10% from all sources for 1 turn.", mana: 40, stamina: 0, cooldown: 10, tags: ["Special Ability", "Magic", "Teleport"] },
          { id: "bob-power-lock", name: "Power Lock", category: "Magic", summary: "When the target uses an ability, a second one goes on cooldown.", description: "When the target uses an ability, a random other ability goes on cooldown and uses mana, as if it has been used, if the ability had no mana cost, the target suffers disruptive-force damage commensurate with the strength of the ability. If the target has no other abilities, the ability it used has doubled cooldown, or if the ability has no cooldown, it becomes unavailable for a brief period.", mana: 40, stamina: 0, cooldown: 10, tags: ["Special Ability", "Curse", "Magic"] },
          { id: "bob-strong-soul", name: "Strong Soul", category: "Magic", summary: "Resistances increased and you can physically interact with incorporeal entities.", description: "Disruptive force damage is reduced by a large amount, other damage is reduced by a small amount, increased curse, magic and unholy resistance. You can physically interact with incorporeal entities", mana: 0, stamina: 0, cooldown: 0, tags: ["Special Abiity", "Dimension", "Magic", "passive", "Attribute-Increasing"], statEffects: [
            { id: "strong-soul-damage-resistance", stat: "damageResistance", bonus: "1D8", target: "self" },
            { id: "strong-soul-magic-resistance", stat: "magicResistance", bonus: "1D8", target: "self" }
          ], enhancements: [
            { stat: "damageResistance", bonus: "+1" },
            { stat: "magicResistance", bonus: "+1" }
          ] },
          { id: "bob-mirror-magic", name: "Mirror Magic", category: "Mirror", summary: "Copy an ability an ally has used within the last turn", description: "Copy an ability an ally has used within the last turn. This ability has the same cost and cooldown as the original spell. Using this spell can increase or decrease the rank of the original spell to the rank of this spell, including gaining or losing effects. This also has a reduced cooldown and cost if the rank has been increased.", mana: "XX", stamina: "XX", cooldown: "XX", tags: ["Special Ability", "Magic", "Copy"] },
          { id: "bob-vengeance-Mirror", name: "Vengeance Mirror", category: "Mirror", summary: "Copy an ability an enemy has used once or twice.", description: "Copy an ability an enemy has used once or twice, Cost and cooldown are the same as the original. You may still use this if the original was negated.", mana: "XX", stamina: "XX", cooldown: "XX", tags: ["Special Attack", "Copy", "Retributive"] },
          { id: "bob-reflective-stance", name: "Reflective Stance", category: "Mirror", summary: "Increased damage resistance, if damage is fully blocked, it is reflected.", description: "The user braces for oncoming damage and receives an extra 1d8 of damage resistance until the user/'s next turn. If the user is hit by damage before the start of the user\'s next turn, the damage is reflected.", mana: 40, stamina: 40, cooldown: 0, tags: ["Special Ability", "Retributive"], variants: [
            { id: "always-ready", name: "Always Ready", summary: "Bonus action", description: "Use Reflective Stance as a bonus action but inflict a 2 turn cooldown with an increased cost.", mana: 50, stamina: 50, cooldown: 2}
          ] },
          { id: "bob-enter-reflections", name: "Enter Reflections", category: "Mirror", summary: "Use reflections as a portal.", description: "Use reflections as a portal to another reflection you can see or is within your aura. Can be used as a bonus action.", mana: 10, stamina: 10, cooldown: 0, usesPerTurn: 2, tags: ["Special Ability", "Teleport", "Illusion"], variants: [
            { id: "morph-reflections", name: "Morph Reflections", summary: "Morph the shape of Refections you can see", description: "Morph the shape of Refections you can see for an increased cost with a cooldown.", mana: 20, stamina: 20, cooldown: 1}
          ] },
          { id: "bob-self-actualisation", name: "Self Actualisation", category: "Mirror", summary: "Reduce stamina and mana costs.", description: "You have uncovered your flaws and resolved them; ALL stamina and mana costs reduced by 15. Your confidence has inspired your allies, their stamina and mana costs decrease by 5", mana: 0, stamina: 0, cooldown: 0, tags: ["Aura", "Buff", "passive"], costEffects: [
            { id: "self-actualisation-self", mana: 15, stamina: 15, target: "self" },
            { id: "self-actualisation-allies", mana: 5, stamina: 5, target: "others" }
          ] },
          { id: "bob-blood-harvest", name: "Blood Harvest", category: "Flesh", summary: "Drain dead bodies for resources.", description: "Drain the remnant life force of any bodies within your aura, replenishing health, stamina and mana. Only affects targets with blood and can't overcharge.", mana: 10, stamina: 0, cooldown: 0, tags: ["Spell", "Drain", "Buff"], resourceEffects: [
            { id: "blood-harvest-health", resource: "health", amount: "XX", target: "self" },
            { id: "blood-harvest-mana", resource: "mana", amount: "XX", target: "self" },
            { id: "blood-harvest-stamina", resource: "stamina", amount: "XX", target: "self" }
          ] },
          { id: "bob-blood-magic", name: "Blood Magic", category: "Flesh", summary: "Consume your own life force to gain mana.", description: "Consume your own life force to gain mana. You can allso expend life force to enhance rituals, including essence abilities.", mana: 0, stamina: 0, cooldown: 0, tags: ["Special Ability", "Drain", "Blood"], resourceEffects: [
            { id: "blood-magic-health", resource: "health", amount: "XX", target: "self" },
            { id: "blood-magic-mana", resource: "mana", amount: "XX", target: "self" }
          ] },
          { id: "bob-feast-of-blood", name: "Feast of Blood", category: "Flesh", summary: "Drain health and stamina from bleeding enemies.", description: "Drain health and stamina from bleeding enemies. Drains additional health and stamina. for each disease or curse on the target. \"Incantation: Your blood is not yours to keep but mine on which to feast\"", mana: 20, stamina: 0, cooldown: 5, tags: ["Spell", "Drain", "Blood"], resourceEffects: [
            { id: "feast-of-blood-health", resource: "health", amount: "XX", target: "self" },
            { id: "feast-of-blood-stamina", resource: "stamina", amount: "XX", target: "self" }
          ] },
          { id: "bob-flesh-mould", name: "Flesh Mould", category: "Flesh", summary: "You have more control over your body and can change how you look.", description: "You can change how you look at a long rest, you can also switch physical stats but you must stay humanoid.", mana: 80, stamina: 80, cooldown: 99, tags: ["Special Ability", "Shapeshift"] },
          { id: "bob-sanguine-horror", name: "John(Sanguine Horror)", category: "Flesh", summary: "A Leech swarm familiar with a bandaged human form. ", description: "A Leech swarm familiar with a bandaged human form. Bites from leeches or ranged grips from bandages inflict [Bleeding], [Leech Toxin] and [Necrotoxin]. Leech attacks aso drain HP and Stamina. \"Using\" this ability means John is subsumed within you and will heal 1 Hp per turn and 6 stamina per turn.", mana: 0, stamina: 0, cooldown: 0, tags: ["Summon", "Ritual", "Familiar"], resourceEffects: [
            { id: "sanguine-horror-health", resource: "health", amount: 1, target: "self" },
            { id: "sanguine-horror-stamina", resource: "stamina", amount: 6, target: "self" }
          ] },
          { id: "bob-mirage-step", name: "Mirage Step", category: "Doppelganger", summary: "Move instantly to a nearby location, leaving an afterimage.", description: "Move instantly to a nearby location, leaving an afterimage. Can be used twice, with one use regained every 6 turns after it is spent. When enemies attack an afterimage, they are trapped in a short lived illusion.", mana: 10, stamina: 10, cooldown: 0, charges: 2, recharge: 6, tags: ["Special Ability", "Dimension", "illusion", "movement", "Boostable"], enhancements: [
            { rechargeReduction: 1 }
          ] },
          { id: "bob-counterfeit-combatant", name: "Counterfeit Combatant", category: "Doppelganger", summary: "damage increases by 2d10s", description: "Grow to a large form(2x2) and gain temporary proficiency with armour and melee weapons. Your maximum stamina increases by 50, your damage is increased by 2d10s, your damage resistance is increased by 1D10 and gain an extra +6 to stamina recovery.", mana: 60, stamina: 0, cooldown: 3600, duration: 10, tags: ["Special Ability", "Shapeshift", "Buff", "Attribute-Increasing"], statEffects: [
            { id: "counterfeit-attack", stat: "physicalAttack", bonus: "2D10", duration: 10, target: "self" },
            { id: "counterfeit-resistance", stat: "damageResistance", bonus: "1D10", duration: 10, target: "self" },
            { id: "counterfeit-stamina", stat: "staminaRecovery", bonus: "+6", duration: 10, target: "self" } ], resourceEffects: [
            { id: "counterfeit-stamina-max", resource: "stamina", amount: 50, maximumIncrease: 50, target: "self" },
          ], enhancements: [
            { stat: "physicalAttack", bonus: "1D6" },
            { stat: "damageResistance", bonus: "1D6" },
            { stat: "staminaRecovery", bonus: "+1" },
            { resource: "stamina", maximumIncrease: 25 }
          ] },
          { id: "bob-unexpected-allies", name: "Unexpected Allies", category: "Doppelganger", summary: "Switch positions of all enemies and allies.", description: "You and your allies take an illusionary form of nearby enemies for a minute but you can all still recognise each other, everyone is randomly switch teleported. Also create illusions of your allies", mana: 60, stamina: 0, cooldown: 100, tags: ["Special Ability", "Dimension", "illusion", "Teleport"] },
          { id: "bob-echo-spirit", name: "Echo Spirit", category: "Doppelganger", summary: "An Incorporeal entity that can mimic the form of allies and enemies.", description: "An incorporeal entity that can mimic the form of allies and enemies as well as switch teleport with mimicked allies as well as mirroring ally's movements and attacks but can't inflict damage. While subsumed into the summoners aura, the summoner can manipulate it into projecting false traits, mimicking others auras or can be used to lift objects lighter than 10kg", mana: 0, stamina: 0, cooldown: 0, tags: ["Ritual", "Familiar", "passive"] },
          { id: "bob-seeing-double", name: "Seeing Double", category: "Doppelganger", summary: "Decrease perception of enemies within your aura.", description: "Decrease perception of enemies within your aura and you can see through illusions upto bronze rank.", mana: 0, stamina: 0, cooldown: 0, tags: ["Aura", "Perception", "Illusion", "passive"] }
        ],
        equipment: [
          { id: "spectres-blade", name: "Spectre's Blade", type: "weapon", summary: "A Blade that any assassin would approve of", description: "Spectre's Blade does damage equal to 0.75 of the user's magic damage. Inficts [Phantom\'s Curse] on enemies and [Ectoplasm] on user.", damageMultiplier: 0.75, attacks: [
            { id: "standard", name: "Standard Attack", stat: "magic", modifier: "+1" },
            { id: "sneak", name: "Sneak Attack", stat: "magic", modifier: "2D8" }
          ], afflictionEffects: [
            { id: "ectoplasm", afflictionId: "ectoplasm", target: "wielder", stacks: 1, duration: null } ] },
          { id: "cloak-of-the-spectre", name: "Cloak of the Spectre", summary: "A cloak blessed by the Spectre", description: "While equipped, become intangible(take 0.75 damage from physical but 1.5 from disruptive force(you must do the math yourself)), you can do sneak attacks if an ally is within one space of your target for an extra 2D8 and you may disengage/dash as a bonus action" },
          { id: "bramble-crown", name: "Bramble Crown", summary: "While equipped, afflictions can be applied to plants.", description: "While equipped, you make plants and other organic entities more vulnerable, allowing afflictions to be more easily applied, this includes afflictions that they may have an intrinsic immunity too such as [Bleeding] or curses." },
          { id: "amulet-of-elemental-protection", name: "Amulet of Elemental Protection", summary: "While equipped, protection from weather events.", description: "While equipped, you are protected from the effects of weather events such as rain, hail, and snow bouncing off an invisible shield, harsh sunlight being toned down and sandstorms blowing around you." }
        ],
        titles: [
        { id: "bob-godless-prophet", name: "Godless Prophet", description: "Your aura has been damaged by the direct, concerted focus of multiple transcendant level entities. This has increased the strength of your aura, including it's suppressive force and resistance to suppression. An echo of transcendant power if your aura is examined by a power or when projecting it" },
        { id: "bob-spirit-warrior", name: "Spirit Warrior", description: "Fighting off a concerted attack on your soul by a transcendant entity  has refined your ability to use it as a weapon. Your repressive force and resistance to suppression is increased, you can use this to resist forms of magical suppression beyond just aura suppression. After fully suppressing the aura of others, you may use your aura to attack their soul. Your unyielding nature in the face of even the greatest power can be detected if your aura is examined by a power or when projecting it." }
        ],
        inventory: [
        { id: "sin-essence", name: "Sin Essence", description: "An essence that gives an active ability and 4 inactive abilities related to transgression. Only usable if an eligible race has less than 4 essences"},
        { id: "lesser-miracle-potion", name: "Lesser Miracle Potion", description: "A potion that completely restores health, mana and stamina. Only works on iron rankers and below."},
        { id: "padded-leather-armor", name: "Padded Leather Armor", description: "A light armor that provides basic protection."},
        { id: "rain-awakening-stone", name: "Rain Awakening Stone", description: "An awakening stone that activates an inactive ability related to rain. Only usable if an eligible race has less than 20 awakened abilities."},
        { id: "ritual-magic-skill-book", name: "Ritual Magic Skill Book", description: "A book that teaches the fundementals of ritual magic. Can be used during a long rest." },
        { id: "bob-money", name: "Money", description: "500 Gold spirit coints, can eat one to temporarily increase power levels for one turn but has debilitating effects on next turn." }
        ],
        racialGifts: [
          { id: "bob-strengthened-flesh", name: "Strengthened Flesh", summary: "Increased damage resistance.", description: "Your Smoulder ancestry and flesh powers have mutated you into a combination of both; you have increased damage resistance.", stamina: 0, mana: 0, cooldown: 0, duration: 0, tags: ["Racial Gift", "Elemental", "Buff", "passive"], statEffects: [
            { id: "strengthened-flesh-resistance", stat: "damageResistance", bonus: "1D8", target: "self" }
          ] },
          { id: "bob-spellborn", name: "Spellborn", summary: "Your spells have increased effect.", description: "Your spells damage is increased by 1D8.", stamina: 0, mana: 0, cooldown: 0, duration: 0, tags: ["Racial Gift", "Buff", "passive"], statEffects: [
            { id: "spellborn-effect", stat: "magic", bonus: "1D8", target: "self" }
          ] },
          { id: "bob-earthborn", name: "Earthborn", summary: "Increased damage resistance.", description: "Increased damage resistance by 1D8.", stamina: 0, mana: 0, cooldown: 0, duration: 0, tags: ["Racial Gift", "Elemental", "Buff", "passive"], statEffects: [
            { id: "earthborn-resistance", stat: "damageResistance", bonus: "1D8", target: "self" }
          ] },
          { id: "bob-life-fire", name: "Life Fire", summary: "health and stamina recovery from heat.", description: "Increases health and stamina recovery when near heat.", stamina: 0, mana: 0, cooldown: 3, duration: 2, tags: ["Racial Gift", "Elemental", "Buff", "passive"] },
          { id: "bob-heart-of-the-earth", name: "Heart of the Earth", summary: "Increase stamina and mana recovery after meditation.", description: "Increase stamina and mana recovery by 6 for 10 turns after meditating.", stamina: 0, mana: 0, cooldown: 0, duration: 10, tags: ["Racial Gift", "Elemental", "Buff"], statEffects: [
            { id: "heart-of-the-earth-stamina", stat: "staminaRecovery", bonus: "6", duration: 10, target: "self" },
            { id: "heart-of-the-earth-mana", stat: "manaRecovery", bonus: "6", duration: 10, target: "self"}
          ] },
          { id: "bob-backup-plan", name: "The Backup Plan", summary: "Make an object explode in relation to it's size.", description: "Make an object explode in relation to it's size. Must be holdable", stamina: 0, mana: 0, cooldown: 0, duration: 0, tags: ["Racial Gift", "Elemental"] },
        ]
      },
      {
        id: "Pat", name: "Nero Everett", race: "Leonid", magicspecialty: "Improv",
        rank: "Bronze", initials: "NE", color: "#b1bdc8", avatarBg: "#283039",
        resources: { health: 76, mana: 200, stamina: 400 },
        stats: { manaRecovery: 12, staminaRecovery: 102, physicalAttack: "2D8", damageResistance: "2D8+2", magic: "2D8", magicResistance: "1D8", speed: 51, reflexes: 6 },
        tags: ["unlocked-potential"],
        essences: ["Bat", "Balance", "Cage", "Vessel"],
        abilities: [
          { id: "nero-flying-leap", name: "Flying Leap", category: "Bat", summary: "Powerful leap that can be combined with special attacks", description: "Swift and powerful leap with limited air control that can be combined with normal or special melee attacks, increasing all damage regardless of damage type by +1D8. Can be specially combined with Dive Bomb and another Special Attack for even more damage", mana: 0, stamina: 10, cooldown: 2, tags: ["Special Ability", "Combination", "Movement", "Wind", "Boostable"], enhancements: [
            { stat: "physicalAttack", bonus: "1D8" } ], statEffects: [
            { id: "flying-leap-attack", stat: "physicalAttack", bonus: "1D8", duration: 1, target: "self" } ] },
          { id: "nero-dive-bomb", name: "Dive Bomb", category: "Bat", summary: "Dive at an enemy from above to deal extra damage", description: "Accelerate down to attack from above; can be combined with normal or special melee attacks. Physical damage is increased by +1D8 and a resonating force shockwave is produced from the impact point to produce knockback but not damage. No falling damage is suffered from this ability, even if it misses. Can be specially combined with Flying Leap and another Special Attack for even more damage", mana: 0, stamina: 40, cooldown: 3, tags: ["Special Ability", "Movement", "Combination", "Boostable"], enhancements: [
            { stat: "physicalAttack", bonus: "1D8" } ], statEffects: [
            { id: "dive-bomb-attack", stat: "physicalAttack", bonus: "1D8", duration: 1, target: "self" } ] },
          { id: "nero-leech-bite", name: "Leech Bite", category: "Bat", summary: "Inflicts [Bleeding] and [Leech Toxin]", description: "Special attack that can be combined with a melee strike to inflict or refresh [Bleeding] and [Leech Toxin]. Drains 1D8 of health and stamina when refreshing the bleeding condition", mana: 10, stamina: 10, cooldown: 0, tags: ["Special Attack", "Melee", "Drain", "Wounding", "Blood"] },
          { id: "nero-sanguine-transformation", name: "Sanguine Transformation", category: "Bat", summary: "Transform your body to enhance your combat abilities.", description: "You grow a set of crimson bat wings and fangs, the wings allow you to fly, soar and glide at 1.5 times your normal movement speed and your fangs can bite people to siphon mana and stamina equal to 1D8 multiplied by 10.", mana: 18, stamina: 0, cooldown: 2, activeMode: "toggle", upkeep: { mana: 18 }, tags: ["Conjuration", "Movement", "Drain", "Active"] },
          { id: "nero-vampire-intimidation", name: "Vampire\'s Intimidation", category: "Bat", summary: "Ignore rank disparity and see miridian movements.", description: "Enemies of a higher rank recognise your strength and you can ignore rank disparity. You are also able to see blood and mana flow through the body on bronze rank or lower creatures.", mana: 0, stamina: 0, cooldown: 0, tags: ["Aura", "Perception", "Blood", "passive"] },
          { id: "nero-lifeforce-imbalance", name: "Lifeforce Imbalance", category: "Balance", summary: "Adjust your health and gain an affliction based on the change.", description: "Enter a signed health change. Losing health applies [Dark Descent] stacks equal to the percentage of your maximum health lost (rounded up); gaining health applies one [Impervious]. Use the Buffs page to track afflictions on other characters.", mana: 60, stamina: 0, cooldown: 999, tags: ["Special Ability", "Recovery", "Counter-Execute"], resourceEffects: [
            { id: "lifeforce-health-change", resource: "health", amount: "XX", target: "self" }
          ], afflictionEffects: [
            { id: "lifeforce-dark-descent", afflictionId: "dark descent", target: "self", trigger: "resourceChange", resourceEffectId: "lifeforce-health-change", condition: "decrease", stacksFromPercentageOfMax: true },
            { id: "lifeforce-impervious", afflictionId: "impervious", target: "self", trigger: "resourceChange", resourceEffectId: "lifeforce-health-change", condition: "increase", stacks: 1 }
          ] },
          { id: "nero-mana-tide", name: "Mana Tide", category: "Balance", summary: "Draw mana from the astral to replenish allies.", description: "All party members gain an accelerating mana-recovery bonus over 300 rounds, reaching +40 mana recovery per turn on round 300. While Mana Tide is active, each 10 mana an ally actually spends on abilities adds 1/6 mana recovery per turn to that ally; every 60 mana spent adds +1 recovery per turn.", mana: 60, stamina: 0, cooldown: 999, manaTide: { durationRounds: 300, maxRecovery: 40, manaPerRecovery: 60, growth: "quadratic" }, tags: ["Special Ability", "Recovery", "Counter-Execute"] },
          { id: "nero-juxtapose", name: "Juxtapose", category: "Balance", summary: "Swap the location of two entities.", description: "Swap the location of two allies and/or enemies. You must be able to see both subjects. If an ally resists or prevents it, it is negated. Enemies affected by this ability take +10% from all sources for 1 turn.", mana: 40, stamina: 0, cooldown: 10, tags: ["Special Ability", "Magic", "Teleport"] },
          { id: "nero-instant-karma", name: "Instant Karma", category: "Balance", summary: "Target takes the damage it just dealt", description: "The target suffers damage of the same amount and type. This is considered retributive damage. Reducing or negating the original damage does not reduce or negate the retributive damage. (Only affects entities with a motive spirit).", mana: 10, stamina: 0, cooldown: 0, tags: ["Spell", "Retributive", "Holy"] },
          { id: "nero-equillibrium", name: "Equilibrium", category: "Balance", summary: "Meditate to accrue instances of [Integrity] and [Resistant].", description: "Meditate to accrue 6 instances of [Integrity] and 12 instances of [Resistant] per turn up to a maximum of 20 Integrity and 40 Resistant. Beacon of Hope increases stacks to 9 and 18 gained respectively", mana: 0, stamina: 0, cooldown: 0, tags: ["Special Ability", "Buff", "Recovery"], afflictionEffects: [
            { id: "equilibrium-integrity", afflictionId: "integrity", target: "self", stacks: 9, duration: 1, maxStacksPerTurn: 9, maxTotalStacks: 20 },
            { id: "equilibrium-resistant", afflictionId: "resistant", target: "self", stacks: 18, duration: null, maxStacksPerTurn: 18, maxTotalStacks: 40 }
          ]},
          { id: "nero-power-lock", name: "Power Lock", category: "Cage", summary: "When the target uses an ability, a second one goes on cooldown.", description: "When the target uses an ability, a random other ability goes on cooldown and uses mana, as if it has been used, if the ability had no mana cost, the target suffers disruptive-force damage commensurate with the strength of the ability. If the target has no other abilities, the ability it used has doubled cooldown, or if the ability has no cooldown, it becomes unavailable for a brief period.", mana: 40, stamina: 0, cooldown: 10, tags: ["Special Ability", "Curse", "Magic"] },
          { id: "nero-verdant-cage", name: "Verdant Cage", category: "Cage", summary: "Grow vines to restrain a target.", description: "Grow vines to restrain a target. More effective in areas already containing pant life. Binding plants have damaging thorns that do 1D8 damage per turn.", mana: 0, stamina: 0, cooldown: 0, tags: ["Spell", "Conjuration", "Poison"] },
          { id: "nero-lotus-redoubt", name: "Lotus Redoubt", category: "Cage", summary: "Creates a Lotus around you and your allies to recover resources.", description: "Creates a Lotus around you and your allies, where recovery of health, mana and stamina is increased. You are unable to do anything inside of the lotus and it has a health pool of 300. Lotus\'s wear off after 3 turns", mana: 20, stamina: 0, cooldown: 99, tags: ["Spell", "Recovery", "Elemental"], afflictionEffects: [
            { id: "lotus-redoubt-recovery", afflictionId: "lotus redoubt", target: "party", stacks: 1, duration: 3, maxStacksPerTurn: 1, maxTotalStacks: 1}
          ]},
          { id: "nero-large-pockets", name: "Large Pockets", category: "Cage", summary: "You have a dimensional storage space accessible through your pockets", description: "You have a dimensional storage space accessible through your pockets. The entry can be stretched as big as you need but anything with a motive spirit cannot enter", mana: 0, stamina: 0, cooldown: 0, tags: ["Special Ability", "Dimension", "passive"] },
          { id: "nero-unlocked-potential", name: "Unlocked Potential", category: "Cage", summary: "Overcharge mana and stamina; negative resources prevent further ability use.", description: "You can push yourself further than you could before, spending mana or stamina below zero. While either resource is negative, you cannot activate any abilities until both return to zero or higher.", mana: 0, stamina: 0, cooldown: 0, tags: ["Special Ability", "passive"] },
          { id: "nero-counterfeit-combatant", name: "Counterfeit Combatant", category: "Vessel", summary: "damage increases by 2d10s", description: "Grow to a large form(2x2) and gain temporary proficiency with armour and melee weapons. Your maximum stamina increases by 50, your damage is increased by 2d10s, your damage resistance is increased by 1D10 and gain an extra +6 to stamina recovery. Beacon of Hope increases stat gain to +3D10 and +2D10, +9 and +75 to damage, damage resistance, stamina recovery and stamina respectively", mana: 60, stamina: 0, cooldown: 3600, duration: 10, tags: ["Special Ability", "Shapeshift", "Buff", "Attribute-Increasing", "Boostable"], enhancements: [
            { stat: "physicalAttack", bonus: "1D6" }, { stat: "damageResistance", bonus: "1D6" }, { stat: "staminaRecovery", bonus: "+1" }, { resource: "stamina", maximumIncrease: 25 } ], statEffects: [
            { id: "counterfeit-attack", stat: "physicalAttack", bonus: "2D10", duration: 10, target: "self" },
            { id: "counterfeit-resistance", stat: "damageResistance", bonus: "1D10", duration: 10, target: "self" },
            { id: "counterfeit-stamina", stat: "staminaRecovery", bonus: "+6", duration: 10, target: "self" } ], resourceEffects: [
            { id: "counterfeit-stamina-max", resource: "stamina", amount: 50, maximumIncrease: 50, target: "self" },
          ] },
          { id: "nero-projection", name: "Projection", category: "Vessel", summary: "Summon a small drone to project your senses into.", description: "Project your senses into a small flying drone that is normal rank and can move around. The drone cannot attack but your aura can be projected into it with little control.", mana: 10, stamina: 0, cooldown: 10, tags: ["Special Ability", "Conjuration"] },
          { id: "nero-free-runner", name: "Free Runner", category: "Vessel", summary: "Increased speed, reflexes, balance and spatial sense.", description: "Increase your speed, reflexes, balance and spatial sense.", mana: 0, stamina: 0, cooldown: 0, tags: ["Special Ability", "Movement", "passive"], enhancements: [
            { stat: "speed", bonus: 6 },
            { stat: "reflexes", bonus: 1 } ], statEffects: [
            { id: "free-runner-speed", stat: "speed", bonus: 6, target: "self" },
            { id: "free-runner-reflexes", stat: "reflexes", bonus: 1, target: "self" } ], variants: [
            { id: "free-runner-balance", name: "Wall/Water Run", description: "Low mana cost to run on walls or water. Momentum must be maintained on walls or water to prevent falling", mana: 6, stamina: 6, cooldown: 0, activeVersion: true, tags: ["Movement"] }]},
          { id: "nero-avatar-of-speed", name: "Avatar of Speed", category: "Vessel", summary: "Enhances your Movement-tagged ability effects and reduces their costs.", description: "Your Movement-tagged ability effects are enhanced, and their mana and stamina costs are reduced by 5. Select the momentum action to enter spaces moved; gain one instance of [Momentum] per 10 spaces.", mana: 0, stamina: 0, cooldown: 0, tags: ["Special Ability", "Movement", "Buff", "passive", "enhancement"], enhancement: { target: "self", targetTags: ["Movement"] }, costEffects: [
            { id: "avatar-of-speed-costs", mana: 5, stamina: 5, target: "self", abilityTags: ["Movement"] }
          ], variants: [
            { id: "avatar-speed-momentum", name: "Gain Momentum", description: "Enter the number of spaces you moved. Gain one [Momentum] for every 10 spaces.", mana: 0, stamina: 0, cooldown: 0, activeVersion: true, inputFields: [
              { id: "spacesMoved", label: "Spaces moved", min: 0 }
            ], afflictionEffects: [
              { id: "avatar-speed-momentum-stacks", afflictionId: "momentum", target: "self", stacksFromInput: { field: "spacesMoved", divisor: 10 }, duration: 1, maxStacksPerTurn: 999, maxTotalStacks: 999}
            ] }
          ] },
          { id: "nero-complete-unification", name: "Complete Unification", category: "Vessel", summary: "You are a gestalt entity and you are stronger because of it.", description: "Your body and soul are one. Your aura is greatly strengthened, and you have a greater resistance to astral forces or effects that utilise the soul-body disconnect. Your resistance to hostile dimension effects is increased and dimension effects, disruptive force damage and transcendent damage you deal is increased. Physicall reallity around you is more stable and you are able to sense nearby astral space aperatures and proto-spaces coterminous to your location. You can enter them even if they\'re closed or sealed. If you can enter the astral, you can create a small zone of physical reality around you. When suffering lethal damage, instead of dying. Your new body wil undergo a nirvanic rebirth, returning to a state of full integrity. This effect can only be triggered again after you rank up from the last time it was used.", mana: 0, stamina: 0, cooldown: 0, tags: ["Special Ability", "Dimension", "passive"] }
        ],
        equipment: [
          { id: "nero-gladiator-sword", name: "Gladiator's Sword", type: "weapon", summary: "The sword of a mighty gladiator", description: "Strikes with this weapon inflict [Gladiator's Honour] and [The Crowd Cheers] on both target and wielder. All melee attacks with this weapon deal D10 damage and attacks made double momentum stacks.", damageDieSides: 10, attacks: [
            { id: "standard", name: "Standard Attack", stat: "physicalAttack" } ], afflictionEffects: [
            { id: "gladiators-honour", afflictionId: "gladiator's honour", target: "wielder", stacks: 1, duration: null },
            { id: "crowd-cheers", afflictionId: "the crowd cheers", target: "wielder", stacks: 1, duration: null } ] },
          { id: "nero-gladiator-scabbard", name: "Gladiator's Scabbard", type: "weapon", summary: "The trusty Scabbard that keeps a mighty sword", description: "when \"Gladiator's Sword\" is sheathed inside, any instances of [Gladiator's Honour] and [The Crowd Cheers] are removed from everyone. Strike enemies with the sheathed sword to inflict [Gladiator's Mercy] and [The Crowd Boos] on the target.", damageDieSides: 10, attacks: [
            { id: "standard", name: "Sheathed Strike", stat: "physicalAttack" } ] },
          { id: "nero-frying-pan", name: "Frying Pan", type: "weapon", summary: "A improvised frying pan", description: "An improvised frying pan that has been attached to a long bendy stick... for some reason.", attacks: [
            { id: "standard", name: "Standard Attack", stat: "physicalAttack", modifier: "-1D8" } ]},
          { id: "nero-glider-suit", name: "Glider Suit", summary: "A suit that allows you to glide and soar", description: "A suit that allows you to glide and soar. It is resistant to Drag, Rain, with slight air manipulation for mobility. Flaps are stored in a small dimensional space." }
        ],
        titles: [
          { id: "nero-resolute", name: "Resolute", description: "The damage you suffered in your stand against a much more powerfu enemy has marked your soul. Your resistance to higher-ranked auras is increased, Your unfincching resolve can be detected if your aura is examined by a power or when projecting it." }
        ],
        inventory: [
          { id: "nero-mana-potion", name: "Mana Potion", description: "A potion that restores 50 mana." },
          { id: "nero-lessor-miracle-potion", name: "Lesser Miracle Potion", description: "A potion that completely restores health, mana and stamina. Only works on iron rankers and below."},
          { id: "nero-bloodroot-whetstone", name: "Bloodroot Whetstone", description: "Use this item to imbue any party member's weapon with Bloodroot Sap. Imbuements are tracked on the weapon; resolve any target effects outside the app.", weaponImbuement: { afflictionEffects: [
            { id: "bloodroot-toxin", afflictionId: "subjugating toxin", target: "selected", stacks: 1, duration: 1 }
          ] } },
          { id: "nero-snake-essence", name: "Snake Essence", description: "An essence that gives 1 active ability and 4 inactive abilities related to snakes. Only usable if an eligible race has less than 4 essences"},
          { id: "nero-duck-essence", name: "Duck Essence", description: "An essence that gives 1 active ability and 4 inactive abilities related to ducks. Only usable if an eligible race has less than 4 essences"},
          { id: "nero-blood-essence", name: "Blood Essence", description: "An essence that gives 1 active ability and 4 inactive abilities related to blood. Only usable if an eligible race has less than 4 essences"},
          { id: "nero-flesh-essence", name: "Flesh Essence", description: "An essence that gives 1 active ability and 4 inactive abilities related to flesh. Only usable if an eligible race has less than 4 essences. This one belongs to Lizzie but is on loan to Nero."},
          { id: "nero-plant-essence", name: "Plant Essence", description: "An essence that gives 1 active ability and 4 inactive abilities related to plants. Only usable if an eligible race has less than 4 essences. This one used to belong to Hamish but he's dead now so it belongs to Nero."},
          { id: "nero-adept-essence", name: "Adept Essence", description: "An essence that gives 1 active ability and 4 inactive abilities related to proficiency. Only usable if an eligible race has less than 4 essences"},
          { id: "nero-mud-awakening-stone", name: "Mud Awakening Stone", description: "An awakening stone that activates an inactive ability related to mud. Only usable if an eligible race has less than 20 awakened abilities."},
          { id: "nero-smut", name: "30 Smut Books", description: "30 Smut books including Fifty shades of grey, Heated Rivalry, Gloves Off and light's Out."},
          { id: "nero-rugs", name: "A few rugs", description: "Some rugs you stole from the builder's minions."},
          { id: "nero-dismantled-chairs-and-beds", name: "Dismantled Chairs and Beds", description: "A bunch of chairs and beds that you stole from the builder's minions and dismantled."},
          { id: "nero-money", name: "Money", description: "199 Gold spirit coints and 164 silver spirit coints, these can be eaten to temporarily increase power levels for one turn but has debilitating effects on next turn. 5 bronze spirit coints, this can increase the power level of an iron ranker or below but satiates bronze rankers magic levels. 1 Lesser spirit coin." },
          { id: "spell-lance-of-the-magister", name: "Spell Lance of the Magister", description: "The staff of an ancient sorcerer, this weapon primes enemies for a potent magical assault. Basic attack: Focused Disruptive force bolt (extra 1d8 magic) inflicts [Spell Impotence] and [Mana Siphon]. Basic attack: Disruptive force beam. Consumes 1/s mana; sustaining the beam on the target periodically inflicts [Spell Impotence] and [Mana Siphon]. Effect: Increases mana consumption when casting a spell to increase the effect. The effect is further increased if wielding both Spell Lance of the Magister and Magister's Tithe. Instances of [Spell Impotence] are inflicted at a faster rate" },
          { id: "magisters-tithe", name: "Magister's Tithe", description: "The tithe of an ancient sorcerer, used to sustain combat effectiveness. Basic attack: Disruptive force beam (extra 1D8), Inflicts [Mana Siphon] and [Spell Impotence]. Basic attack: Mana-draining beam; this effect is increased if you are wielding both Spell Lance of the Magister and Magister's Tithe."},
          { id: "kywraght-notebook", name: "Kywraght's Notebook", description: "This was all that was written in it when he died: Niell Divone, Jory Tilmin - big guy with potions, Keen, Jason, Sophie, Shade - British ghost we meet and follows us, Ahmid Ah Hebeer - wants a scythe for 1 awakening stones per person, gets hired by diamond rankers for things, Constance - Gerry Birad\'he\'s righthand woman, Reaper - great Astral being, death is being finality, guides souls into the Astral, astral beings don't have first names, Astral beings give awakening stones to people who venerate them as a gift, Cannot take it away, it is just a give, Gives us a ability based of essence but also linked to the Reaper and death, Order of Reaper is an order of assassins, who kill kings and queens, Ragged starry cloak, Nightmare hag?, Big tower that creates trials, In rainforest, Reptiles, Puma, Panther, Big snake, Big dog, Hydel horse lizard"}

        ],
        racialGifts: [
          { id: "nero-thighs-of-steel", name: "Thighs of Steel", summary: "Increased Strength, Speed and Reflexes.", description: "Increased Strength by 1D8, Speed by 6 and Reflexes by 1.", stamina: 0, mana: 0, cooldown: 0, duration: 0, tags: ["Racial Gift", "Buff", "passive"], statEffects: [
            { id: "thighs-of-steel-strength", stat: "physicalAttack", bonus: "1D8", target: "self" },
            { id: "thighs-of-steel-speed", stat: "speed", bonus: 6, target: "self" },
            { id: "thighs-of-steel-reflexes", stat: "reflexes", bonus: 1, target: "self" }
          ]},
          { id: "nero-ancestral-swiftness", name: "Ancestral Swiftness", summary: "Increased Speed and Reflexes.", description: "Increased Speed by 6 and Reflexes by 1.", stamina: 0, mana: 0, cooldown: 0, duration: 0, tags: ["Racial Gift", "Buff", "passive"], statEffects: [
            { id: "ancestral-swiftness-speed", stat: "speed", bonus: 6, target: "self" },
            { id: "ancestral-swiftness-reflexes", stat: "reflexes", bonus: 1, target: "self" }
          ] },
          { id: "nero-beacon-of-hope", name: "Beacon of Hope", summary: "Buffing abilities have increased effect.", description: "Buffing abilities have increased effect and are greatly enhanced if targeting allies", cooldown: 0, duration: 0, tags: ["Racial Gift", "Buff", "passive", "enhancement"], enhancement: { target: "self", targetTags: ["Buff"] } },
          { id: "nero-Tireless", name: "Tireless", summary: "less stamina usage", description: "Resistant to stamina drain, Essence abilities consume less stamina to use", stamina: 0, mana: 0, cooldown: 0, duration: 0, tags: ["Racial Gift", "Buff", "passive"], costEffects: [
            { id: "nero-tireless-self", stamina: 10, target: "self" } ] },
          { id: "nero-sprint", name: "Sprint", summary: "You can dash", description: "Do your movement speed again for 135 stamina(this does not cost an action)", stamina: 135, mana: 0, cooldown: 0, duration: 0, usesPerTurn: 99, tags: ["Racial Gift", "Movement"] },
          { id: "nero-echolocation", name: "Echolocation", summary: "You can pulse your aura to sense the area around you", description: "You can pulse your aura to sense the area around you and feel physical objects. Your aura is also stronger", stamina: 0, mana: 0, cooldown: 0, duration: 0, tags: ["Racial Gift", "Perception", "passive"], variants: [
            { id: "nero-echo-roar", name: "Echo Roar", summary: "Roar to increase stats of allies", description: "Roar to increase Allies' Power, Speed and Spirit attributes for 3 turns", stamina: 0, mana: 0, cooldown: 10, duration: 0, activeVersion: true, tags: ["Racial Gift", "Buff"], afflictionEffects: [
              { id: "nero-echo-roar-buff", afflictionId: "echo-roar", target: "others", stacks: 1, duration: 3, maxStacksPerTurn: 1, maxTotalStacks: 1 }
            ] } ] }

        ]
      },
      {
        id: "Sam", name: "Giorn the Bald Pigeon ™ the Third ™ ™ .™", race: "Draconian", magicspecialty: "Artificing and Ritual",
        rank: "Bronze", initials: "GBP", color: "#ffffff", avatarBg: "#9c2fbb",
        resources: { health: 53, mana: 340, stamina: 340 },
        stats: { manaRecovery: 12, staminaRecovery: 32, physicalAttack: "2D8", damageResistance: "2D8", magic: "3D8+1", magicResistance: "2D8+1", speed: 16, reflexes: 3 },
        essences: ["Magic", "Dimension", "Wing", "Dragon"],
        abilities: [
          { id: "giorn-mirror-magic", name: "Mirror Magic", category: "Magic", summary: "Copy an ability an ally has used within the last turn", description: "Copy an ability an ally has used within the last turn. This ability has the same cost and cooldown as the original spell. Using this spell can increase or decrease the rank of the original spell to the rank of this spell, including gaining or losing effects. This also has a reduced cooldown and cost if the rank has been increased.", mana: "XX", stamina: "XX", cooldown: "XX", tags: ["Special Ability", "Magic", "Copy"] },
          { id: "giorn-crystalize-mana", name: "Crystalize Mana", category: "Magic", summary: "Create up to three crystals that accelerate mana recovery.", description: "Create a crystal that floats around you, accelerating your mana recovery. The crystal is impervious to damage, but vulnerable to dispel effects and can intercept projectiles, negating the effect then it becomes inactive for 3 turns. If dispelled, crystals grant an immediate burst of 50 mana. You can have up to three mana crystals at a time.", mana: 10, stamina: 0, cooldown: 0, charges: 3, recharge: 3, crystalSummon: { max: 3, disableTurns: 3 }, tags: ["Conjuration", "Restoration", "Buff"] },
          { id: "giorn-astral-lantern", name: "Astral Lantern", category: "Magic", summary: "Familiar that resembles a small floating lantern.", description: "Reveals nearby, hidden enemies. Makes ranged attacks with bolts of disruptive force. Can intercept and negate magical projectiles. Negating powerful projectiles means the Astral lantern needs to recharge. The summoner can use mana to help Astral lantern recharge faster. Familiar can be subsumed into the caster's eyes. When it has done so, the summoner can see hidden enemies and consume mana to make disruptive-force beam attacks from their eyes. Enemies revealed by the Astral lantern take 6 transcendent damage per turn.", mana: 0, stamina: 0, cooldown: 2, tags: ["Familiar", "Summon", "Transcendent"] },
          { id: "giorn-teleport", name: "Teleport", category: "Magic", summary: "Teleport to a point within sight.", description: "Teleports the user to a point within sight, with a maximum limit of 100 km, and You can also teleport essence users of Bronze rank and below with you for a cost of +5 per person; Iron rankers and below don\'t have a mana cost to teleport", mana: 40, stamina: 0, cooldown: 10, tags: ["Special Ability", "Magic", "Teleport"] },
          { id: "giorn-magically-refined", name: "Magically Refined", category: "Magic", summary: "Magic around you is refined and stabilised.", description: "The ambient magic around you is stablised and you are able to perform rituals up to one rank higher than your own without changing the environment. The side effects of consuming spirit coins higher then your own rank are also reduced", mana: 0, stamina: 0, cooldown: 0, tags: ["Aura", "Magic", "passive"] },
          { id: "giorn-god-striking-fist", name: "God Striking Fist", category: "Dimension", summary: "Make a hard fast punch extremely powerful punch.", description: "Make a hard, fast punch. Time and space manipulation will not function in the vicinity while the punch is being swung. Damage for this ability is double your attack and magic attack combined. Cooldown is reduced based on the condition of the enemy after the attack. More resilient enemies result in a shorter cooldown time. An amount of stamina and mana is refunded based on the condition of the enemy. A sufficiently resilient enemy may trigger a refund of stamina and mana greater than the initial cost.", mana: "XX", stamina: "XX", cooldown: 6666, tags: ["Dimension", "Special Attack", "attack"],
            attacks: [{ id: "god-striking-fist-punch", name: "Punch", stats: ["physicalAttack", "magic"] }]
          },
          { id: "giorn-dimensional-blade", name: "Dimensional Blade", category: "Dimension", summary: "Summon a dimensional sword that adds 2D8 to your higher attack stat.", description: "Summon a sword made of black lightning lined in silver; it can cut through almost anything. Its slash uses whichever is higher, Physical Attack or Magic, and adds 2D8.", mana: 20, stamina: 0, cooldown: 0, tags: ["Dimension", "conjuration", "attack"],
          attacks: [{ id: "dimensional-blade-slash", name: "Dimensional Slash", stats: ["physicalAttack", "magic"], statMode: "highest", modifier: "2D8" }]
          },
          { id: "giorn-dimensional-transfiguration", name: "Dimensional Transfiguration ", category: "Dimension", summary: "You may switch your physical and magical attributes during a long rest.", description: "You may switch your physical and magical attributes during a long rest and get a temporary 1 hour 1D8 buff to both stats which can be extended by 30mins during a short rest.", mana: 0, stamina: 0, cooldown: 0, tags: ["Dimension", "Special Ability", "Buff"], statEffects: [
            { id: "dimensional-transfiguration-physical", stat: "physicalAttack", bonus: "1D8", duration: 1, target: "self" },
            { id: "dimensional-transfiguration-magic", stat: "magic", bonus: "1D8", duration: 1, target: "self" },
            { id: "dimensional-transfiguration-physical-resistance", stat: "damageResistance", bonus: "1D8", duration: 1, target: "self" },
            { id: "dimensional-transfiguration-magic-resistance", stat: "magicResistance", bonus: "1D8", duration: 1, target: "self" }
          ] },
          { id: "giorn-reaper-hand", name: "Hand of the Reaper", category: "Dimension", summary: "expand your reach to 2 spaces through a semi-substantial arm.", description: "Conjure up to 2 highly flexible semi-substantial shadow-arms that can extend or shrink up to 2 spaces. Conjured items can be conjured into the shadow hand. Can be used to make melee special attacks. Special attacks made using the arm inflict [Creeping Death] and [Rigor Mortis].", mana: 6, stamina: 0, cooldown: 0, activeMode: "toggle", upkeep: { mana: 6 }, tags: ["Conjuration", "Disease", "Magic", "Holy"] },
          { id: "giorn-dimensional-anomaly", name: "Dimensional Anomaly", category: "Dimension", summary: "Allies dimensional and attribute increasing abilities are enhanced.", description: "Allies within your aura gain a bonus to their dimensional and attribute increasing abilities and the physical reality around you is more stable.", mana: 0, stamina: 0, cooldown: 0, tags: ["aura", "Dimension", "buff", "passive", "enhancement"], enhancement: { target: "others", targetTags: ["Attribute-Increasing", "Dimension"] } },
          { id: "giorn-dive-bomb", name: "Dive Bomb", category: "Wing", summary: "Dive at an enemy from above to deal extra damage", description: "Accelerate down to attack from above; can be combined with normal or special melee attacks. Physical damage is increased by +1D8 and a resonating force shockwave is produced from the impact point to produce knockback but not damage. No falling damage is suffered from this ability, even if it misses. Can be specially combined with Flying Leap and another Special Attack for even more damage", mana: 0, stamina: 40, cooldown: 3, tags: ["Special Ability", "Movement", "Combination", "Boostable"], enhancements: [
            { stat: "physicalAttack", bonus: "1D8" } ], statEffects: [
            { id: "dive-bomb-attack", stat: "physicalAttack", bonus: "1D8", duration: 1, target: "self" } ] },
          { id: "giorn-flying-leap", name: "Flying Leap", category: "Wing", summary: "Powerful leap that can be combined with special attacks", description: "Swift and powerful leap with limited air control that can be combined with normal or special melee attacks, increasing all damage regardless of damage type by +1D8. Can be specially combined with Dive Bomb and another Special Attack for even more damage", mana: 0, stamina: 10, cooldown: 2, tags: ["Special Ability", "Combination", "Movement", "Wind", "Boostable"], enhancements: [
            { stat: "physicalAttack", bonus: "1D8" } ], statEffects: [
            { id: "flying-leap-attack", stat: "physicalAttack", bonus: "1D8", duration: 1, target: "self" } ] },
          { id: "giorn-gust", name: "Gust", category: "Wing", summary: "Flap your wings to create a gust of wind.", description: "flap your wings to create a gust of wind, this will create difficult terrain for 1 turn, ground anyone who is flying and give everyone disadvantage on attack checks unless they have wind resistance.", mana: 0, stamina: 20, cooldown: 1, tags: ["Special Ability", "Wind"] },
          { id: "giorn-dragon-wings", name: "Dragon Wings", category: "Wing", summary: "Manifest powerful dragon wings that lack agility", description: "Manifest powerful dragon wings that lack agility, they allow you to fly or make crude attacks to the sides and rear using half your physical attack, enhancement reduces cost from 18 to 12.", mana: 12, stamina: 0, cooldown: 0, activeMode: "toggle", upkeep: { mana: 12 }, tags: ["Conjuration", "Movement", "Dragon", "attack"],
          attacks: [{ id: "dragon-wings-attack", name: "Wing Attack", stats: ["physicalAttack"], damageMultiplier: 0.5 } ] },
          { id: "giorn-spiritual-wings", name: "Spiritual Wings", category: "Wing", summary: "Allies within the aura have feather falling", description: "Allies within your aura take reduced fall damage and have increased mobility in the air.", mana: 0, stamina: 0, cooldown: 0, tags: ["Aura", "passive"] },
          { id: "giorn-spartoi", name: "Spartoi", category: "Dragon", summary: "summon 7 dragon tooth warriors", description: "Summon 7 dragon tooth warriors, +1 extra because of draconic ancestry. This takes your action this turn and the next turn but they summon next turn and can move but not attack. Costs 1 bronze spirit coin ontop of the mana cost", mana: 80, stamina: 0, cooldown: 3600, duration: 1, summonCount: 8, tags: ["Ritual", "Summon", "Dragon"], summonStats: {
            physicalAttack: "1D8",
            damageResistance: "1D8",
            magic: 0,
            magicResistance: "1D8",
            speed: 12,
            reflexes: 2
          } },
          { id: "giorn-mirage-dragon", name: "Mirage Dragon", category: "Dragon", summary: "You have bonded with a mirage dragon familiar", description: "you have bonded with a mirage dragon familiar, it can transform into any creature it has seen of bronze rank or lower but it only gains the magical abilities of creatures of bronze rank or lower. In it's dragon form, it's about the size of a golden retriever.", mana: 0, stamina: 0, cooldown: 0, tags: ["Familiar", "Bond", "passive"] },
          { id: "giorn-fire-breath", name: "Fire Breath", category: "Dragon", summary: "breathe a 3 space long line of fire", description: "breathe a 3 space long line of fire, dealing magic damage +1D8(2D8s because of Dragon's Might) that inflicts [Burning]", mana: 80, stamina: 0, cooldown: 9, tags: ["Dragon", "Magic", "attack", "Fire", "Boostable"], attacks: [
            { id: "fire-breath-attack", name: "Fire Breath", stats: ["magic"], modifier: "2D8" } ], enhancements: [
            { stat: "magic", bonus: "+1" } ] },
          { id: "giorn-dragon-sight", name: "Dragon Sight", category: "Dragon", summary: "You can see magic and auras", description: "You can see magic and auras of creatures at bronze rank or lower.", mana: 0, stamina: 0, cooldown: 0, tags: ["Dragon", "Perception", "passive"] },
          { id: "giorn-dragon-might", name: "Dragon's Might", category: "Dragon", summary: "Allies have significantly increased power and spirit attributes", description: "Allies within your aura have significantly increased power and spirit attributes and fire created by your essence abilities become dragon fire(+1D8)", mana: 0, stamina: 0, cooldown: 0, tags: ["Aura", "Buff", "passive", "Attribute Increasing", "enhancement"], enhancement: { target: "self", targetTags: ["Fire"] }, statEffects: [
            { id: "dragon-might-power", stat: "physicalAttack", bonus: "1D12", target: "others" },
            { id: "dragon-might-spirit", stat: "magic", bonus: "1D12", target: "others" },
            { id: "dragon-might-magic-resistance", stat: "magicResistance", bonus: "1D12", target: "others" },
            { id: "dragon-might-damage-resistance", stat: "damageResistance", bonus: "1D12", target: "others" }
          ] }
        ],
        equipment: [
          { id: "giorn-champion-sabre", name: "Champion Sabre", type: "weapon", summary: "A sabre that a fabled champion once used.", description: "Can channel conjured weapons to gain their effects, reflexes increased by +2. Hit \“Champion\'s Sabre\” against \“Champion\'s Aspis\” to lure the enemy towards you(2D8 modifier in the attack equation is from dimensional blade channeling)", statEffects: 
          [{ id: "champion-sabre", stat: "reflexes", bonus: "+2", target: "self" }], attacks: [
            { id: "standard", name: "Standard Attack", stats: ["physicalAttack", "magic"], statMode: "highest", modifier: "2D8" } ] },
          { id: "giorn-champion-aspis", name: "Champion Aspis", summary: "The shield that protected the champion from harm.", description: "Transfer an amount of targetable damage to a willing ally within 1 space, Damage Resistance is increased by 1D8 and you gain instances of [Resistant] over time", statEffects: 
          [{ id: "champion-aspis", stat: "damageResistance", bonus: "+1D8", target: "self" }] }
        ],
        inventory: [
          { id: "giorn-lessor-miracle-potion", name: "Lesser Miracle Potion", description: "A potion that completely restores health, mana and stamina. Only works on iron rankers and below."},
          { id: "giorn-plant-essence", name: "Plant Essence", description: "An essence that gives 1 active ability and 4 inactive abilities related to plants. Only usable if an eligible race has less than 4 essences. This one used to belong to Hamish but he's dead now so it belongs to Nero."},
          { id: "giorn-scroll-of-the-reaper", name: "Scroll of the Reaper", description: "increases physical attack by 2 but reduces magical attack by 2(trainable)." },
          { id: "giorn-money", name: "Money", description: "100 Gold spirit coints, can eat one to temporarily increase power levels for one turn but has debilitating effects on next turn." }
        ],
        racialGifts: [
          { id: "giorn-draconic-might", name: "Draconic Might", summary: "Increased power.", description: "Increases your power attribute by 1D8.", cooldown: 0, duration: 0, tags: ["Attribute Increasing", "Racial Gift", "passive"], statEffects: [
            { id: "draconic-might-power", stat: "physicalAttack", bonus: "1D8", target: "self" },
            { id: "draconic-might-damage-resistance", stat: "damageResistance", bonus: "1D8", target: "self" }
        ]},
      { id: "giorn-draconic-power", name: "Draconic Power", summary: "Increased spirit.", description: "Increases your spirit attribute by 1D8.", cooldown: 0, duration: 0, tags: ["Attribute Increasing", "Racial Gift", "passive"], statEffects: [
        { id: "draconic-spirit-spirit", stat: "magic", bonus: "1D8", target: "self" },
        { id: "draconic-spirit-magic-resistance", stat: "magicResistance", bonus: "1D8", target: "self" }
      ] },
      { id: "giorn-ancestry-blessing", name: "Ancestry's Blessing", summary: "Your dragon abilities are enhanced.", description: "Your dragon tagged abilities are enhanced", cooldown: 0, duration: 0, tags: ["Racial Gift", "Buff", "passive"], enhancement: { target: "self", targetTags: ["Dragon"] } },
      { id: "giorn-magic-affinity", name: "Magic Affinity", summary: "Enhanced magical abilities.", description: "Increases magic damage by 1D8", cooldown: 0, duration: 0, tags: ["Racial Gift", "Buff", "passive"], statEffects: [
        { id: "magic-affinity-magic", stat: "magic", bonus: "1D8", target: "self" } ] },
      { id: "giorn-reinforced-dragonhide", name: "Reinforced Dragonhide", summary: "Increased damage and magic resistance.", description: "Increases damage and magic resistance by 1D8.", cooldown: 0, duration: 0, tags: ["Racial Gift", "Buff", "passive"], statEffects: [
        { id: "reinforced-dragonhide-damage", stat: "damageResistance", bonus: "1D8", target: "self" },
        { id: "reinforced-dragonhide-magic-resistance", stat: "magicResistance", bonus: "1D8", target: "self" }
      ] },
      {id: "giorn-prismatic-heritage", name: "Prismatic Heritage", summary: "Strong breath weapon with a mixture of elements", description: "You can open your mouth to emit a mixture of purple lightning and green acid in a 3-space cone. This does 2d10(4d10 when combined with Fire Breath, actually use fire breath if you do this) damage and can only be done once per long rest.", mana: 0, stamina: 0, cooldown: 3600, duration: 0, tags: ["Racial Gift", "Fire", "attack"] } ] },
      {
        id: "Lizzie", name: "Amarynth Bellwether", race: "Celelstine", magicspecialty: "Array",
        rank: "Bronze", initials: "AB", color: "#c5a6d8", avatarBg: "#30273a",
        resources: { health: 68, mana: 440, stamina: 440 },
        stats: { manaRecovery: 12, staminaRecovery: 64, physicalAttack: "2D8+1", damageResistance: "2D8+1", magic: "2D8", magicResistance: "2D8", speed: 32, reflexes: 4 },
        essences: ["Moon", "Star", "Sun", "Sky"],
        abilities: [
          { id: "amarynth-fountain", name: "Fountain of Life", category: "Moon", summary: "summons a healing fountain", description: "Creates an ornate fountain that appears in the air, spraying water over people to heal their wounds over time and slowly regenerate mana.", mana: 80, stamina: 0, cooldown: 9999, tags: ["Special Ability", "Healing", "Conjuration", "Boostable"], afflictionEffects: [
            { id: "fountain-of-life-healing", afflictionId: "fountain of life", target: "party", stacks: 1, duration: 10}
          ], enhancements: [
            {effect: "afflictionStacks", bonus: 1 }
          ] },
          { id: "amarynth-path-of-shadows", name: "Path of Shadows", category: "Moon", summary: "Teleport using shadows as a portal", description: "You can sense nearby shadows within your aura and teleport to them using another shadow. Increase the cost to moderate to be able to expand shadows at both the ingress and egress points", mana: 10, stamina: 0, cooldown: 0, tags: ["Special Ability", "Conjuration", "Dimension", "Teleport", "light"], variants: [
            { id: "amarynth-path-of-shadows-expand", name: "Path of Shadows (Expanded)", description: "Expand shadows at both the ingress and egress points so you can teleport between them", mana: 20, stamina: 0, cooldown: 0, usesPerTurn: 2 },
            { id: "amarynth-shadow-portal", name: "Shadow Portal", description: "Conjure a shadow gate between two locations up to 10km apart. The distant location must be a location you've previously visited.", mana: 20, stamina: 0, cooldown: 0, usesPerTurn: 1 }
          ], enhancements: [
            { costReduction: { mana: 5 } }
          ] },
          { id: "amarynth-reaper-shadow", name: "Shadow of the Reaper", category: "Moon", summary: "Summons a Shadow of the Reaper to serve as your familiar", description: "An incorporeal shadow entity with 7 bodies, highly visible in well lit areas but has high mobility, shadow bodies can hide in other peoples shadows as well as your own. When there is no body attached to the summoner, they won't have a shadow and when there is atleast one inside the summoners shadow: they can see and hear through other shadow bodies and hide traces of the summoners presense such as heat, scent, sound, etc. The summoner can also shadow teleport between shade bodies with the teleport range limited to one rank below the current abilities rank.", mana: 0, stamina: 0, cooldown: 0, summonCount: 7, tags: ["Familiar", "Summon", "light", "Teleport", "passive"] },
          { id: "amarynth-moon-mans-blessing", name: "Moon Man's Blessing", category: "Moon", summary: "The Man on the Moon has blessed you and your abilities are stronger", description: "Your astral affinity has increased, strengthening your astral attacks and resistances. Your spirit attribute is greatly enhanced", mana: 0, stamina: 0, cooldown: 0, tags: ["Aura", "Attribute-Increasing", "passive"], statEffects: [
            { id: "moon-mans-blessing-spirit", stat: "magic", bonus: "1D12", target: "self" },
            { id: "moon-mans-blessing-magic-resistance", stat: "magicResistance", bonus: "1D12", target: "self" }
          ], enhancements: [
            {stat: "magic", bonus: "+1"},
            {stat: "magicResistance", bonus: "+1"}
          ] },
          { id: "amarynth-midnight-eyes", name: "Midnight Eyes", category: "Moon", summary: "Perception ability that allows you to see in the dark", description: "You can see in the dark, but only in monochrome colours and you can sense magic.", mana: 0, stamina: 0, cooldown: 0, tags: ["Perception", "Light", "passive"] },
          { id: "amarynth-retribution-mantle", name: "Mantle of Retribution", category: "Star", summary: "inflicts retributive impact on anyone who attacks the target", description: "Inflicts retributive impact damage on anyone who attacks the target ally equal to the damage dealt; lasts for 1 turn.", mana: 10, stamina: 0, cooldown: 2, tags: ["Spell", "Buff", "Retributive", "Boostable"], afflictionEffects: [
            { id: "mantle-of-retribution", afflictionId: "retributive", target: "self", stacks: 1, duration: 1 }
          ], variants: [ {id: "retribution-team", name: "Team Mantle of Retribution", description: "Moderate mana cost but the mantle of retribution can be bestowed on allies and it lasts for 2 turns", mana: 20, stamina: 0, cooldown: 2, afflictionEffects: [{ id: "team-mantle", afflictionId: "retributive", target: "selected", selectPlayers: true, stacks: 1, duration: 2 }] }]},
          { id: "amarynth-eye-of-karma", name: "Eye of Karma", category: "Star", summary: "Creates a zone of retributive damage", description: "Creates a wide zone, within the zone, any enemies that attack allies take 1D6 of retributive damage and gain an instance of [Bad Karma] while the attacked ally gains an instance of [Good Karma].", mana: 90, stamina: 0, cooldown: 9999, tags: ["Zone", "Retributive", "Spell"] },
          { id: "amarynth-astral-lantern", name: "Astral Lantern", category: "Star", summary: "Familiar that resembles a small floating lantern.", description: "Reveals nearby, hidden enemies. Makes ranged attacks with bolts of disruptive force. Can intercept and negate magical projectiles. Negating powerful projectiles means the Astral lantern needs to recharge. The summoner can use mana to help Astral lantern recharge faster. Familiar can be subsumed into the caster's eyes. When it has done so, the summoner can see hidden enemies and consume mana to make disruptive-force beam attacks from their eyes. Enemies revealed by the Astral lantern take 6 transcendent damage per turn.", mana: 0, stamina: 0, cooldown: 2, tags: ["Familiar", "Summon", "Transcendent"] },
          { id: "amarynth-limit-breaker", name: "Limit Breaker", category: "Star", summary: "Ignore rank disparity upto silver rank", description: "Ignore rank disparity up to silver rank and you can increase the cost of abilities by 10 mana to increase the effect.", mana: 0, stamina: 0, cooldown: 0, tags: ["Special Ability", "passive"] },
          { id: "amarynth-alacrity-reward", name: "Alacrity's Reward", category: "Star", summary: "Accumulate afflictions over time", description: "At the end of each of your turns, gain 6 instances of [Blessing of Anticipation], up to 20. Each instance absorbs 1 point of damage when your health would be reduced. When hit, gain [Integrity] stacks equal to the number of [Blessing of Anticipation] stacks consumed.", mana: 0, stamina: 0, cooldown: 0, tags: ["Buff", "Special Ability", "Holy", "passive"], afflictionEffects: [ {id: "blessing-of-anticipation", afflictionId: "Blessing of Anticipation", target: "self", stacks: 6, maxTotalStacks: 20, duration: null } ] },
          { id: "amarynth-burning-orbs", name: "Burning Orbs", category: "Sun", summary: "3 flaming orbs float around you and attack", description: "3 floating orbs float around you, attacking as a free action for 2D10 + your magic damage dice amount(eg. 2D8+1D10+1D6= +4 per orb).", mana: 20, stamina: 0, cooldown: 600, orbSummon: { max: 3 }, tags: ["Elemental", "Spell", "Conjuration", "Boostable"], enhancements: [
            { effect: "orbCount", bonus: 1 }
          ] },
          { id: "amarynth-boost", name: "Boost", category: "Sun", summary: "Enhances the next two Boostable abilities", description: "The next two abilities tagged Boostable receive the enhancements configured on those abilities.", mana: 10, stamina: 0, cooldown: 600, boostEnhancement: true, enhancement: { target: "self", targetTags: ["Boostable"] }, tags: ["Special Ability", "enhancement"] },
          { id: "amarynth-infinite-eclipse", name: "Realm of the Infinite Eclipse", category: "Sun", summary: "Creates a zone of darkness that suppresses light", description: "Create a zone of darkness that suppresses light sources other than those that come from the user's essence abilities. Enemies are limned in moonlight that increases damage suffered from all sources, which is a curse effect. Allies are limned in sunlight that adds heat damage to all their physical and projectile attacks, which is a magic and fire boon effect. Attacks made by allies bestow [Burning Eye of the Sun] of them and [Pale Eye of the Moon] on enemies. On the 5th turn of this effect, all instances of [Burning Eye of the Sun] and [Pale Eye of the Moon] are consumed to create a powerful beam attack from the eclipse in the sky. Inflicting 1D10 transcendant damage for each affliction consumed. Already enhanced by racial gift but when enhanced again, increase dice by 1 stage: 1D10, 1D12, 2D6 etc", mana: 80, stamina: 0, cooldown: 7200, tags: ["Spell", "Curse", "Buff", "Magic", "Elemental", "Dimension", "Light", "Boostable"] },
          { id: "amarynth-magma-golem", name: "Magma Golem", category: "Sun", summary: "Summons a magma golem to fight for you", description: "Summons a magma golem that can fight for you and make ranged attacks that deal 1D8 damage. Takes this turn to summon but you are unable to use your next turn, magma golem can move next turn. Costs 1 bronze spirit coin ontop of the mana cost, Health is 4D12 but increased by 1D12 when enhanced", mana: 40, stamina: 0, cooldown: 3600, summonCount: 1, tags: ["Summon", "Ritual", "Elemental", "Boostable"], summonStats: {
            physicalAttack: "1D8",
            damageResistance: "3D8",
            magic: 0,
            magicResistance: "2D8",
            speed: 6,
            reflexes: 1
          } },
          { id: "amarynth-radiant-fist", name: "Radiant Fist", category: "Sun", summary: "Unarmed attacks deal additional damage to magical defences and intangible/incorporeal entities", description: "Unarmed attacks deal additional disruptive-force damage, which is highly effective against magical defences and intangible or incorporeal enemies. Unarmed attacks do not trigger retaliation effects. Negate any non-damage effects from actively intercepted attacks(This uses your reaction). Gain an instance of [Impervious] when intercepting non-physical attacks. Gain mana when intercepting magical projectiles.", mana: 0, stamina: 0, cooldown: 0, tags: ["Special Ability", "passive", "Boostable"] },
          { id: "amarynth-life-bolt", name: "Life Bolt", category: "Sky", summary: "Fire a life-energy projectile to heal one chosen party member.", description: "Delivers life energy through a projectile, healing one chosen party member (including yourself) for an amount based on your Magic stat. Enhancing Life Bolt adds 1D8 to its healing roll. It also harms targets inimical to life force, such as most forms of undead. Incantation: \"Imbue with life\"", mana: 10, stamina: 0, cooldown: 0, tags: ["Spell", "Healing", "Boostable"], healingEffect: { stat: "magic", selectTarget: true }, enhancements: [{ stat: "healing", bonus: "1D8" }] },
          { id: "amarynth-lightning-tether", name: "Lightning Tether", category: "Sky", summary: "Conjure an iron rod that tethers to a nearby enemy", description: "Conjures an iron rod, from which a tether connects to the nearest enemy within a short range and then chain between any other enemies with 3 spaces. If no enemy is in range, it will attach to the first enemy that enters range. The tether deals 1 damage per space away from the rod/previous connectee per turn. If the rod is destroyed or removed from its location, then lightning strikes the nearest enemy before chaining from one enemy to the next until all enemies in the vicinity have been struck that does damage equal to double your magic damage +1D8. The lightning triggered by the destruction of the rod deals heavy electrical damage and inflicts the [Stunned] condition. Dimensional displacement severs the tether. Only one tether may exist at a time. Increase explosion damage by 1D8 when enhanced", mana: 6, stamina: 0, cooldown: 0, activeMode: "toggle", upkeep: { mana: 0 }, tags: ["Special Ability", "Conjuration", "Elemental", "Lightning"] },
          { id: "amarynth-flying-leap", name: "Flying Leap", category: "Sky", summary: "Powerful leap that can be combined with special attacks", description: "Swift and powerful leap with limited air control that can be combined with normal or special melee attacks, increasing all damage regardless of damage type by +1D8. Can be specially combined with Dive Bomb and another Special Attack for even more damage", mana: 0, stamina: 10, cooldown: 2, tags: ["Special Ability", "Combination", "Movement", "Wind", "Boostable"], enhancements: [
            { stat: "physicalAttack", bonus: "1D8" } ], statEffects: [
            { id: "flying-leap-attack", stat: "physicalAttack", bonus: "1D8", duration: 1, target: "self" } ] },
          { id: "amarynth-free-runner", name: "Free Runner", category: "Sky", summary: "Increased speed, reflexes, balance and spatial sense.", description: "Increase your speed, reflexes, balance and spatial sense.", mana: 0, stamina: 0, cooldown: 0, tags: ["Special Ability", "Movement", "passive"], enhancements: [
          { stat: "speed", bonus: 6 }, { stat: "reflexes", bonus: 1 } ], statEffects: [
            { id: "free-runner-speed", stat: "speed", bonus: 6, target: "self" },
            { id: "free-runner-reflexes", stat: "reflexes", bonus: 1, target: "self" } ], variants: [
            { id: "free-runner-balance", name: "Wall/Water Run", description: "Low mana cost to run on walls or water. Momentum must be maintained on walls or water to prevent falling", mana: 6, stamina: 6, cooldown: 0, activeVersion: true, tags: ["Movement"] }]},
          { id: "amarynth-celestial-wind", name: "Child of the Celestial Wind", category: "Sky", summary: "Your powers have increased effect", description: "Your celestine racial powers, dimension and wind-related abilities have increased effect. You gain damage reduction to disruptive-force damage and increased resistance to dimension and wind-based effects, and enemies subjected to your wind-related abilities suffer disruptive-force damage.", mana: 0, stamina: 0, cooldown: 0, tags: ["Special Ability", "Dimension", "Holy", "passive", "enhancement"], enhancement: [
            { target: "self", targetTags: ["Racial Gift"] }
          ] }
        ],
        equipment: [
          { id: "amarynth-enchantress-gauntlet", name: "Enchantress' Gauntlet", summary: "The glove of a mighty magic user.", description: "Elemental and Astral Abilities have an increased effect, all mana costs are decreased and all resistances are increased by 1D8", costEffects: [{ id: "enchantress-gauntlet", mana: 5, target: "self" }], statEffects: [
            { id: "enchantress-gauntlet", stat: "damageResistance", bonus: "+1D8", target: "self" },
            { id: "enchantress-gauntlet", stat: "magicResistance", bonus: "+1D8", target: "self" }
          ] },
          { id: "amarynth-enchantress-amulet", name: "Enchantress' Amulet", summary: "The queen of the succubus' amulet.", description: "Healing spells have increased effect. Once-off healing also bestows +1 HP per turn for 6 turns; multiple healing effects stack with separate timers. While equipped, use the weapon imbuement control to imbue up to 5 party weapons with [Succubus Blessing].", healingOverTime: { amountPerTurn: 1, duration: 6, abilityTags: ["Healing"] }, weaponImbuement: { maxWeapons: 5, requiresEquipped: true, afflictionEffects: [
            { id: "succubus-blessing", afflictionId: "succubus blessing", target: "selected", stacks: 1, duration: null }
          ] }, enhancement: [
            { target: "self", targetTags: ["healing"] }
          ] },
          { id: "amarynth-bramble-glove", name: "Glove of Brambles", summary: "Increases elemental abilities effects", description: "Increases the effects of Elemental abilities and significantly increases the effect of nature abilities", enhancement: [
            { target: "self", targetTags: ["Elemental"] },
            { target: "self", targetTags: ["Nature"] },
            { target: "self", targetTags: ["Nature"] }
          ] },
          { id: "amarynth-kusarigama", name: "Kusarigama", type: "weapon", summary: "A weapon used by a great ninja.", description: "A bronze rank weapon that uses physical attack with 2 spaces of reach.", attacks: [
            { id: "standard", name: "Standard Attack", stats: ["physicalAttack"]}
          ]},
        ],
        inventory: [
          { id: "amarynth-lessor-miracle-potion", name: "Lesser Miracle Potion", description: "A potion that completely restores health, mana and stamina. Only works on iron rankers and below."},
          { id: "amarynth-scroll-of-the-reaper", name: "Scroll of the Reaper", description: "increases magic by 2 but reduces physical attack by 2(trainable)." },
          { id: "amarynth-money", name: "Money", description: "70 Gold spirit coints, can eat one to temporarily increase power levels for one turn but has debilitating effects on next turn." }
        ],
        racialGifts: [
          { id: "amarynth-twilight-avatar", name: "Avatar of Twilight", summary: "Your light abilities have decreased mana and stamina costs", description: "Your light tagged abilities have decreased mana and stamina costs.", cooldown: 0, duration: 0, tags: ["Buff", "Racial Gift", "passive", "enhancement"], costEffects: [
            { id: "Twilight-Avatar", mana: 5, stamina: 5, target: "self", abilityTags: ["Light"] } ] },
          { id: "amarynth-elemental-avatar", name: "Elemental Avatar", summary: "Increased resistances and enhanced elemental abilities", description: "dimension effects, astral forces and Elemental strikes have increased resistance and effects. Transcendent damage is also increased.", cooldown: 0, duration: 0, tags: ["Buff", "Racial Gift", "passive", "enhancement"], enhancement: [
            { target: "self", targetTags: ["Elemental"] },
            { target: "self", targetTags: ["Dimension"] },
            { target: "self", targetTags: ["Astral"] }
          ] },
          { id: "amarynth-holy-affinity", name: "Holy Affinity", summary: "Increased resistance to holy afflictions", description: "Increased resistance to holy afflictions, and Cleanse effects are more effective.", cooldown: 0, duration: 0, tags: ["Holy", "Racial Gift", "passive", "enhancement"] },
          { id: "amarynth-celestial-bounty", name: "Celestial Bounty", summary: "Increased mana recovery", description: "Increases mana recovery by +6.", cooldown: 0, duration: 0, tags: ["Racial Gift", "passive"], statEffects: [{ id: "celetial-mana-recovery", stat: "manaRecovery", bonus: "+6", target: "self" } ] },
          { id: "amarynth-mana-integrity", name: "Mana Integrity", summary: "Reduces mana upkeep by 3 per turn", description: "Reduces your ongoing mana upkeep costs by 3 mana per 6-second turn. This does not reduce activation costs.", cooldown: 0, duration: 0, tags: ["Racial Gift", "passive"], costEffects: [{ id: "amarynth-mana-integrity-upkeep", mana: 5, target: "self", upkeepOnly: true }] },
          { id: "amarynth-faster-than-light", name: "Faster than Light", summary: "Speed and Reflexes increased", description: "Your Speed and Reflexes increase proportionally to the amount of [Shades] in your shadow.", cooldown: 0, duration: 0, tags: ["Racial Gift", "passive", "Buff"] }
        ]
      },
      {
        id: "Hamish", name: "Gertrude Smith", race: "Celestine", magicspecialty: "Astral",
        rank: "Bronze", initials: "GS", color: "#55dc6e", avatarBg: "#1a6120",
        resources: { health: 59, mana: 500, stamina: 500 },
        stats: { manaRecovery: 12, staminaRecovery: 64, physicalAttack: "2D8", damageResistance: "2D8", magic: "2D8", magicResistance: "2D8", speed: 32, reflexes: 5 },
        essences: ["Wind", "Balance", "Potent", "Dimension"],
        abilities: [
          { id: "gertrude-absorb-energy", name: "Absorb Energy", category: "Wind", summary: "Drain energy to get mana that caps at your maximum", description: "You can drain kinetic, heat and potential energy from objects and creatures within 2 spaces, this bestows you with mana equal to 1D20 multiplied by 10 but cannot go above your maximum.", mana: 0, stamina: 0, cooldown: 0, tags: ["Special Ability", "Drain"] },
          { id: "gertrude-wind-wave", name: "Wind Wave", category: "Wind", summary: "Produce a powerful blast of air.", description: "Produce a powerful blast of air that can push away enemies and physical projectiles and affects magic area affects/projectiles. Can launch you 5 spaces into the air or move rapidly while already airborne. Launches +1 space when enhanced. Is a reaction.", mana: 20, stamina: 0, cooldown: 1, tags: ["Special Ability", "Movement", "Reaction", "Wind"] },
          { id: "gertrude-wind-blade", name: "Wind Blade", category: "Wind", summary: "Create a cutting projectile of air", description: "Create a cutting projectile of air that starts at half a space long and grows for every space it moves while tracking it's target until it hits something, deals half of Magic Damage. Boosting makes it deal +1D8", mana: 10, stamina: 0, cooldown: 0, tags: ["Special Attack", "Elemental", "Wind", "Boostable"],
            attacks: [
              { id: "wind-blade-attack", name: "Wind Blade Attack", stats: ["magic"], damageMultiplier: 0.5 }
            ],
            enhancements: [
              { stat: "magic", bonus: "1D8" }
            ]
           },
          { id: "gertrude-cleansing-breeze", name: "Cleansing Breeze", category: "Wind", summary: "Aura that purges toxins from the air", description: "Allies within the aura have increased Resistance to curses, diseases, magic afflictions, poisons and unholy afflictions. Cleansing abilities used on allies within the aura have an increased effect and toxins are continuously purged from allies and the air within the aura.", mana: 0, stamina: 0, cooldown: 0, tags: ["Aura", "Cleanse", "passive"] },
          { id: "gertrude-celestial-wind", name: "Child of the Celestial Wind", category: "Wind", summary: "Your powers have increased effect", description: "Your celestine racial powers, dimension and wind-related abilities have increased effect. You gain damage reduction to disruptive-force damage and increased resistance to dimension and wind-based effects, and enemies subjected to your wind-related abilities suffer disruptive-force damage.", mana: 0, stamina: 0, cooldown: 0, tags: ["Special Ability", "Dimension", "Holy", "passive", "enhancement"], enhancement: [
            { target: "self", targetTags: ["Racial Gift"] }
          ] },
          { id: "gertrude-burst-shield", name: "Burst Shield", category: "Balance", summary: "Give an ally a shield", description: "Create a short-lived shield that can fully negate an enemy attack less than silver and partially negate a silver one, exploding outwards, knocking back nearby enemies and inflicting 1D8 of concussive damage and [Vibrant Echo] on anyone damaged by the blast. This is a predictive action, not a reaction. Boost makes retributive explosion deal 2D8", mana: 20, stamina: 0, cooldown: 4, shieldTarget: "any", shieldDuration: 1, tags: ["Special Ability", "Recovery", "Retributive", "Curse", "Magic", "Shield", "Boostable"] },
          { id: "gertrude-instant-karma", name: "Instant Karma", category: "Balance", summary: "Target takes the damage it just dealt", description: "The target suffers damage of the same amount and type. This is considered retributive damage. Reducing or negating the original damage does not reduce or negate the retributive damage. (Only affects entities with a motive spirit).", mana: 10, stamina: 0, cooldown: 0, tags: ["Spell", "Retributive", "Holy"] },
          { id: "gertrude-magic-lord", name: "Lord of Magic", category: "Balance", summary: "Increases magic stats and resistance to negative magical effects", description: "You and Allies gain 12 mana recovery and increased resistance to mana drain effects. You gain a permanent +30 maximum mana", mana: 0, stamina: 0, cooldown: 0, tags: ["Aura", "Magic", "Buff", "passive"], statEffects: [
            { id: "magic-lord-mana-recovery", stat: "manaRecovery", bonus: "+12", target: "party" }
          ], resourceEffects: [
            { id: "magic-lord-mana", resource: "mana", bonus: 30, maximumIncrease: 30, target: "self" }
          ] },
          { id: "gertrude-karmic-warrior", name: "Karmic Warrior", category: "Balance", summary: "Gain and afflict a bunch of stupid Afflictions", description: "When attacked, gain an instance of [Agent of Karma] and [Karmic Sacrifice] and inflict [Bad Karma] on the enemy. Gain an instance of [Good Karma] when healing, cleansing others or suffering damage.", mana: 0, stamina: 0, cooldown: 0, tags: ["Special Ability", "Healing", "Recovery", "passive"], manualAfflictionButtons: [
            { id: "agent-of-karma", afflictionId: "agent of karma", target: "self" },
            { id: "karmic-sacrifice", afflictionId: "karmic sacrifice", target: "self" },
            { id: "good-karma", afflictionId: "good karma", target: "self" }
          ] },
          { id: "gertrude-equity", name: "Equity", category: "Balance", summary: "you gain boons that the enemy gains", description: "When an enemy gains a boon, you can choose to take that same boon. When you suffer a non-wounding affliction, all enemies within the aura suffer that same affliction", mana: 0, stamina: 0, cooldown: 0, tags: ["Aura", "Holy", "Retributive", "passive"] },
          { id: "gertrude-crystalise-mana", name: "Crystalise Mana", category: "Potent", summary: "Create up to three crystals that accelerate mana recovery.", description: "Create a crystal that floats around you, accelerating your mana recovery. The crystal is impervious to damage, but vulnerable to dispel effects and can intercept projectiles, negating the effect then it becomes inactive for 3 turns. If dispelled, crystals grant an immediate burst of 50 mana. You can have up to three mana crystals at a time.", mana: 10, stamina: 0, cooldown: 0, charges: 3, recharge: 3, crystalSummon: { max: 3, disableTurns: 3 }, tags: ["Conjuration", "Restoration", "Buff", "Boostable"], enhancements: [
            {effect: "crystalCount", bonus: 1 }
          ] },
          { id: "gertrude-reaper-hand", name: "Hand of the Reaper", category: "Potent", summary: "expand your reach to 2 spaces through a semi-substantial arm.", description: "Conjure up to 2 highly flexible semi-substantial shadow-arms that can extend or shrink up to 2 spaces. Conjured items can be conjured into the shadow hand. Can be used to make melee special attacks. Special attacks made using the arm inflict [Creeping Death] and [Rigor Mortis].", mana: 6, stamina: 0, cooldown: 0, activeMode: "toggle", upkeep: { mana: 6 }, tags: ["Conjuration", "Disease", "Magic", "Holy", "Boostable"], enhancements: [
            {stat: "physicalAttack", bonus: "+1D8"}
          ] },
          { id: "gertrude-immortality", name: "Immortality", category: "Potent", summary: "Restore everything", description: "Instantly Fully restore all health, mana and stamina. Gain an ongoing health, mana and stamina recovery effects of 10/s for 3 rounds", mana: 0, stamina: 0, cooldown: 9999, tags: ["Special Ability", "Healing", "Recovery", "Boostable"], resourceEffects: [
            { id: "immortality-mana", resource: "mana", amount: 999, target: "self" },
            { id: "immortality-stamina", resource: "stamina", amount: 999, target: "self" },
            { id: "immortality-health", resource: "health", amount: 999, target: "self" }
          ], afflictionEffects: [
            {id: "immortality", afflictionId: "immortality", target: "self", stacks: 1, duration: 3}
          ], enhancements: [
            { effect: "afflictionStacks", bonus: 1 }
          ]},
          { id: "gertrude-specious-sorcerer", name: "Specious Sorcerer", category: "Potent", summary: "You can use magical tools and your magical attributes are increased.", description: "You can use magical tools, your maximum mana is increased by 40 and you have a permanent +12 to mana recovery.", mana: 0, stamina: 0, cooldown: 0, tags: ["Special Ability", "Buff", "passive"], statEffects: [
            { id: "specious-sorcerer-recovery", stat: "manaRecovery", bonus: "+12", target: "self" }], resourceEffects: [
            { id: "specious-sorcerer-mana", resource: "mana", bonus: 40, maximumIncrease: 40, target: "self" } ], variants: [
            { id: "specious-sorcerer-buff", name: "Spirit Increase", description: "Increase Magic and Magic Resistance by 1D12", mana: 60, stamina: 0, cooldown: 3600, tags: ["Special Ability", "Buff"], statEffects: [{ id: "specious-sorcerer-magic", stat: "magic", bonus: "+1D12", target: "self" }, { id: "specious-sorcerer-resistance", stat: "magicResistance", bonus: "+1D12", target: "self" }] }]},
          { id: "gertrude-immortal-fist", name: "Immortal Fist", category: "Potent", summary: "Unarmed attacks deal additional damage", description: "Unarmed attacks deal 1D8 of resonating force damage against physical defences and you suffer no damage when actively intercepting attacks(reaction). Not all damage from powerful silver rank attacks or higher will be negated and you will gain an instance of [Momentum]", mana: 0, stamina: 0, cooldown: 0, tags: ["Special Ability", "passive"] },
          { id: "gertrude-boost", name: "Boost", category: "Dimension", summary: "Enhances the next two Boostable abilities", description: "The next two abilities tagged Boostable receive the enhancements configured on those abilities.", mana: 10, stamina: 0, cooldown: 600, boostEnhancement: true, enhancement: { target: "self", targetTags: ["Boostable"] }, tags: ["Special Ability", "enhancement"] },
          { id: "gertrude-divinity", name: "Divinity", category: "Dimension", summary: "Channel the power of Hero, the god of... heroes to gain buffs or bestow it to 1 ally within your aura", description: "All your stats get increased by 2D10, your mana and stamina recovery are increased by 24, reflexes is increased by 5 and speed is increased by 30. This effect lasts for 2 rounds.", mana: 90, stamina: 0, cooldown: 99999, selectStatEffectTarget: true, tags: ["Special Ability", "Buff", "Boon", "Boostable"], statEffects: [
            { id: "divinity-recovery", stat: "manaRecovery", bonus: "+24", duration: 2, target: "self" },
            { id: "divinity-stamina-recovery", stat: "staminaRecovery", bonus: "+24", duration: 2, target: "self" },
            { id: "divinity-magic", stat: "magic", bonus: "+2D10", duration: 2, target: "self" },
            { id: "divinity-attack", stat: "physicalAttack", bonus: "+2D10", duration: 2, target: "self" },
            { id: "divinity-resistance", stat: "magicResistance", bonus: "+2D10", duration: 2, target: "self" },
            { id: "divinity-damage-resistance", stat: "damageResistance", bonus: "+2D10", duration: 2, target: "self" },
            { id: "divinity-reflexes", stat: "reflexes", bonus: "+5", duration: 2, target: "self" },
            { id: "divinity-speed", stat: "speed", bonus: "+30", duration: 2, target: "self" }
          ], enhancements: [
            { stat: "magic", bonus: "+1D10" },
            { stat: "physicalAttack", bonus: "+1D10" },
            { stat: "magicResistance", bonus: "+1D10" },
            { stat: "damageResistance", bonus: "+1D10" },
            { stat: "manaRecovery", bonus: "+24" },
            { stat: "staminaRecovery", bonus: "+24" },
            { stat: "reflexes", bonus: "+1" },
            { stat: "speed", bonus: "+6" },
          ] },
          { id: "gertrude-dimensional-blade", name: "Dimensional Blade", category: "Dimension", summary: "Summon a dimensional sword that adds 2D8 to your higher attack stat.", description: "Summon a sword made of black lightning lined in silver; it can cut through almost anything. Its slash uses whichever is higher, Physical Attack or Magic, and adds 2D8.", mana: 20, stamina: 0, cooldown: 0, tags: ["Dimension", "conjuration", "attack", "Boostable"],
          attacks: [{ id: "dimensional-blade-slash", name: "Dimensional Slash", stats: ["physicalAttack", "magic"], statMode: "highest", modifier: "2D8" }], enhancements: [
            { stat: "physicalAttack", bonus: "+1" },
            { stat: "magic", bonus: "+1" }
          ]},
          { id: "gertrude-strong-soul", name: "Strong Soul", category: "Dimension", summary: "Resistances increased and you can physically interact with incorporeal entities.", description: "Disruptive force damage is reduced by a large amount, other damage is reduced by a small amount, increased curse, magic and unholy resistance. You can physically interact with incorporeal entities", mana: 0, stamina: 0, cooldown: 0, tags: ["Special Abiity", "Dimension", "Magic", "passive", "Attribute-Increasing"], statEffects: [
            { id: "strong-soul-damage-resistance", stat: "damageResistance", bonus: "1D8", target: "self" },
            { id: "strong-soul-magic-resistance", stat: "magicResistance", bonus: "1D8", target: "self" }
          ], enhancements: [
            { stat: "damageResistance", bonus: "+1" },
            { stat: "magicResistance", bonus: "+1" }
          ] },
          { id: "gertrude-radiant-fist", name: "Radiant Fist", category: "Dimension", summary: "Unarmed attacks deal additional damage to magical defences and intangible/incorporeal entities", description: "Unarmed attacks deal additional disruptive-force damage, which is highly effective against magical defences and intangible or incorporeal enemies. Unarmed attacks do not trigger retaliation effects. Negate any non-damage effects from actively intercepted attacks(This uses your reaction). Gain an instance of [Impervious] when intercepting non-physical attacks. Gain mana when intercepting magical projectiles.", mana: 0, stamina: 0, cooldown: 0, tags: ["Special Ability", "passive"] },
        ],
        equipment: [
          { id: "gertrude-sword-cannon", name: "Sword Cannon", type: "weapon", summary: "A sword once used by the strongest commissioner.", description: "You may conjure a weapon into \"Sword Cannon\" to gain both weapons effects. When combined with \"Badass Cape\", You may use Wind Blade as a free action when attacking with this weapon. When combined with \"Badass Cape\", wind-based abilities have increased effect.", enhancement: [
            { target: "self", targetTags: ["Wind"] }
          ], attacks: [
            { id: "sword-cannon-attack", name: "Sword Cannon Attack", stats: ["physicalAttack"] }
          ]},
          { id: "gertrude-badass-cape", name: "Badass Cape", summary: "Looks cool.", description: "Doesn't do anything but always moves in the wind to make you look cool plus has Anti-get-stuck-in-things-and-die protection.™ Made and patented by Edna Mode", },
        ],
        inventory: [
          { id: "gertude-plant-awakening-stone", name: "Plant Awakening Stone", description: "An awakening stone that activates an inactive ability related to Plants. Only usable if an eligible race has less than 20 awakened abilities."},
          { id: "gertrude-money", name: "Money", description: "100 Gold spirit coints, can eat one to temporarily increase power levels for one turn but has debilitating effects on next turn." }
        ],
        racialGifts: [
          { id: "gertrude-holy-affinity", name: "Holy Affinity", summary: "Increased resistance to holy afflictions", description: "Increased resistance to holy afflictions, and Cleanse effects are more effective.", cooldown: 0, duration: 0, tags: ["Holy", "Racial Gift", "passive", "enhancement"] },
          { id: "gertrude-astral-elementalist", name: "Astral Elementalist", summary: "Dimension, astral and elemental attributes is increased", description: "Dimension, astral and elemental reistances and abilities have significantly increased effects and transcendant damage is also significantly increased.", cooldown: 0, duration: 0, tags: ["Racial Gift", "Elemental", "passive"], enhancement: [
            { target: "self", targetTags: ["Elemental"] },
            { target: "self", targetTags: ["Dimension"] },
            { target: "self", targetTags: ["Astral"] }
          ] },
          { id: "gertrude-guardian", name: "Guardian", summary: "Your commitment to defending your allies has increased your attributes", description: "Your physical and magical resistances are increased by 1D8 and your physical and magical attack is increased by 2D8 when someone is unconscious.", mana: 0, stamina: 0, cooldown: 0, duration: 0, tags: ["Racial Gift", "attribute-increasing", "passive"], statEffects: [
            { id: "guardian-damage-resistance", stat: "damageResistance", bonus: "+1D8", target: "self" },
            { id: "guardian-magic-resistance", stat: "magicResistance", bonus: "+1D8", target: "self" }
          ], variants: [
            { id: "guardian-attack", name: "Guardian Attack", description: "Your physical and magical attack is increased by 2D8 when someone is unconscious.", mana: 0, stamina: 0, cooldown: 0, duration: 0, activeversion: true, tags: ["Racial Gift", "attribute-increasing"], statEffects: [
              { id: "guardian-physical-attack", stat: "physicalAttack", bonus: "+2D8", target: "self" },
              { id: "guardian-magic-attack", stat: "magic", bonus: "+2D8", target: "self" }
            ] }
          ] },
          { id: "gertrude-mana-integrity", name: "Mana Integrity", summary: "Reduces mana upkeep by 3 per turn", description: "Reduces your ongoing mana upkeep costs by 3 mana per 6-second turn. This does not reduce activation costs.", cooldown: 0, duration: 0, tags: ["Racial Gift", "passive"], costEffects: [{ id: "amarynth-mana-integrity-upkeep", mana: 5, target: "self", upkeepOnly: true }] },
          { id: "gertrude-celestial-bounty", name: "Celestial Bounty", summary: "Increased mana recovery", description: "Increases mana recovery by +6.", cooldown: 0, duration: 0, tags: ["Racial Gift", "passive"], statEffects: [{ id: "celetial-mana-recovery", stat: "manaRecovery", bonus: "+6", target: "self" } ] },
          { id: "gertrude-celestial-swiftness", name: "Celestial Swiftness", summary: "Speed is increased", description: "Your speed is increased by 16 spaces.", cooldown: 0, duration: 0, tags: ["Racial Gift", "Movement", "passive"]}
        ]
      },
      {
        id: "Izaak", name: "Iron Man", race: "Human", magicspecialty: "Ritual",
        rank: "Bronze", initials: "IM", color: "#ccdc55", avatarBg: "#54611a",
        resources: { health: 74, mana: 300, stamina: 300 },
        stats: { manaRecovery: 12, staminaRecovery: 64, physicalAttack: "2D8", damageResistance: "2D8+2", magic: "2D8+2", magicResistance: "2D8+2", speed: 32, reflexes: 5 },
        essences: ["Earth", "Magic", "Shield", "Fortress"],
        abilities: [
          { id: "man-obsidian-wall", name: "Obsidian Wall", category: "Earth", summary: "You summon an obsidian wall that when broken, releases controllable shards", description: "You may summon an obsidian wall that is Ax2xB as a bonus action where the mana cost is equal to A+B multiplied by 5. You can make specific parts or the entire wall self destruct and when it is destroyed by any method, it releases obsidian shards that can be steered in one direction by you.", mana: "XX", stamina: 0, cooldown: 10, tags: ["Special Ability", "Conjuration", "Earth", "Elemental"] },
          { id: "man-obsidian-armour", name: "Obsidian Armour", category: "Earth", summary: "You conjure a suit of obsidian armour that's strong yet flexible", description: "You conjure a suit of obsidian armour around yourself that's strong yet flexible enough for you to move in and attack. Increases your damage resistance by 1D8 and and has spikes that deal 1D6 retributive damage when you're attacked.", mana: 10, stamina: 0, cooldown: 0, activeMode: "toggle", tags: ["Special Ability", "Conjuration", "Retributive", "Earth"], statEffects: [
            { id: "obsidian-armour-damage-resistance", stat: "damageResistance", bonus: "+1D8", target: "self" }
          ], enhancements: [
            { stat: "damageResistance", bonus: "+1" }
          ] },
          { id: "man-shard-storm", name: "Obsidian Shard Storm", category: "Earth", summary: "summon an obsidian shard storm in a 5x5 area that damages everyone inside", description: "summon an obsidian shard storm in a 5x5 area that damages everyone inside, everyone rolls a reflexes check and if they roll above 16, they take half damage. Damage is equal to physical damage +1D10", mana: 40, stamina: 0, cooldown: 2, tags: ["Special Ability", "Earth", "Elemental"], enhancements: [
            { stat: "physicalAttack", bonus: "+1D10" }
          ] },
          { id: "man-lava-cannon", name: "Lava Cannon", category: "Earth", summary: "Shoot out a stream of hot magma from your hands", description: "Shoot out lava from your hands that does your magic damage in a line of 5 spaces. Lava on things do 1D8 damage every turn", mana: 40, stamina: 0, cooldown: 1, tags: ["Special Ability", "Projectile", "Elemental"] },
          { id: "man-earth-strength", name: "Strength of the Earth", category: "Earth", summary: "Your power attribute is significantly increased", description: "Your power attribute is significantly increased and you gain +1D12 to Damage and Damage Resistance.", mana: 0, stamina: 0, cooldown: 0, tags: ["Special Ability", "Attribute Increasing", "passive", "Earth"], statEffects: [
            { id: "earth-strength-damage", stat: "physicalAttack", bonus: "+1D12", target: "self" },
            { id: "earth-strength-resistance", stat: "damageResistance", bonus: "+1D12", target: "self" }
          ], enhancements: [
            { stat: "physicalAttack", bonus: "+1" },
            { stat: "damageResistance", bonus: "+1" }
          ] },
          { id: "man-crystalize-mana", name: "Crystalize Mana", category: "Magic", summary: "Create up to three crystals that accelerate mana recovery.", description: "Create a crystal that floats around you, accelerating your mana recovery. The crystal is impervious to damage, but vulnerable to dispel effects and can intercept projectiles, negating the effect then it becomes inactive for 3 turns. If dispelled, crystals grant an immediate burst of 50 mana. You can have up to three mana crystals at a time.", mana: 10, stamina: 0, cooldown: 0, charges: 3, recharge: 3, crystalSummon: { max: 3, disableTurns: 3 }, tags: ["Conjuration", "Restoration", "Buff"] },
          { id: "man-imbue-magic", name: "Imbue with Magic", category: "Magic", summary: "Imbue an object with magic", description: "Imbuing an object with magic will make it absorb or deal more disruptive damage or you can imbue it with a more esoteric ability using an essence/awakening stone.", mana: 180, stamina: 0, cooldown: 10, tags: ["Special Ability", "Magic"] },
          { id: "man-magic-shield", name: "Magic Shield", category: "Magic", shieldTarget: "self", summary: "Create a magical shield that increases your damage resistance", description: "Create a magical shield that increases your damage resistance by 1D8 but makes gives you a -1 to reflexes.", mana: 40, stamina: 0, cooldown: 0, activeMode: "toggle", tags: ["Special Ability", "Conjuration", "Magic"], statEffects: [
            { id: "magic-shield-damage-resistance", stat: "damageResistance", bonus: "+1D8", target: "self" },
            { id: "magic-shield-reflexes", stat: "reflexes", bonus: "-1", target: "self" }
          ] },
          { id: "man-earth-bending", name: "Earth Bending", category: "Magic", summary: "You are an earthbender", description: "You can morph earth as if it was playdough using your hands or your mind. You are also able to morph Obsidian wall.", mana: 20, stamina: 0, cooldown: 1, tags: ["Special Ability", "EarthShape", "Magic"] },
          { id: "man-enlargement", name: "Enlargement", category: "Magic", summary: "You grow to a huge size", description: "You grow to a huge size, taking up a 3x3 space and you deal an extra 2D10 physical damage.", mana: 40, stamina: 0, cooldown: 1200, duration: 10, tags: ["Special Ability", "Magic", "Shapeshift"], statEffects: [
            { id: "enlargement-physical-attack", stat: "physicalAttack", bonus: "+2D10", target: "self" }
          ] },
          { id: "man-absorbing-shield", name: "Absorbing Shield", category: "Shield", summary: "Create a short lived shield on yourself or an ally", description: "The shield when attacked generates mana with a strength commensurate to the damage negated and will drain 6 health and 30 mana from the attacker. Strong attacks of Silver rank or higher may not be entirely negated. This is a predictive action, not a reaction.", mana: 40, stamina: 0, cooldown: 4, shieldTarget: "any", shieldDuration: 1, tags: ["Special Ability", "Recovery", "Retributive", "Drain", "Magic", "Shield"] },
          { id: "man-burst-shield", name: "Burst Shield", category: "Shield", shieldTarget: "any", shieldDuration: 1, summary: "Give an ally a shield", description: "Create a short-lived shield that can fully negate an enemy attack less than silver and partially negate a silver one, exploding outwards, knocking back nearby enemies and inflicting 1D8 of concussive damage and [Vibrant Echo] on anyone damaged by the blast. This is a predictive action, not a reaction", mana: 20, stamina: 0, cooldown: 4, shieldTarget: "any", tags: ["Special Ability", "Recovery", "Retributive", "Curse", "Magic", "Shield"] },
          { id: "man-reapers-redoubt", name: "Reaper's Redoubt", category: "Shield", summary: "You and your allies are transported into an astral space while the area is fooded with death energy", description: "You transport allies and yourself into a dimensional space briefly for safety and flood the area with death energy, dealing disruptive-force damage and necrotic damage equal to your magic damage, and inflicting [Creeping Death]. Allies gain 200 mana.", mana: 90, stamina: 0, cooldown: 3600, tags: ["Special Ability", "Death", "Dimension"], resourceEffects: [
            { id: "reapers-redoubt-mana", resource: "mana", amount: 200, target: "party" }
          ] },
          { id: "man-shield-bash", name: "Shield Bash", category: "Shield", summary: "Attack using your entire body", description: "Deal damage using your damage resistance +1D8.", mana: 0, stamina: 40, cooldown: 0, tags: ["Special Attack", "Shield"], attacks: [{ id: "shield-bash", name: "Shield Bash", stats: ["damageResistance"], modifier: "+1D8" }], enhancements: [
            { stat: "damageResistance", bonus: "+1" }
          ] },
          { id: "man-sharp-eyes", name: "Sharp Eyes", category: "Shield", summary: "Your understanding of combat is unmatched", description: "Enemies have -2 to their reflexes when you're in a confrontation with them.", mana: 0, stamina: 0, cooldown: 0, tags: ["Perception", "passive"] },
          { id: "man-mana-shield", name: "Mana Shield", category: "Fortress", summary: "Create a shield that absorbs incoming attacks but spends mana", description: "Less mana is spent based on the strength of the attack but strong attacks of silver rank or higher may break the shield. 5 mana is spent for each damage negated", mana: 0, stamina: 0, cooldown: 0, shieldTarget: "self", tags: ["Special Ability", "Shield"] },
          { id: "man-size-matters", name: "Size Matters", category: "Fortress", summary: "As a reaction, you can push someone out of the way to take the damage for them", description: "When you push someone out of the way, you both use the damage resistance to reduce the damage that you take.", mana: 0, stamina: 20, cooldown: 2, tags: ["Special Ability", "Reaction"] },
          { id: "man-hibernate", name: "Hibernate", category: "Fortress", summary: "You surround yourself in an extremely strong stone with a health pool separate from your own.", description: "The stone has a health pool of 400 and all your recovery attributes are increased by 12 but you are unable to do anything in the stone.", mana: 0, stamina: 0, activeMode: "toggle", cooldown: 9999, tags: ["Special Ability", "Recovery"], statEffects: [
            { id: "hibernate-mana-recovery", stat: "manaRecovery", bonus: "+12", target: "self" },
            { id: "hibernate-stamina-recovery", stat: "staminaRecovery", bonus: "+12", target: "self" },
            { id: "hibernate-health-recovery", stat: "healthRecovery", bonus: "+12", target: "self" }
          ] },
          { id: "man-unflinching-might", name: "Unflinching Might", category: "Fortress", summary: "You inspire allies and intimidate enemies", description: "Allies damage, damage resistance, magic and magic resistance gain +4.", mana: 0, stamina: 0, cooldown: 0, tags: ["Aura", "Attribute Increasing", "passive"], statEffects: [
            { id: "unflinching-might-physical-attack", stat: "physicalAttack", bonus: "+4", target: "allies" },
            { id: "unflinching-might-damage-resistance", stat: "damageResistance", bonus: "+4", target: "allies" },
            { id: "unflinching-might-magic", stat: "magic", bonus: "+4", target: "allies" },
            { id: "unflinching-might-magic-resistance", stat: "magicResistance", bonus: "+4", target: "allies" }
          ] },
          { id: "man-darkness-embrace", name: "Darkness Embrace", category: "Fortress", summary: "Toggle whether an ally is adjacent to you", description: "Your physical attack, damage resistance, magic and magic resistance gain +1D8 when no ally is adjacent, or -1D8 when an ally is adjacent.", mana: 0, stamina: 0, cooldown: 0, proximityToggle: true, tags: ["Special Ability"], statEffects: [
            { id: "darkness-embrace-physical-attack", stat: "physicalAttack", bonus: "+1D8", target: "self" },
            { id: "darkness-embrace-damage-resistance", stat: "damageResistance", bonus: "+1D8", target: "self" },
            { id: "darkness-embrace-magic", stat: "magic", bonus: "+1D8", target: "self" },
            { id: "darkness-embrace-magic-resistance", stat: "magicResistance", bonus: "+1D8", target: "self" }
          ] },
        ],
        equipment: [
          { id: "man-sentinel-orb", name: "Sentinel's Orb", summary: "Shield's are buffed massively.", description: "The effect of your shields are increased and are able to withstand stronger attacks, the cooldown for them is reduced and they bestow a heal-over-time of 1 Hp per turn for 6 turns on the target.", healingOverTime: { amountPerTurn: 1, duration: 6, abilityTags: ["Shield"] }, cooldownEffects: [
            { amount: 1, abilityTags: ["Shield"] }
          ] },
          { id: "man-sentinel-crown", name: "Sentinel's Crown", summary: "Shield's are buffed even more.", description: "Shield abilities cost less mana. When you use one, you gain +6 Mana Recovery for 1 turn, and the chosen target gains +1 mana per turn for 6 turns.", manaOverTime: { amountPerTurn: 6, duration: 6, abilityTags: ["Shield"] }, triggeredStatEffects: [
            { id: "sentinel-crown-mana-recovery", stat: "manaRecovery", bonus: "+6", duration: 1, target: "self", abilityTags: ["Shield"] }
          ], statEffects: [
            { id: "sentinel-crown-recovery", stat: "manaRecovery", bonus: "+6", target: "self" }
          ], costEffects: [
            { amount: -5, abilityTags: ["Shield"] }
          ] },
          { id: "man-builder-echo", name: "Builder's Echo", type: "weapon", summary: "The Astral being known for creating universes has cursed this hammer.", description: "This weapon does +1D8 disruptive force damage. Disruptive force is strong against magical protections.", attacks: [{ id: "builder-echo-attack", name: "Builder's Echo Attack", stats: ["physicalAttack"], modifier: "+1D8" }] },
          { id: "man-plant-ring", name: "Ring of Plant", summary: "Elemental abilities that aren't Nature based are now tagged with Nature.", description: "Elemental abilities that aren't Nature based are now tagged with Nature and gain enhancements that would correspond to that tag.", },
          { id: "man-frypan", name: "Frying Pan", type: "weapon", summary: "It's a frying pan. Are you sure you want to use this?", description: "It does damage but you're better off using literally anything else.", attacks: [{ id: "frying-pan-attack", name: "Frying Pan Attack", stats: ["physicalAttack"], modifier: "-1D8" }] },
        ],
        inventory: [
          { id: "man-lessor-miracle-potion", name: "Lesser Miracle Potion", description: "A potion that completely restores health, mana and stamina. Only works on iron rankers and below."},
          { id: "man-bone-essence", name: "Bone Essence", description: "An essence that gives 1 active ability and 4 inactive abilities related to bones. Only usable if an eligible race has less than 4 essences."},
          { id: "man-scroll-of-the-reaper", name: "Scroll of the Reaper", description: "increases damage resistance by 2 but reduces magic resistance by 2(trainable)." },
          { id: "man-earth-awakening-stone", name: "Earth Awakening Stone", description: "An awakening stone that activates an inactive ability related to the earth. Only usable if an eligible race has less than 20 awakened abilities."},
          { id: "man-smooth-rock", name: "Incredibly Smooth Rock", description: "."},
          { id: "man-money", name: "Money", description: "100 Gold spirit coints, 140 silver spirit coins, can eat one to temporarily increase power levels for one turn but has debilitating effects on next turn." },
          { id: "man-debt", name: "Debt", description: "You are in debt 120 gold spirit coins to Bob Smith. To fix your debt, you could try dying."},
        ],
        racialGifts: [
          { id: "man-attack-aptitude", name: "Special Attack Aptitude", summary: "Your special attacks are enhanced", description: "You are more likely to awaken special attacks than other ability types. Your special attacks have an increased effect..", cooldown: 0, duration: 0, tags: ["Racial Gift", "enhancement", "passive"]},
          { id: "man-moving-fortress", name: "Moving Fortress", summary: "Your strength has led you to no longer need to dodge", description: "Your strength has led you to no longer need to do dodge, you have reduced reflexes but increased speed.", cooldown: 0, duration: 0, tags: ["Racial Gift", "enhancement", "passive"], statEffects: [
            { id: "moving-fortress-speed", stat: "speed", bonus: "+8", target: "self" },
            { id: "moving-fortress-reflexes", stat: "reflexes", bonus: "-1", target: "self" }
          ]},
          { id: "man-metallic-skin", name: "Metallic Skin", summary: "Your earth and metallic attacks are enhanced", description: "You do more damage with earth and metallic attacks but you're slower because of this.", cooldown: 0, duration: 0, tags: ["Racial Gift", "enhancement", "passive"], statEffects: [
            { id: "metallic-skin-speed", stat: "speed", bonus: "-8", target: "self" }
          ], enhancement: [
            { target: "self", targetTags: ["Earth"] },
            { target: "self", targetTags: ["Metal"] }
          ]},
          { id: "man-molten-blood", name: "Molten Blood", summary: "Your blood is now extremely toxic", description: "Your blood is now extremely metallic and is extremely toxic.", cooldown: 0, duration: 0, tags: ["Racial Gift", "passive"]},
          { id: "man-ultimate-shield", name: "Ultimate Shield", summary: "You can take damage for allies within 5ft of you", description: "You can take damage for allies within 5ft of you; your damage resistance does not take effect, and you'll take the same amount of damage they would take.", cooldown: 0, duration: 0, tags: ["Racial Gift"]},
          { id: "man-impenetrable", name: "Impenetrable", summary: "your health was increased when you awakened this racial gift", description: "Your health was increased proportionally to your damage resistance on a 2:1 ratio when you awakened this gift.", cooldown: 0, duration: 0, tags: ["Racial Gift", "passive"]}
        ]
      },
      {
        id: "Mason", name: "Smelf Smelfmin", race: "Elf", magicspecialty: "Improv",
        rank: "Bronze", initials: "SS", color: "#d8aa67", avatarBg: "#352b1e",
        resources: { health: 32, mana: 200, stamina: 300 },
        stats: { manaRecovery: 12, staminaRecovery: 64, physicalAttack: "2D8", damageResistance: "2D8", magic: "2D8", magicResistance: "2D8", speed: 32, reflexes: 4 },
        essences: ["Echo", "Song", "Harmonic", "Resonating"],
        abilities: [
          { id: "smelf-misses-his-wife", name: "Smelf misses his Wife", category: "Echo", summary: "Smelf cries to make the enemies feel bad for him.", description: "The next enemy that attacks Smelf has disadvantage.", mana: 20, stamina: 20, cooldown: 3, tags: ["Special Ability", "Debuff"] },
          { id: "smelf-gamble", name: "Gamble", category: "Echo", summary: "Smelf gambles a spirit coint to inflict effects.", description: "Smelf can gamble a spirit coin to inflict a positive/negative effect on himself/allies/enemies. https://wheelofnames.com/vun-r9u", mana: 40, stamina: 0, cooldown: 0, tags: ["Spell", "Magic"] },
          { id: "smelf-rock-and-roll", name: "Rock and Roll", category: "Echo", summary: "Smelf throws a rock then rolls away", description: "Deals 1D8 damage then freely disengages.", mana: 0, stamina: 40, cooldown: 0, tags: ["Special Attack"] },
          { id: "smelf-anger-issues", name: "Anger Issues", category: "Echo", summary: "You get extremely angry", description: "You may use this as a bonus action to start raging, You have advantage on strength based checks, when you make a melee attack, you get +4 to the damage. You are resistant(take half damage) to bludgeoning, piercing and slashing damage and you are unable to cast or concentrate on spells while raging. It lasts for 10 turns but it'll end early if you are knocked unconscious, you haven't attacked an hostile creature during your turn or taken damage or if you end it as a bonus action", mana: 40, stamina: 100, duration: 10, cooldown: 600, tags: ["Special Ability", "Buff"], statEffects: [{ id: "rage-physical", stat: "physicalAttack", bonus: "+4", duration: 10, target: "self" }] },
          { id: "smelf-light-snack", name: "Light Snack", category: "Echo", summary: "Smelf takes out a sandwich and eats it", description: "Smelf takes out a sandwich from his pant pocket and eats it to gain his magic in health.", mana: 40, stamina: 0, cooldown: 600, tags: ["Special Ability", "Healing"] },
          { id: "smelf-solo", name: "Solo", category: "Song", summary: "Heals a bunch of people", description: "You can heal up to 4 people by your magic, this can damage various forms of undead that are inimical to life force.", mana: 140, stamina: 0, cooldown: 3600, tags: ["Spell", "Healing", "Music", "Song"] },
          { id: "smelf-drinking-from-the-bottle", name: "Drinking from the Bottle", category: "Song", summary: "Smelf resorts to his old friend: Alcohol", description: "Smelf gains his magic in temporary health that increases his maximum but it wears off after 10 turns.", mana: 20, stamina: 0, cooldown: 600, tags: ["Special Ability", "Healing", "Buff"] },
          { id: "smelf-background-music", name: "Background Music", category: "Song", summary: "Plays music to support his team members", description: "Gives all party members a +2 to damage, damage resist, magic and magic resist until he loses concentration. Whenever Smelf gets hit, he must roll above an 11 or loses concentration", mana: 24, stamina: 0, activeMode: "toggle", upkeep: { mana: 24 }, cooldown: 0, tags: ["Spell", "Buff", "Concentration", "Music"], statEffects: [
            { id: "background-music-physical", stat: "physicalAttack", bonus: "+2", target: "party" }, { id: "background-music-magic", stat: "magic", bonus: "+2", target: "party" }, { id: "background-music-resistance", stat: "damageResistance", bonus: "+2", target: "party" }, { id: "background-music-magic-resistance", stat: "magicResistance", bonus: "+2", target: "party" }
          ] },
          { id: "smelf-daft-punk", name: "Daft Punk", category: "Song", summary: "Dances to grab attention", description: "Dances to grab the enemies attention, roll a D20 to determine how many enemies are taunted.", mana: 0, stamina: 20, cooldown: 0, tags: ["Special Ability", "Taunt"] },
          { id: "smelf-song-of-healing", name: "Song of Healing", category: "Song", summary: "Play a melody to heal someone", description: "Heals one person by your magic +2D8.", mana: 90, stamina: 0, cooldown: 5, tags: ["Spell", "Healing", "Music", "Song"] },
          { id: "smelf-lullaby", name: "Lullaby", category: "Harmonic", summary: "A song used to energise party members", description: "Gives advantage to one person on their next roll.", mana: 40, stamina: 0, cooldown: 2, tags: ["Spell", "Buff", "Music", "Song"] },
          { id: "smelf-the-5th", name: "The 5th", category: "Harmonic", summary: "A Smelf original(And totally not beetoven) which makes the enemies fall asleep.", description: "Enemies must roll above a 13 or fall asleep, if they fall asleep then they'll wake up once disturbed.", mana: 20, stamina: 0, cooldown: 2, tags: ["Special Ability", "Music"] },
          { id: "smelf-secret-of-smelf", name: "Secret of Smelf", category: "Harmonic", summary: "Plays a song so depressing that EVERYONE cries.", description: "Smelf gets an extra turn while everyone is crying.", mana: 40, stamina: 0, cooldown: 9999, tags: ["Spell", "Music", "Song"] },
          { id: "smelf-special-sugar", name: "Special Sugar", category: "Harmonic", summary: "Smelf snorts his special sugar", description: "Smelf takes 1D6 damage but gets a +4 to damage, damage resist, magic and magic resist.", mana: 40, stamina: 0, cooldown: 600, tags: ["Special Ability", "Buff"], statEffects: [
            { id: "sugar-physical", stat: "physicalAttack", bonus: "+4", target: "self" }, { id: "sugar-magic", stat: "magic", bonus: "+4", target: "self" }, { id: "sugar-resistance", stat: "damageResistance", bonus: "+4", target: "self" }, { id: "sugar-magic-resistance", stat: "magicResistance", bonus: "+4", target: "self" }
          ] },
          { id: "smelf-juxtapose", name: "Juxtapose", category: "Harmonic", summary: "Swap the location of two entities.", description: "Swap the location of two allies and/or enemies. You must be able to see both subjects. If an ally resists or prevents it, it is negated.Enemies affected by this ability take +10% from all sources for 1 turn.", mana: 40, stamina: 0, cooldown: 10, tags: ["Special Ability", "Magic", "Teleport"] },
          { id: "smelf-not-quite-my-tempo", name: "Not quite my tempo", category: "Resonating", summary: "A 4 hit multi attack representing the standard four beats per bar.", description: "A 4 hit multiattack where every hit must be rolled for and stops as soon as one misses, each hit does 4 damage + magic bonuses.", mana: 20, stamina: 0, cooldown: 0, tags: ["Spell", "Multihit", "Magic", "Music"] },
          { id: "smelf-time-to-practice", name: "Time to Practice", category: "Resonating", summary: "Smashes the instrument against the enemies head", description: "Smashes the instrument against the enemies head to deal Physical damage +1D8.", mana: 0, stamina: 20, cooldown: 0, tags: ["Special Attack"] },
          { id: "smelf-out-of-tune", name: "Out of tune", category: "Resonating", summary: "You play a melody so bad that an enemies ears bleed", description: "One enemy takes your magic damage +1D8.", mana: 10, stamina: 0, cooldown: 0, tags: ["Spell", "Magic", "Music"] },
          { id: "smelf-moonwalk", name: "Moonwalk", category: "Resonating", summary: "Moonwalks so perfectly that the enemies are [Stunned]", description: "Enemies are [Stunned] for 1 turn.", mana: 90, stamina: 0, cooldown: 600, tags: ["Special Ability"] },
          { id: "smelf-secret-weapon", name: "Secret Weapon", category: "Resonating", summary: "Smelf gives up being a good boy", description: "Smelf gives up being a good boy. Does 10D10 damage without bonuses but can only be used once a week", mana: 180, stamina: 180, cooldown: 99999, tags: ["REDACTED", "REDACTED", "REDACTED"] },
        ],
        equipment: [
          { id: "smelf-magical-keytar", name: "The Troubadour's Keytar", summary: "A legendary musician's choice instrument.", description: "+1D8 to Magic damage and Song tagged abilities are enhanced.", statEffects: [
            { id: "magical-keytar-magic", stat: "magic", bonus: "+1D8", target: "self" }
          ], enhancements: [
            { target: "self", targetTags: ["Song"] }
          ] },
          { id: "smelf-magical-amp", name: "The Troubadour's Amp", summary: "A legendary musician's tool of amplification.", description: "All Music tagged abilities can target 1 additional target as long as all dependencies are met. Enhance Music tagged abilities with chosen elemental effect: Storm, Pyro, Cryo, Nature. Roll an additional D20 when hitting with elementally enhanced abilities, if you get evens on Storm then the enemy takes 1D8 additional damage from following attacks. If you get odds on Pyro then the enemy gets the [Hellfire] debuff for 3 turns. If you get 20 on cryo then the enemy is frozen for 1 turn and is unable to act and if you get a prime number on Nature then the enemy takes the [Venom] debuff until cleansed.", elementalAbilityChoices: ["Storm", "Pyro", "Cryo", "Nature"] },
        ],
        inventory: [
          { id: "smelf-money", name: "Money", description: "693 Gold spirit coints, can eat one to temporarily increase power levels for one turn but has debilitating effects on next turn." },
          { id: "smelf-debt", name: "Debt", description: "You are in debt 2,147,483,647 gold spirit coins to various tax brokers, loan sharks and corporations around pallimustas." }
        ],
        racialGifts: [
          { id: "smelf-inspiring", name: "Inspiring", summary: "You are so amazing!", description: "Your presence inspires those around you. There is +1 heroic inspiration per session that is shared among the party.", cooldown: "999999999", duration: 0, mana: 0, stamina: 0, tags: ["Racial Gift"] },
          { id: "smelf-elementalist", name: "Elementalist", summary: "Your elemental type abilities are enhanced", description: "You have greater proficiency with Elemental-type abilities, and they will have a greater effect.", cooldown: 0, duration: 0, tags: ["Racial Gift", "passive"], enhancements: [
            { target: "self", targetTags: ["Elemental"] }
          ]},
          { id: "smelf-druidic-nature", name: "Druidic Nature", summary: "Nature abilities are significantly enhanced", description: "Nature abilities are enhanced twice as much.", cooldown: 0, duration: 0, tags: ["Racial Gift", "passive"], enhancements: [
            { target: "self", targetTags: ["Nature"] }
          ]},
          { id: "smelf-magic-affinity", name: "Magic Affinity", summary: "Enhanced magical abilities.", description: "Increases magic damage by 1D8", stamina: 0, mana: 0, cooldown: 0, duration: 0, tags: ["Racial Gift", "Buff", "passive"], statEffects: [
            { id: "magic-affinity-magic", stat: "magic", bonus: "1D8", target: "self" } ] },
          { id: "smelf-mysticist", name: "Mysticist", summary: "Expanded Mana Pool is expanded greatly", description: "Your mana pool is increased by 200.", cooldown: 0, duration: 0, tags: ["Racial Gift", "passive"], resourceEffects: [
            { id: "mysticist-mana", resource: "mana", amount: 200, target: "self" } ] },
          { id: "smelf-Grace", name: "Grace", summary: "Enhanced Agility", description: "You have +1 Reflexes.", cooldown: 0, duration: 0, tags: ["Racial Gift", "passive"], statEffects: [
            { id: "grace-reflexes", stat: "reflexes", bonus: "+1", target: "self" } ] },
        ]
      }
    ];

    const CATEGORIES = ["Arcana", "Combat", "Technique", "Support"];
