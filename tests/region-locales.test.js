import test from "node:test";
import assert from "node:assert/strict";
import {REGIONS} from "../js/systems/Regions.js";
const locales=["en","tr","pt-BR","es","ru","id","de","fr","ja"];
test("every playable region has localized names and discovery hints in all nine languages",()=>{
 assert.equal(REGIONS.length,7);
 for(const region of REGIONS)for(const locale of locales){
  assert.ok(region.name[locale]?.trim(),locale+" missing region name for "+region.id);
  assert.ok(region.hint[locale]?.trim(),locale+" missing region hint for "+region.id);
  if(locale!=="en")assert.notEqual(region.name[locale],region.name.en,locale+" falls back to English for "+region.id);
 }
});
