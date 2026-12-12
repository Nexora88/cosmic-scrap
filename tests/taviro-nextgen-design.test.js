import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const html = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
const design = fs.readFileSync(new URL("../css/taviro-nextgen.css", import.meta.url), "utf8");

test("TAVIRO Next design layer loads after every legacy stylesheet", () => {
  const links = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map(match => match[1]);
  assert.ok(links.includes("css/taviro-nextgen.css"), "next-generation design layer must be linked");
  assert.equal(links.at(-1), "css/taviro-nextgen.css", "new design layer must override legacy presentation consistently");
});

test("shared visual system covers every primary game surface", () => {
  for (const selector of [
    "#panel", ".hud", ".reward-center-panel", ".skin-shop-panel", ".online-panel",
    ".account-panel", ".settings-options", ".upgrade-card", ".run-stat", ".cinematic-intro"
  ]) assert.ok(design.includes(selector), "missing design coverage for " + selector);
  assert.match(design, /--tn-surface/);
  assert.match(design, /--tn-border/);
});

test("mobile, landscape and reduced-motion presentation are included", () => {
  assert.match(design, /@media\s*\(max-width:\s*700px\)/);
  assert.match(design, /@media\s*\(orientation:\s*landscape\)/);
  assert.match(design, /prefers-reduced-motion:\s*reduce/);
  assert.match(design, /\[hidden\]\s*\{display:none!important\}/);
});
