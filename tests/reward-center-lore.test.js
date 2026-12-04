import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const capsuleUi = readFileSync(new URL("../js/ui/ScrapCapsules.js", import.meta.url), "utf8");
const indexHtml = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const serviceWorker = readFileSync(new URL("../sw.js", import.meta.url), "utf8");

const locales = ["en", "tr", "pt-BR", "es", "ru", "id", "de", "fr", "ja"];

test("TAVIRO capsule origin lore is present in every supported locale", () => {
  const entries = [...capsuleUi.matchAll(/loreTitle:"([^"]+)",loreCopy:"([^"]+)"/g)];
  assert.equal(entries.length, locales.length, "each supported locale must define a lore title and narrative");
  for (const [, title, description] of entries) {
    assert.ok(title.trim().length >= 4, "lore title must not be empty");
    assert.ok(description.trim().length >= 30, "lore narrative must contain meaningful copy");
  }
  assert.match(capsuleUi, /set\("reward-center-lore-title",c\.loreTitle\)/);
  assert.match(capsuleUi, /set\("reward-center-lore-copy",c\.loreCopy\)/);
});

test("Reward Center contains accessible lore targets and offline cache is versioned", () => {
  assert.match(indexHtml, /id="reward-center-lore-title"/);
  assert.match(indexHtml, /id="reward-center-lore-copy"/);
  assert.match(serviceWorker, /CACHE_PREFIX \+ "v31"/);
  assert.match(serviceWorker, /\.\/js\/systems\/CosmeticLocale\.js/);
  assert.match(serviceWorker, /\.\/js\/ui\/ScrapCapsules\.js/);
});
