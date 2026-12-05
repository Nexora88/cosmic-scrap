import test from "node:test";
import assert from "node:assert/strict";
import {VIBRATION_COPY,getVibrationCopy} from "../js/systems/VibrationLocale.js";
const locales=["en","tr","pt-BR","es","ru","id","de","fr","ja"];
test("vibration settings and diagnostic messages are localized in all nine languages",()=>{
 assert.deepEqual(Object.keys(VIBRATION_COPY),locales);
 for(const locale of locales){
  const copy=getVibrationCopy(locale);
  for(const key of ["label","hint","test","off","unsupported","sent","blocked"])assert.ok(copy[key]?.trim(),locale+" missing "+key);
  if(locale!=="en"&&!["de","fr"].includes(locale))assert.notEqual(copy.label,VIBRATION_COPY.en.label);
 }
});
test("unknown locales safely fall back to English",()=>assert.equal(getVibrationCopy("xx").label,"Vibration"));
