    function toggleEquipment(itemId) {
      const character = getSelectedCharacter();
      const item = (character.equipment || []).find((entry) => entry.id === itemId);
      if (!item) return;
      const progress = state.characters[character.id];
      progress.equippedEquipment ??= [];
      const isEquipped = progress.equippedEquipment.includes(item.id);
      progress.equippedEquipment = isEquipped
        ? progress.equippedEquipment.filter((equippedId) => equippedId !== item.id)
        : [...progress.equippedEquipment, item.id];
      saveCampaign();
      render();
      notify(`${item.name} ${isEquipped ? "unequipped" : "equipped"}.`);
    }

    function getWeaponImbuementSource(character, sourceItemId) {
      return [...(character.equipment || []), ...(character.inventory || [])]
        .find((item) => item.id === sourceItemId && isValidWeaponImbuementConfiguration(item));
    }

    function getWeaponImbuements(character, weaponId = null) {
      const entries = state.characters[character.id].weaponImbuements || [];
      return weaponId
        ? entries.filter((entry) => entry.weaponId === weaponId)
        : entries;
    }

    function getSourceWeaponImbuements(sourceCharacterId, sourceItemId) {
      return CHARACTERS.flatMap((weaponOwner) =>
        getWeaponImbuements(weaponOwner)
          .filter((entry) =>
            (entry.sourceCharacterId || weaponOwner.id) === sourceCharacterId &&
            entry.sourceItemId === sourceItemId
          )
          .map((entry) => ({ ...entry, weaponOwnerId: weaponOwner.id }))
      );
    }

    function weaponImbuementId(sourceCharacterId, sourceItemId, weaponOwnerId, weaponId) {
      return JSON.stringify([sourceCharacterId, sourceItemId, weaponOwnerId, weaponId]);
    }

    function weaponAfflictionConfigurations(character, weapon) {
      const nativeEffects = (weapon.afflictionEffects || []).map((effect) => ({
        effect,
        sourceId: weapon.id,
        sourceName: weapon.name
      }));
      const imbuedEffects = getWeaponImbuements(character, weapon.id).flatMap((imbuement) => {
        const sourceCharacter = characterById(imbuement.sourceCharacterId || character.id);
        const source = sourceCharacter && getWeaponImbuementSource(sourceCharacter, imbuement.sourceItemId);
        return (source?.weaponImbuement.afflictionEffects || []).map((effect) => ({
          effect: { ...effect, id: `${imbuement.id}:${effect.id}` },
          sourceId: imbuement.id,
          sourceName: `${weapon.name} imbued with ${source.name} (${sourceCharacter.name})`
        }));
      });
      return [...nativeEffects, ...imbuedEffects];
    }

    function weaponAlreadyHasImbuementEffect(character, weapon, source) {
      const currentEffects = weaponAfflictionConfigurations(character, weapon);
      return source.weaponImbuement.afflictionEffects.some((newEffect) =>
        currentEffects.some(({ effect }) => {
          const sameAffliction = effect.afflictionId === newEffect.afflictionId;
          const overlapsTarget = effect.target === newEffect.target ||
            effect.target === "wielder-and-selected" ||
            newEffect.target === "wielder-and-selected";
          return sameAffliction && overlapsTarget;
        })
      );
    }

    function applyWeaponImbuement(sourceItemId, weaponOwnerId, weaponId) {
      const sourceCharacter = getSelectedCharacter();
      const source = getWeaponImbuementSource(sourceCharacter, sourceItemId);
      if (!source) {
        notify("This item has no valid weapon imbuement configured.");
        return;
      }
      const weaponOwner = characterById(weaponOwnerId);
      const weapon = weaponOwner?.equipment?.find((item) => item.id === weaponId && item.type === "weapon");
      if (!weapon) {
        notify("Choose a weapon configured for a party member.");
        return;
      }
      if (
        source.weaponImbuement.requiresEquipped === true &&
        !state.characters[sourceCharacter.id].equippedEquipment?.includes(source.id)
      ) {
        notify(`Equip ${source.name} before using it to imbue a weapon.`);
        return;
      }

      const entries = getWeaponImbuements(weaponOwner);
      if (entries.some((entry) =>
        (entry.sourceCharacterId || weaponOwner.id) === sourceCharacter.id &&
        entry.sourceItemId === source.id &&
        entry.weaponId === weapon.id
      )) {
        notify(`${weapon.name} already has an imbuement from ${source.name}.`);
        return;
      }
      if (weaponAlreadyHasImbuementEffect(weaponOwner, weapon, source)) {
        notify(`${weapon.name} already applies the same affliction to that target.`);
        return;
      }
      const maximum = source.weaponImbuement.maxWeapons;
      const sourceCount = getSourceWeaponImbuements(sourceCharacter.id, source.id).length;
      if (maximum !== undefined && sourceCount >= maximum) {
        notify(`${source.name} can imbue up to ${maximum} weapons.`);
        return;
      }

      const imbuementId = weaponImbuementId(sourceCharacter.id, source.id, weaponOwner.id, weapon.id);
      state.characters[weaponOwner.id].weaponImbuements.push({
        id: imbuementId,
        sourceCharacterId: sourceCharacter.id,
        sourceItemId: source.id,
        weaponId: weapon.id
      });
      saveCampaign();
      render();
      notify(`${weaponOwner.name}'s ${weapon.name} is now imbued with ${source.name}.`);
    }

    function removeWeaponImbuement(imbuementId) {
      const character = getSelectedCharacter();
      const progress = state.characters[character.id];
      const imbuement = (progress.weaponImbuements || []).find((entry) => entry.id === imbuementId);
      if (!imbuement) return;
      const weapon = (character.equipment || []).find((item) => item.id === imbuement.weaponId);
      const sourceCharacter = characterById(imbuement.sourceCharacterId || character.id);
      const source = sourceCharacter && getWeaponImbuementSource(sourceCharacter, imbuement.sourceItemId);
      progress.weaponImbuements = progress.weaponImbuements.filter((entry) => entry.id !== imbuementId);
      saveCampaign();
      render();
      notify(`Removed ${source?.name || "the imbuement"} from ${weapon?.name || "the weapon"}.`);
    }