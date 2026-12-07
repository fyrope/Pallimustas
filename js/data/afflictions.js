    // Edit these descriptions to match the campaign's exact affliction rules.
    const AFFLICTION_GLOSSARY = {
      stunned: {
        name: "Stunned",
        description: "The target is unable to act until the effect expires."
      },
      bleeding: {
        name: "Bleeding",
        description: "Takes 1D6 damage at the start of each turn, this condition absorbs healing, after which it expires."
      },
      momentum: {
        name: "Momentum",
        description: "When making an attack, all instances are consumed to inflict +1 resonating force damage. Additional instances can be accumulated.",
        statEffects: [{ stat: "physicalAttack", bonus: "+1", perStack: true }]
      },
      "leech toxin": {
        name: "Leech Toxin",
        description: "When bleeding is negated, an instance of [leech toxin] is consumed to reapply bleeding. Additional instances can be accumulated."
      },
      necrotoxin: {
        name: "Necrotoxin",
        description: "Inflicts 1D6 damage at the start of each turn for each instance of this affliction until poison is cleansed."
      },
      "phantom's curse": {
        name: "Phantom's Curse",
        description: "The recipient takes +1 damage from Intangible entities."
      },
      "gladiator's honour": {
        name: "Gladiator's Honour",
        description: "The recipient must not move 5 spaces away from another person with this affliction or start taking 1 damage per second equal to the number of stacks."
      },
      "the crowd cheers": {
        name: "The Crowd Cheers",
        description: "Anyone with this affliction has damage done to them multiplied by 1+instances of this affliction after damage resistance."
      },
      "gladiator's mercy": {
        name: "Gladiator's Mercy",
        description: "Any damage dealt to someone with this affliction is non-lethal and will not kill the target when their health reaches zero."
      },
      "the crowd boos": {
        name: "The Crowd Boos",
        description: "Anyone with this affliction is disheartened and must succeed a DC 11 check or will not be able to take an action."
      },
      ectoplasm: {
        name: "Ectoplasm",
        description: "You become harder to perceive and will become completely invisible when stacks of this affliction >= others perception."
      },
      "dark descent": {
        name: "Dark Descent",
        description: "The target's perception distance, the effect of their perception ability, and resistance to all afflictions are reduced slightly. Additional instances have a cumulative effect. When the target's perception < Dark Descent, they can't see and will strike out randomly"
      },
      impervious: {
        name: "Impervious",
        description: "Magic resistance is increased by 3D12 and affliction resistance is also increased. Additional instances have a cumulative effect.",
        statEffects: [{ stat: "magicResistance", bonus: "3D12", perStack: true }]
      },
      integrity: {
        name: "Integrity",
        description: "At the end of each turn, recover 1 health, 10 mana, and 20 stamina per Integrity stack, up to each resource's maximum. Additional instances have a cumulative effect.",
        resourceEffects: [
          { resource: "health", amountPerStack: 1 },
          { resource: "mana", amountPerStack: 10 },
          { resource: "stamina", amountPerStack: 20 }
        ]
      },
      resistant: {
        name: "Resistant",
        description: "Resistance to afflictions is increased. Additional instances have a cumulative effect. Resistant stacks are tracked here; automatic affliction resistance checks and [Vulnerability] cancellation are not implemented yet.",
      },
      "lotus redoubt": {
        name: "Lotus Redoubt",
        description: "At the end of each turn, recover 15 health, 25 mana and 50 stamina.",
        resourceEffects: [
          { resource: "health", amountPerStack: 15 },
          { resource: "mana", amountPerStack: 25 },
          { resource: "stamina", amountPerStack: 50 }
        ]
      },
      "echo-roar": {
        name: "Echo Roar",
        description: "Significantly increased Power, Speed and Spirit attributes.",
        statEffects: [{ stat: "physicalAttack", bonus: "1D12", perStack: true }, { stat: "damageResistance", bonus: "1D12", perStack: true }, { stat: "magic", bonus: "1D12", perStack: true }, { stat: "magicResistance", bonus: "+1D12", perStack: true }, { stat: "speed", bonus: "+12", perStack: true }, { stat: "reflexes", bonus: "+2", perStack: true }]
      },
      'subjugating toxin': {
        name: "Subjugating Toxin",
        description: "Anyone with this affliction has -1 reflexes, wears off after 1 turn.",
        statEffects: [{ stat: "reflexes", bonus: "-1", perStack: true }]
      },
      "succubus blessing": {
        name: "Succubus Blessing",
        description: "Applied when struck by a weapon imbued with the Enchantress' Amulet. This weapon inflicts lifesteal equal to half of the damage done after damage resistance rounded up."
      },
      "creeping death": {
        name: "Creeping Death",
        description: "Inflicts 1/s necrotic damage until the disease is cleansed. Additional instances have a cumulative effect."
      },
      "rigor mortis": {
        name: "Rigor Mortis",
        description: "Penalty to the [Speed] and [Recovery] attributes. Additional instances have a cumulative effect. Each time a new instance is inflicted, it deals 2 necrotic damage for each existing instance."
      },
      burning: {
        name: "Burning",
        description: "Takes 1D6 damage at the start of each turn."
      },
      "fountain of life": {
        name: "Fountain of Life",
        description: "At the end of each turn, recover 1 health and 1 mana.",
        resourceEffects: [
          { resource: "health", amountPerStack: 1 },
          { resource: "mana", amountPerStack: 1 }
        ]
      },
      retributive: {
        name: "Retributive",
        description: "Inflicts the damage that was done to the target back on the attacker."
      },
      "blessing of anticipation": {
        name: "Blessing of Anticipation",
        description: "Each stack absorbs 1 point of damage when health would be reduced. Consumed stacks are removed.",
      },
      immortality: {
        name: "Immortality",
        description: "Stamina, Mana and Health Regen.",
      },
      "burning eye of the sun": {
        name: "Burning Eye of the Sun",
        description: "Affliction that can be applied and absorbed by very few abilities/items. These items can be made",
      },
      "pale eye of the moon": {
        name: "Pale Eye of the Moon",
        description: "Affliction that can be applied and absorbed by very few abilities/items. These items can be made",
      },
      "bad karma": {
        name: "Bad Karma",
        description: "Suffer a 1D6 retributive, transcendent damage when making an attack or other offensive action against anyone without the [Karmic Sacrifice] boon. Additional instances have a cumulative effect.",
      },
      "good karma": {
        name: "Good Karma",
        description: "Damage from enemies with [Bad Karma] is reduced by 1. Stamina and Mana regeneration is increased by +1.",
      },
      "vibrant echo": {
        name: "Vibrant Echo",
        description: "Inflicts 1D8 resonating-force damage every turn. Additional instances have a cumulative effect.",
      },
      "karmic sacrifice": {
        name: "Karmic Sacrifice",
        description: "Gain health regeneration equal to 1 plus the amount of [Good Karma] stacks you have. This effect immediately ends if there aren't any enemies suffering from [Bad Karma] in the area.",
      },
      "agent of karma": {
        name: "Agent of Karma",
        description: "+1 to damage, damage resistance, magic and magic resistance for each stack you have.",
      },
      hellfire: {
        name: "Hellfire",
        description: "Takes 1D12 damage at the start of each turn.",
      },
      venom: {
        name: "Venom",
        description: "Takes 1D10 damage at the start of each turn.",
      },
    };

    
