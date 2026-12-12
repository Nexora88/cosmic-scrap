import test from "node:test";
import assert from "node:assert/strict";
import { COSMETIC_REWARDS } from "../js/systems/CosmeticCatalog.js";
import { COSMETIC_LOCALES, COSMETIC_NAME_WORDS, localizeCosmetic } from "../js/systems/CosmeticLocale.js";

test("all 166 cosmetics have a localized name, type and meaningful description in all nine locales", () => {
  assert.equal(COSMETIC_REWARDS.length, 166);
  assert.deepEqual(COSMETIC_LOCALES, ["en", "tr", "pt-BR", "es", "ru", "id", "de", "fr", "ja"]);
  for (const locale of COSMETIC_LOCALES) {
    for (const reward of COSMETIC_REWARDS) {
      const copy = localizeCosmetic(reward, locale);
      assert.ok(copy.name && copy.name.trim(), locale + " missing name for " + reward.id);
      assert.ok(copy.typeLabel && copy.typeLabel.trim(), locale + " missing type for " + reward.id);
      assert.ok(copy.description && copy.description.trim().length >= 12, locale + " missing description for " + reward.id);
      assert.ok(copy.description.includes(copy.name), locale + " description is not item-specific for " + reward.id);
      assert.ok(copy.rarityLabel && copy.rarityLabel.trim(), locale + " missing rarity for " + reward.id);
      if (locale !== "en") {
        if (reward.type === "flag") assert.notEqual(copy.name, reward.name, locale + " English fallback for " + reward.id);
        if (reward.type !== "flag") {
          const sourceWords = (reward.id === "anatolian-fire" ? ["Anatolian", "Flame"] : reward.name.split(/\s+/)).filter(word => word !== "TAVIRO");
          for (const word of sourceWords) assert.ok(COSMETIC_NAME_WORDS[locale]?.[word], locale + " missing translated name token " + word + " in " + reward.id);
        }
      }
    }
  }
});

test("every catalogue cosmetic type has localized description copy", () => {
  const types = [...new Set(COSMETIC_REWARDS.map(reward => reward.type))];
  assert.deepEqual(types.sort(), ["aura", "badge", "banner", "color", "flag", "ship", "symbol", "trail"]);
  for (const locale of COSMETIC_LOCALES) {
    for (const type of types) {
      const sample = COSMETIC_REWARDS.find(reward => reward.type === type);
      const copy = localizeCosmetic(sample, locale);
      assert.ok(copy.typeLabel.length > 0);
      assert.ok(copy.description.length > 12);
    }
  }
});
