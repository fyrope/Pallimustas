    function getEnhancedAbilityCooldown(character, ability, configuration, cooldown) {
      if (!Number.isSafeInteger(cooldown) || cooldown < 0) return cooldown;

      const enhancements = configuration.enhancements || ability.enhancements || [];
      if (!Array.isArray(enhancements)) {
        console.error(`Invalid enhancements configured for ${ability.name}.`, enhancements);
        return cooldown;
      }

      const enhancementReduction = enhancements.reduce((total, enhancement) => {
        const amount = enhancement?.cooldownReduction;
        return total + (Number.isSafeInteger(amount) && amount > 0 ? amount : 0);
      }, 0);
      let reduction = 0;

      if (enhancementReduction > 0) {
        let isEnhanced = false;

        for (const enhancerCharacter of CHARACTERS) {
          for (const enhancer of allCharacterAbilities(enhancerCharacter)) {
            for (const enhancerConfiguration of [enhancer, ...(enhancer.variants || [])]) {
              const rule = enhancerConfiguration.enhancement;

              if (
                !enhancerConfiguration.tags?.includes("enhancement") ||
                !isPassiveConfiguration(enhancerConfiguration)
              ) continue;

              const validRule = rule &&
                ["self", "others", "party", "tagged", "self-and-tagged"].includes(rule.target) &&
                Array.isArray(rule.targetTags) &&
                rule.targetTags.length > 0 &&
                rule.targetTags.every((tag) => typeof tag === "string" && tag.trim()) &&
                (!["tagged", "self-and-tagged"].includes(rule.target) ||
                  (Array.isArray(rule.tags) && rule.tags.length > 0 &&
                    rule.tags.every((tag) => typeof tag === "string" && tag.trim())));

              if (!validRule) {
                console.error(`Invalid enhancement configuration for ${enhancer.name}.`, rule);
                continue;
              }

              if (
                abilityHasAnyTag(ability, rule.targetTags, configuration) &&
                statEffectTargets(rule, enhancerCharacter).includes(character.id)
              ) {
                isEnhanced = true;
              }
            }
          }
        }

        if (isEnhanced) reduction += enhancementReduction;
      }

      const progress = state.characters?.[character.id];
      const equippedItemIds = new Set(progress?.equippedEquipment || []);
      for (const item of character.equipment || []) {
        if (!equippedItemIds.has(item.id) || !Array.isArray(item.cooldownEffects)) continue;
        for (const effect of item.cooldownEffects) {
          const validEffect = effect &&
            Number.isSafeInteger(effect.amount) &&
            effect.amount > 0 &&
            Array.isArray(effect.abilityTags) &&
            effect.abilityTags.length > 0 &&
            effect.abilityTags.every((tag) => typeof tag === "string" && tag.trim());
          if (!validEffect) {
            console.error(`Invalid cooldown effect configured for ${item.name}.`, effect);
            continue;
          }
          if (abilityHasAnyTag(ability, effect.abilityTags, configuration)) {
            reduction += effect.amount;
          }
        }
      }

      return Math.max(0, cooldown - reduction);
    }
