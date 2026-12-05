import {translateText} from "../language.js";
import {Player} from "../entities/Player.js";
import {XPOrb} from "../entities/XPOrb.js";
import {Particle} from "../entities/Particle.js";
import {Enemy} from "../entities/Enemy.js";
import {Projectile} from "../entities/Projectile.js";
import {SpawnSystem} from "../systems/SpawnSystem.js";
import {CombatSystem} from "../systems/CombatSystem.js";
import {ComboSystem} from "../systems/ComboSystem.js";
import {ScoreSystem} from "../systems/ScoreSystem.js";
import {rand} from "../utils/MathUtils.js";
import {xpNeededForLevel,damageScaleAt,bossIntervalAfterDefeat} from "../systems/Balance.js";
import {isBossType,bossTypeForCycle,createRiftEvent,riftEventDamageAt} from "../systems/Encounters.js";
import {getRegion} from "../systems/Regions.js";
import {applyLoadout} from "../systems/Loadouts.js";
import {isFlagUnlocked,isSkinUnlocked} from "../systems/RegionProgress.js";
import {drawRegionBackdrop} from "../systems/RegionBackdrop.js";
import {createSectorTransition,advanceSectorTransition} from "../systems/SectorTransition.js";
class Pool{
 constructor(make,max=900){this.make=make;this.max=max;this.items=[]}
 take(...a){const x=this.items.pop();return x?x.reset(...a):this.make(...a)}
 put(x){if(this.items.length<this.max)this.items.push(x)}
}
export class Game{
 constructor(canvas,input,profile,callbacks){this.canvas=canvas;this.effectsMode=(()=>{try{return localStorage.getItem("cosmic-scrap-effects-mode")||"auto"}catch{return"auto"}})();const hardwareLowEnd=(navigator.hardwareConcurrency||8)<=4||(typeof navigator.deviceMemory==="number"&&navigator.deviceMemory<=4);this.lowEnd=this.effectsMode==="reduced"||(this.effectsMode==="auto"&&hardwareLowEnd);this.screenShakeEnabled=(()=>{try{return localStorage.getItem("cosmic-scrap-screen-shake")!=="off"}catch{return true}})();this.ctx=canvas.getContext("2d");this.input=input;this.profile=profile;this.callbacks=callbacks;this.resize();this.reset()}
 resize(){const coarsePointer=typeof matchMedia==="function"&&matchMedia("(pointer: coarse)").matches;const dpr=Math.min(devicePixelRatio||1,this.lowEnd?1:coarsePointer?1.5:2);this.width=innerWidth;this.height=innerHeight;this.canvas.width=Math.floor(this.width*dpr);this.canvas.height=Math.floor(this.height*dpr);this.canvas.style.width=this.width+"px";this.canvas.style.height=this.height+"px";this.ctx.setTransform(dpr,0,0,dpr,0,0);if(this.player){this.player.x=Math.max(14,Math.min(Math.max(14,this.width-14),this.player.x));this.player.y=Math.max(65,Math.min(Math.max(65,this.height-48),this.player.y))}}
 noteFrameCost(milliseconds){
  this.frameCostEMA=this.frameCostEMA?this.frameCostEMA*.9+milliseconds*.1:milliseconds;
  if(this.frameCostEMA>12){this.frameCostHighFrames++;this.frameCostHealthyFrames=0}
  else if(this.frameCostEMA<8){this.frameCostHealthyFrames++;this.frameCostHighFrames=0}
  else{this.frameCostHighFrames=0;this.frameCostHealthyFrames=0}
  if(!this.lowEnd&&this.frameCostHighFrames>=45){this.adaptiveEffects=true;this.frameCostHighFrames=0}
  if(this.adaptiveEffects&&this.frameCostHealthyFrames>=240){this.adaptiveEffects=false;this.frameCostHealthyFrames=0}
 }
 setReducedEffects(enabled){
  const hardwareLow=(navigator.hardwareConcurrency||8)<=4||(typeof navigator.deviceMemory==="number"&&navigator.deviceMemory<=4);
  this.lowEnd=Boolean(enabled)||(this.effectsMode==="auto"&&hardwareLow);
  this.maxEnemies=this.lowEnd?140:220;
  this.maxProjectiles=this.lowEnd?240:420;
  this.maxEnemyProjectiles=this.lowEnd?72:140;
  this.maxParticles=this.lowEnd?110:220;
  if(this.enemies.length>this.maxEnemies)this.enemies.length=this.maxEnemies;
  if(this.projectiles.length>this.maxProjectiles)this.projectiles.length=this.maxProjectiles;
  if(this.enemyProjectiles.length>this.maxEnemyProjectiles)this.enemyProjectiles.length=this.maxEnemyProjectiles;
  if(this.particles.length>this.maxParticles)this.particles.length=this.maxParticles;
  this.adaptiveEffects=this.lowEnd;
 }
 reset(){
  this.reducedFlash=localStorage.getItem("cosmic-scrap-reduced-flash")==="on";const savedSkin=localStorage.getItem("cosmic-scrap-skin")||"blue";this.skin=isSkinUnlocked(this.profile,savedSkin)?savedSkin:"blue";const savedFlag=this.profile.selectedFlag||localStorage.getItem("cosmic-scrap-flag")||"🇹🇷";this.flag=isFlagUnlocked(this.profile,savedFlag)?savedFlag:"🇹🇷";this.contract=this.callbacks.getContract?.()||null;this.contractProgress=0;this.contractComplete=false;this.elapsed=0;this.region=getRegion(0,0);this.regionIndex=0;this.regionTransition=null;this.capturedRegions=new Set(Array.isArray(this.profile.capturedRegions)?this.profile.capturedRegions:[]);this.meteors=[];this.meteorClock=0;this.level=1;this.xp=0;this.xpNext=xpNeededForLevel(1);this.kills=0;this.bossesDefeated=0;this.scrapCollected=0;this.score=0;this.maxCombo=0;this.stormKills=0;this.stormActive=false;this.stormClock=0;
  this.stars=Array.from({length:this.lowEnd?64:112},()=>({x:Math.random()*this.width,y:Math.random()*this.height,size:Math.random()>.88?1.6:.8,alpha:.12+Math.random()*.38,phase:Math.random()*Math.PI*2,rate:.35+Math.random()*1.2}));this.enemies=[];this.projectiles=[];this.enemyProjectiles=[];this.orbs=[];this.particles=[];this.maxEnemies=this.lowEnd?140:220;this.maxProjectiles=this.lowEnd?240:420;this.maxEnemyProjectiles=this.lowEnd?72:140;this.maxParticles=this.lowEnd?110:220;
  this.enemyPool=new Pool((...a)=>new Enemy(...a),600);this.projectilePool=new Pool((...a)=>new Projectile(...a),900);this.particlePool=new Pool((...a)=>new Particle(...a),600);this.orbPool=new Pool((...a)=>new XPOrb(...a),800);
  this.spawn=new SpawnSystem();this.combat=new CombatSystem();this.combo=new ComboSystem();this.cosmetics={trail:localStorage.getItem("cosmic-scrap-equipped-trail")||"",projectile:localStorage.getItem("cosmic-scrap-equipped-projectile")||"",ship:localStorage.getItem("cosmic-scrap-equipped-ship")||"",flag:localStorage.getItem("cosmic-scrap-flag")||"",banner:localStorage.getItem("cosmic-scrap-equipped-banner")||"",color:localStorage.getItem("cosmic-scrap-equipped-color")||"",symbol:localStorage.getItem("cosmic-scrap-equipped-symbol")||"",aura:localStorage.getItem("cosmic-scrap-equipped-aura")||"",badge:localStorage.getItem("cosmic-scrap-equipped-badge")||""};this.player=new Player(this.width/2,this.height/2,this.profile.meta);this.player.flag=this.cosmetics.flag||this.flag;this.player.cosmetics=this.cosmetics;this.player.lowEnd=this.lowEnd;
  const loadout=(()=>{try{return localStorage.getItem("cosmic-scrap-loadout")||"pulse"}catch{return"pulse"}})();
  this.loadout=applyLoadout(this.player,loadout);
  const loadoutMessageKeys={pulse:"PULSE · BALANCED STRIKER",orbit:"ORBIT · GUARDIAN / TWO SHARDS + ARMORED CORE",chain:"CHAIN · ARC HUNTER / CRITICAL LIGHTNING"};
  this.callbacks.toast?.(translateText(loadoutMessageKeys[this.loadout]));
  this.running=true;this.levelUpPending=false;this.danger=0;this._stormWasActive=false;this.lightning=[];this.shockwaves=[];this.shake=0;this.dangerDamageTimer=0;this.trailVisualTimer=0;this.novaFlash=0;this.novaRadius=0;this.target=null;this.hitFlash=0;this.deathContext=null;this.nextBossAt=78;this.bossWarningTimer=0;this.bossWarningShown=false;this.bossActive=false;this.bossCycle=0;this.bossCelebration=0;this.bossCelebrationType="boss";this.bossKillGrace=0;this.nextRiftAt=205;this.riftEvent=null;this.raidEvent=null;this.nextRaidAt=145;this.raidSequence=0;this.riftDamageTimer=0;this.riftEventCount=0;this.riftEchoActive=false;this.lowHealthClock=0;this.damageQuietTime=0;this.regenClock=0;this.pendingContractVictory=false;this._pendingDeathReason=null;this._updating=false;this._bossesDefeatedAtFrameStart=0;this.frameCostEMA=0;this.frameCostHighFrames=0;this.frameCostHealthyFrames=0;this.adaptiveEffects=false;
 }
 update(dt){
  if(!this.running||this.levelUpPending)return;
  this._updating=true;this._bossesDefeatedAtFrameStart=this.bossesDefeated;this._pendingDeathReason=null;
  this.elapsed+=dt;this.stormClock+=dt;const nextRegion=getRegion(this.elapsed,this.bossesDefeated);if((nextRegion.id!==this.region.id||nextRegion.galaxy!==this.region.galaxy)&&!this.regionTransition){const galaxyChanged=nextRegion.galaxy!==this.region.galaxy;this.region=nextRegion;this.regionIndex=nextRegion.sector-1;this.regionTransition=createSectorTransition(nextRegion,galaxyChanged);this.meteors=[];this.meteorClock=0;this.enemyProjectiles.length=0;this.shockwaves.push({x:this.width/2,y:this.height/2,r:12,max:Math.max(this.width,this.height)*.9,life:.95,maxLife:.95,color:nextRegion.accent||"#40cfff"});this.shake=Math.max(this.shake,this.lowEnd?3:7);this.callbacks.toast(translateText("GALAXY")+" "+nextRegion.galaxy+" · "+translateText("SECTOR")+" "+nextRegion.sector);if(galaxyChanged)this.callbacks.audio?.galaxyDiscovery?.();else this.callbacks.audio?.sectorUnlock?.();this.callbacks.audio?.setRegion?.(nextRegion.id);}if(this.regionTransition){const transition=advanceSectorTransition(this.regionTransition,dt);this.meteorClock-=dt;if(this.meteorClock<=0){this.meteorClock=this.lowEnd ? .42 : .27;const x=rand(12,Math.max(13,this.width-12));this.meteors.push({x,y:-18,vx:rand(-105,105),vy:rand(430,590),life:2.5,damage:58,radius:8})}for(const meteor of this.meteors){meteor.x+=meteor.vx*dt;meteor.y+=meteor.vy*dt;meteor.life-=dt;const meteorDamageWindow=!this.regionTransition.isGalaxyTransition||this.regionTransition.timer>this.regionTransition.duration-3.6;for(const enemy of this.enemies){if(!meteorDamageWindow||enemy.dead)continue;if(Math.hypot(enemy.x-meteor.x,enemy.y-meteor.y)<enemy.size+meteor.radius){enemy.health-=meteor.damage;meteor.life=0;if(enemy.health<=0){enemy.dead=true;this.onKill(enemy)}break}}}this.meteors=this.meteors.filter(m=>m.life>0&&m.y<this.height+40);if(transition.pulse){this.shockwaves.push({x:rand(this.width*.18,this.width*.82),y:rand(this.height*.18,this.height*.82),r:5,max:rand(95,190),life:.48,maxLife:.48,color:nextRegion.accent||"#40cfff"});if(this.shockwaves.length>(this.lowEnd?24:48))this.shockwaves.shift()}if(transition.done){this.regionTransition=null;this.meteors.length=0;this.shockwaves.push({x:this.width/2,y:this.height/2,r:8,max:Math.max(this.width,this.height)*.72,life:.8,maxLife:.8,color:nextRegion.accent||"#40cfff"});const lang=(()=>{try{return localStorage.getItem("cosmic-scrap-language")||"en"}catch{return"en"}})();this.callbacks.toast(translateText("NEW SECTOR: ")+(nextRegion.name[lang]||nextRegion.name.en));this.orbs.push(this.orbPool.take(this.player.x+rand(-34,34),this.player.y+rand(-26,26),24));this.orbs.push(this.orbPool.take(this.player.x+rand(-42,42),this.player.y+rand(-32,32),30));this.orbs.push(this.orbPool.take(this.player.x+rand(-50,50),this.player.y+rand(-38,38),36));}}this.bossCelebration=Math.max(0,this.bossCelebration-dt);this.bossKillGrace=Math.max(0,this.bossKillGrace-dt);const stormInterval=Math.max(48,88-this.elapsed/115);const stormDuration=Math.min(34,18+this.elapsed/145);this.stormActive=this.elapsed>150&&(this.stormClock%stormInterval)<stormDuration;
  if(!this.bossActive&&!this.raidEvent&&!this.bossWarningShown&&this.elapsed>=this.nextBossAt-4){this.bossWarningShown=true;this.bossWarningTimer=4;this.callbacks.audio?.bossWarning?.();this.callbacks.toast(translateText("RED ALERT · ELITE SIGNATURE INBOUND"));}
  if(this.bossWarningTimer>0){this.bossWarningTimer-=dt;if(this.bossWarningTimer<=0&&!this.bossActive){const edge=Math.floor(Math.random()*4),margin=28,a=rand(0,Math.PI*2),bx=edge===0?margin:edge===1?this.width-margin:rand(margin,Math.max(margin+1,this.width-margin)),by=edge===2?this.height-margin:edge===3?Math.max(72,margin):rand(Math.max(72,margin),Math.max(73,this.height-52)),bossType=bossTypeForCycle(this.bossCycle++);const boss=this.enemyPool.take(bx,by,bossType,this.elapsed);boss.maxHealth*=1+Math.min(18,this.bossesDefeated*.24)+Math.max(0,this.elapsed-300)/900;boss.health=boss.maxHealth;boss.damage*=1+Math.min(3.5,this.bossesDefeated*.085)+Math.max(0,this.elapsed-360)/1800;this.enemies.push(boss);const escortTypes=this.elapsed>180?["shooter","charger","tankPlus","sniper","prism","shooter"]:["shooter","charger","tank","shooter","normal","fast"];const escortCount=bossType==="riftweaver"?5:bossType==="voidcolossus"?7:6;for(let i=0;i<escortCount&&this.enemies.length<this.maxEnemies;i++){const angle=a+Math.PI+(i-(escortCount-1)/2)*.28,escortType=escortTypes[i%escortTypes.length];this.enemies.push(this.enemyPool.take(this.player.x+Math.cos(angle)*Math.max(this.width,this.height)*.39,this.player.y+Math.sin(angle)*Math.max(this.width,this.height)*.39,escortType,this.elapsed))}this.bossActive=true;this.shake=Math.max(this.shake,5);this.callbacks.audio?.bossSpawn?.();const bossMessageKey=bossType==="riftweaver"?"BOSS WARNING · RIFT WEAVER":bossType==="starbreaker"?"BOSS WARNING · STARBREAKER":"BOSS WARNING · DEFAULT";this.callbacks.toast(translateText(bossMessageKey));this.nextBossAt=this.elapsed+Math.max(92,116-this.elapsed*.035);}}
  if(!this.riftEvent&&!this.raidEvent&&!this.bossActive&&this.bossWarningTimer<=0&&this.elapsed>=this.nextRiftAt){this.riftEvent=createRiftEvent(this.width,this.height);this.callbacks.toast(translateText("RIFT SURGE DETECTED"));this.callbacks.audio?.riftWarning?.()}
  if(this.riftEvent){const event=this.riftEvent;event.timer-=dt;if(event.state==="warning"&&event.timer<=0){event.state="active";event.timer=event.duration;this.riftDamageTimer=0;this.callbacks.toast(translateText("RIFT ZONES LIVE"));this.callbacks.audio?.riftOpen?.()}else if(event.state==="active"){this.riftDamageTimer-=dt;if(this.riftDamageTimer<=0){this.riftDamageTimer=1.05;for(const enemy of this.enemies){if(enemy.dead||!riftEventDamageAt(enemy.x,enemy.y,event))continue;enemy.health-=32;if(enemy.health<=0){enemy.dead=true;this.onKill(enemy)}}}if(event.timer<=0){const reward=event.fields[this.riftEventCount%event.fields.length];this.riftEventCount++;this.orbs.push(this.orbPool.take(reward.x,reward.y,42));this.riftEvent=null;this.nextRiftAt=this.elapsed+190;this.callbacks.toast(translateText("RIFT SEALED"));this.callbacks.audio?.riftSeal?.()}}}
  if(!this.raidEvent&&this.elapsed>=this.nextRaidAt&&!this.bossActive&&this.bossWarningTimer<=0&&!this.regionTransition&&!this.riftEvent){
   this.raidEvent={id:++this.raidSequence,state:"warning",timer:2.6,wave:0,remaining:0};
   this.callbacks.toast(translateText("GALAXY RAID · GET READY"));this.callbacks.audio?.raidWarning?.();this.shockwaves.push({x:this.width/2,y:this.height*.28,r:8,max:Math.min(this.width,this.height)*.62,life:.72,maxLife:.72,color:"#ffb347"});
  }
  if(this.raidEvent&&(this.raidEvent.state==="warning"||this.raidEvent.state==="intermission")){
   this.raidEvent.timer-=dt;
   if(this.raidEvent.timer<=0)this.startRaidWave();
  }
  this.lowHealthClock-=dt;if(this.player.health>0&&this.player.health/this.player.maxHealth<=.3&&this.lowHealthClock<=0){this.lowHealthClock=1.1;this.callbacks.audio?.lowHealth?.();}
  this.novaFlash=Math.max(0,this.novaFlash-dt);this.hitFlash=Math.max(0,this.hitFlash-dt);this.shake=Math.max(0,this.shake-dt*22);
  this.lightning=this.lightning.filter(v=>(v.life-=dt)>0);this.shockwaves=this.shockwaves.filter(w=>(w.life-=dt)>0);
  const pDanger=this.player;const outside=this.danger>0&&(pDanger.x<this.danger||pDanger.x>this.width-this.danger||pDanger.y<this.danger||pDanger.y>this.height-this.danger);
  if(outside&&this.bossKillGrace<=0){this.dangerDamageTimer-=dt;if(this.dangerDamageTimer<=0){this.dangerDamageTimer=.72;if(pDanger.takeDamage(5)){this.callbacks.audio?.damage();this.endRun("danger-zone")}else{this.hitFlash=Math.max(this.hitFlash,.18);this.callbacks.audio?.damage()}}}else this.dangerDamageTimer=0;
  if(this.stormActive&&!this._stormWasActive)this.callbacks.audio?.storm();
  if(!this.stormActive&&this._stormWasActive)this.callbacks.audio?.stormEnd?.();
  this._stormWasActive=this.stormActive;this.danger=0;
  const previousHealth=this.player.health,previousX=this.player.x,previousY=this.player.y;this.player.update(dt,this.input,this.width,this.height);if(this.player.health<previousHealth)this.damageQuietTime=0;else this.damageQuietTime+=dt;if(this.damageQuietTime>=5&&this.player.health<this.player.maxHealth){this.regenClock+=dt;if(this.regenClock>=.5){this.player.health=Math.min(this.player.maxHealth,this.player.health+1);this.regenClock=0}}else this.regenClock=0;
  this.trailVisualTimer-=dt;if(this.player.trailDamage&&this.trailVisualTimer<=0&&(Math.abs(this.player.x-previousX)+Math.abs(this.player.y-previousY)>.5)){this.trailVisualTimer=.045;for(let i=0;i<2&&this.particles.length<this.maxParticles;i++)this.particles.push(this.particlePool.take(previousX,previousY,"#42d8ff"))}
  if(!this.regionTransition)this.spawn.update(dt,this);this.combat.update(dt,this);
  if(this._pendingDeathReason){const reason=this._pendingDeathReason;this._pendingDeathReason=null;if(this.bossesDefeated>this._bossesDefeatedAtFrameStart){this.player.health=Math.max(1,this.player.health);this.player.invuln=Math.max(this.player.invuln,1);this.bossKillGrace=Math.max(this.bossKillGrace,2.25);this.enemyProjectiles.length=0;this.callbacks.toast(translateText("BOSS DEFEATED - RUN CONTINUES"))}else{this._updating=false;this._finishRun(reason);return}}
  if(!this.running){this._updating=false;return}this.combo.update(dt);
  this.orbs=this.orbs.filter(o=>{o.update(dt,this.player);if(!o.dead)return true;this.xp+=o.value*2;this.scrapCollected+=o.value;this.trackContract("scrap",o.value);this.callbacks.toast("+"+o.value+" "+translateText("COSMIC SCRAP"));this.orbPool.put(o);return false});
  this.particles=this.particles.filter(p=>{p.update(dt);if(p.life>0)return true;this.particlePool.put(p);return false});
  if(this.xp>=this.xpNext){this.xp-=this.xpNext;this.level++;this.xpNext=xpNeededForLevel(this.level);this.levelUpPending=true;try{this.callbacks.levelUp()}catch(err){this.levelUpPending=false}}
  this.score=ScoreSystem.calculate(this);this._updating=false;
 }
 startRaidWave(){
  const raid=this.raidEvent;if(!raid)return;raid.wave++;raid.state="active";this.callbacks.audio?.raidWave?.();
  const available=this.maxEnemies-this.enemies.filter(enemy=>!enemy.dead).length;
  const count=Math.min(raid.wave+1,Math.max(0,available));
  if(!count){this.raidEvent=null;this.nextRaidAt=this.elapsed+45;return}
  const types=["normal","fast","charger","normal"];
  for(let i=0;i<count;i++){const angle=rand(0,Math.PI*2),distance=Math.max(this.width,this.height)*.46;const x=Math.max(18,Math.min(this.width-18,this.player.x+Math.cos(angle)*distance)),y=Math.max(72,Math.min(this.height-42,this.player.y+Math.sin(angle)*distance));const enemy=this.enemyPool.take(x,y,types[i%types.length],this.elapsed);enemy.raidEventId=raid.id;this.enemies.push(enemy);raid.remaining++;this.shockwaves.push({x,y,r:4,max:42,life:.38,maxLife:.38,color:"#ffb347"});}
  this.callbacks.toast(translateText("RAID · WAVE ")+raid.wave+"/3");
 }
 onKill(e,depth=0){
  if(!e||e._killProcessed)return;
  if(depth>12){e.dead=true;return}
  e._killProcessed=true;
  this.kills++;this.trackContract("kills",1);const mult=this.combo.kill();this.maxCombo=Math.max(this.maxCombo,this.combo.max);
  if(this.stormActive){this.stormKills++;this.trackContract("storm",1)}
  if(!isBossType(e.type))this.orbs.push(this.orbPool.take(e.x+rand(-6,6),e.y+rand(-6,6),e.xp));
  if(isBossType(e.type)){this.bossKillGrace=3.2;this.enemyProjectiles.length=0;this.bossesDefeated++;this.trackContract("boss",1);if(this.region?.id&&!this.capturedRegions.has(this.region.id)){this.capturedRegions.add(this.region.id);this.callbacks.regionCaptured?.(this.region.id)}this.callbacks.audio?.bossKill?.();this.bossCelebration=3.8;this.bossCelebrationType=e.type;this.callbacks.toast(translateText("BOSS DEFEATED - NEXT WAVE"));this.orbs.push(this.orbPool.take(e.x+rand(-12,12),e.y+rand(-12,12),Math.max(48,Math.round(e.xp*.42))));this.shake=Math.min(this.lowEnd?5:12,this.shake+5);this.novaFlash=Math.max(this.novaFlash,.3);this.bossActive=false;this.nextBossAt=this.elapsed+bossIntervalAfterDefeat(this.bossesDefeated);this.bossWarningShown=false;this.bossWarningTimer=0;for(const other of this.enemies){if(other===e||other.dead||isBossType(other.type))continue;if(Math.hypot(other.x-e.x,other.y-e.y)<220){other.health=Math.min(other.health,Math.max(1,other.maxHealth*.35));other.speed*=.72}}for(let i=0;i<22&&this.particles.length<this.maxParticles;i++)this.particles.push(this.particlePool.take(e.x,e.y,"#ff315e"));}
  if(this.raidEvent&&e.raidEventId===this.raidEvent.id){
   const raid=this.raidEvent;raid.remaining=Math.max(0,raid.remaining-1);
   if(raid.remaining===0){
    if(raid.wave<3){raid.state="intermission";raid.timer=1.15;}
    else{
     this.raidEvent=null;this.nextRaidAt=this.elapsed+180;
     this.orbs.push(this.orbPool.take(this.player.x+rand(-22,22),this.player.y+rand(-18,18),34));
     this.orbs.push(this.orbPool.take(this.player.x+rand(-28,28),this.player.y+rand(-22,22),34));
     this.callbacks.raidComplete?.();this.callbacks.audio?.raidComplete?.();this.shockwaves.push({x:this.player.x,y:this.player.y,r:10,max:Math.min(this.width,this.height)*.48,life:.8,maxLife:.8,color:"#8dffd2"});
     this.callbacks.toast(translateText("RAID COMPLETE · +1 RAID TOKEN"));
    }
   }
  }
  if(!this.riftEchoActive&&this.player.riftEcho>0&&this.kills%Math.max(4,10-this.player.riftEcho*2)===0){this.riftEchoActive=true;const radius=72+this.player.riftEcho*14,damage=22+this.player.riftEcho*18;this.shockwaves.push({x:e.x,y:e.y,r:5,max:radius*1.6,life:.42,maxLife:.42,color:"#b18cff"});this.callbacks.audio?.riftEcho?.();for(const other of this.enemies){if(other===e||other.dead||Math.hypot(other.x-e.x,other.y-e.y)>radius)continue;other.health-=damage;if(other.health<=0){other.dead=true;this.onKill(other,depth+1)}}this.riftEchoActive=false;}
  if(e.type==="spawner"){for(let i=0;i<3&&this.enemies.length<this.maxEnemies;i++)this.enemies.push(this.enemyPool.take(e.x+rand(-24,24),e.y+rand(-24,24),"swarm",this.elapsed));}
  if(e.type==="exploder"){const radius=82,damage=34*damageScaleAt(this.elapsed);this.shockwaves.push({x:e.x,y:e.y,r:5,max:radius,life:.3,maxLife:.3,color:"#ff6b35"});if(this.bossKillGrace<=0&&Math.hypot(this.player.x-e.x,this.player.y-e.y)<radius){const before=this.player.health;if(this.player.takeDamage(18*damageScaleAt(this.elapsed))){this.endRun("exploder-blast")}if(this.player.health<before){this.hitFlash=.35;this.callbacks.audio?.damage()}}for(const other of this.enemies){if(other===e||other.dead||Math.hypot(other.x-e.x,other.y-e.y)>radius)continue;other.health-=damage;if(other.health<=0){other.dead=true;this.onKill(other,depth+1)}}}
  const burstColor=e.type==="riftweaver"?"#c15cff":e.type==="boss"?"#ff315e":this.stormActive?"#ff416d":e.type==="tank"?"#ff9b63":"#ff4668";
  this.shockwaves.push({x:e.x,y:e.y,r:4,max:isBossType(e.type)?190:e.type==="tank"?54:32,life:isBossType(e.type)?.65:.28,maxLife:isBossType(e.type)?.65:.28,color:burstColor});if(this.shockwaves.length>(this.lowEnd?24:48))this.shockwaves.shift();
  this.shake=Math.min(this.lowEnd?5:12,this.shake+(isBossType(e.type)?6:e.type==="tank"?2.2:mult>=1.5?1.1:.25));this.callbacks.audio?.kill?.(mult,this.kills);
  for(let i=0;i<Math.min(isBossType(e.type)?38:e.type==="tank"?20:14,this.maxParticles-this.particles.length);i++)this.particles.push(this.particlePool.take(e.x,e.y,burstColor));
  if(this.player.explosionPower){const radius=48+this.player.explosionPower*13,damage=18+this.player.explosionPower*17;this.novaFlash=Math.max(this.novaFlash,.16);this.shockwaves.push({x:e.x,y:e.y,r:5,max:radius*1.8,life:.32,maxLife:.32,color:"#ff9d67"});if(this.shockwaves.length>(this.lowEnd?24:48))this.shockwaves.shift();this.shake=Math.min(this.lowEnd?4:9,this.shake+this.player.explosionPower*1.4);for(const other of this.enemies){if(other===e||other.dead||Math.hypot(other.x-e.x,other.y-e.y)>radius)continue;other.health-=damage;for(let i=0;i<2&&this.particles.length<this.maxParticles;i++)this.particles.push(this.particlePool.take(other.x,other.y,"#ff9d67"));if(other.health<=0){other.dead=true;this.onKill(other,depth+1)}}}
  if(mult>=1.5&&this.kills%8===0)this.callbacks.audio?.combo();
 }
 trackContract(metric,amount=1){if(!this.contract||this.contractComplete||this.contract.metric!==metric)return;this.contractProgress=Math.min(this.contract.target,this.contractProgress+amount);this.callbacks.contractUpdate?.(this.contract,this.contractProgress,false);if(this.contractProgress>=this.contract.target){this.contractComplete=true;this.callbacks.contractUpdate?.(this.contract,this.contractProgress,true);this.callbacks.toast(translateText("DIRECTIVE COMPLETE"));this.callbacks.audio?.contractComplete?.()}}
 resumeAfterUpgrade(){this.levelUpPending=false}
 endRun(reason="unknown"){if(!this.running)return;if(this._updating){this._pendingDeathReason=this._pendingDeathReason||reason;return}this._finishRun(reason)}
 _finishRun(reason){if(!this.running)return;this.running=false;this.score=ScoreSystem.calculate(this);const p=this.player;let nearest=Infinity;for(const e of this.enemies){if(!e.dead)nearest=Math.min(nearest,Math.hypot(e.x-p.x,e.y-p.y))}this.deathContext={reason,nearestEnemy:Number.isFinite(nearest)?Math.round(nearest):null,edgeGap:Math.round(Math.min(p.x,p.y,this.width-p.x,this.height-p.y)-this.danger),healthLeft:Math.max(0,Math.ceil(p.health))};this.callbacks.audio?.death();this.callbacks.gameOver(this)}
 draw(){
  const c=this.ctx;c.clearRect(0,0,this.width,this.height);
  drawRegionBackdrop(c,this.region,this.elapsed,this.width,this.height,this.lowEnd||this.adaptiveEffects);
  if(this.regionTransition){
   const transition=this.regionTransition,progress=1-transition.timer/transition.duration,accent=transition.region.accent||"#40cfff",pulse=.5+.5*Math.sin(this.elapsed*18),maxRadius=Math.hypot(this.width,this.height)*.72;
   c.save();c.globalCompositeOperation="screen";
   if(transition.isGalaxyTransition){
    const fadeIn=Math.min(1,progress*5),fadeOut=Math.min(1,(1-progress)*4);
    c.globalAlpha=.72*fadeIn*fadeOut;c.fillStyle="#020613";c.fillRect(0,0,this.width,this.height);
    const glow=c.createRadialGradient(this.width/2,this.height/2,2,this.width/2,this.height/2,maxRadius*.8);
    glow.addColorStop(0,"#ffffff");glow.addColorStop(.08,accent);glow.addColorStop(.35,"#162d68");glow.addColorStop(1,"rgba(2,6,19,0)");
    c.globalAlpha=.34+.28*pulse;c.fillStyle=glow;c.fillRect(0,0,this.width,this.height);
    c.lineCap="round";
    for(const star of transition.stars||[]){
     const travel=(star.distance+progress*1.65)%1.08,radius=travel*maxRadius,spread=8+progress*150;
     const x=this.width/2+Math.cos(star.angle)*radius,y=this.height/2+Math.sin(star.angle)*radius;
     const tail=spread*(.25+star.phase*.75),tx=this.width/2+Math.cos(star.angle)*(radius-tail),ty=this.height/2+Math.sin(star.angle)*(radius-tail);
     c.globalAlpha=Math.max(.08,(.28+progress*.68)*(1-travel*.48));c.strokeStyle=star.phase>.82?"#ffffff":accent;c.lineWidth=star.phase>.82?2.2:1+progress*1.4;c.beginPath();c.moveTo(tx,ty);c.lineTo(x,y);c.stroke();
    }
    c.globalAlpha=.78*fadeIn*fadeOut;c.strokeStyle=accent;c.lineWidth=2+progress*5;c.shadowColor=accent;c.shadowBlur=34;
    for(let i=0;i<3;i++){const radius=(progress*maxRadius*1.45+i*maxRadius*.24)%maxRadius;c.beginPath();c.arc(this.width/2,this.height/2,radius,0,Math.PI*2);c.stroke()}
   }else{
    c.globalAlpha=.14+.22*pulse;c.fillStyle=accent;c.fillRect(0,0,this.width,this.height);c.globalAlpha=.45+.35*pulse;c.strokeStyle=accent;c.lineWidth=2+progress*3;c.shadowColor=accent;c.shadowBlur=22;for(let i=0;i<4;i++){const radius=(progress*Math.max(this.width,this.height)*.9+i*72)%Math.max(this.width,this.height);c.beginPath();c.arc(this.width/2,this.height/2,radius,0,Math.PI*2);c.stroke()}
   }
   c.restore();
  }
  if(this.regionTransition&&this.meteors.length){c.save();c.lineCap="round";for(const m of this.meteors){c.strokeStyle="#ffbd78";c.shadowColor="#ff713d";c.shadowBlur=16;c.lineWidth=3;c.beginPath();c.moveTo(m.x-m.vx*.045,m.y-m.vy*.045);c.lineTo(m.x,m.y);c.stroke();c.fillStyle="#fff2c4";c.beginPath();c.arc(m.x,m.y,3.2,0,Math.PI*2);c.fill()}c.restore()}

  const shaking=this.screenShakeEnabled&&this.shake>.1;if(shaking){c.save();c.translate((Math.random()-.5)*this.shake,(Math.random()-.5)*this.shake)}
  for(const o of this.orbs)o.draw?.(c);
  for(const e of this.enemies)if(!e.dead)e.draw(c);
  for(const b of this.projectiles)b.draw?.(c,this.cosmetics?.projectile);
  for(const b of this.enemyProjectiles){const color=b.type==="riftweaver"?"#ff6b62":b.type==="starbreaker"?"#ff4f87":b.type==="prism"?"#ff8a45":"#e84b55";c.save();c.fillStyle=color;c.shadowColor=color;c.shadowBlur=10;c.beginPath();c.arc(b.x,b.y,b.type==="starbreaker"?4.2:3.5,0,Math.PI*2);c.fill();c.restore()}
  const particleStart=this.adaptiveEffects?Math.max(0,this.particles.length-84):0;for(let i=particleStart;i<this.particles.length;i++)this.particles[i].draw?.(c,this.lowEnd||this.adaptiveEffects);
  this.player.flag=this.flag;this.player.draw?.(c,this.skin);
  // Draw acquired combat modifiers so their effects are readable during play.
  if(this.player.orbitCount){c.save();c.translate(this.player.x,this.player.y);for(let i=0;i<this.player.orbitCount;i++){const a=(this.orbitAngle||0)+i*Math.PI*2/this.player.orbitCount,ox=Math.cos(a)*31,oy=Math.sin(a)*31;c.save();c.translate(ox,oy);c.rotate(a+Math.PI/4);c.shadowColor="#69f7ff";c.shadowBlur=18;c.fillStyle="#8cfff4";c.strokeStyle="#ffffff";c.lineWidth=1.5;c.beginPath();c.moveTo(0,-8);c.lineTo(6,0);c.lineTo(0,8);c.lineTo(-6,0);c.closePath();c.fill();c.stroke();c.restore()}c.restore();}
  if(this.player.slowAura){c.save();c.globalAlpha=.10+.035*Math.sin(this.elapsed*3);c.strokeStyle="#8f7cff";c.lineWidth=2;c.setLineDash([7,9]);c.beginPath();c.arc(this.player.x,this.player.y,152,0,Math.PI*2);c.stroke();c.setLineDash([]);c.restore();}
  if(this.lightning.length){c.save();c.globalCompositeOperation="lighter";for(const bolt of this.lightning){const alpha=Math.max(0,bolt.life/.22);c.globalAlpha=alpha;c.strokeStyle="#a8faff";c.shadowColor="#54eaff";c.shadowBlur=14;c.lineWidth=2.2;c.beginPath();c.moveTo(bolt.x1,bolt.y1);for(let i=1;i<6;i++){const t=i/6,jitter=Math.sin(this.elapsed*43+i*17+bolt.x1)*8;c.lineTo(bolt.x1+(bolt.x2-bolt.x1)*t+(i%2?jitter:-jitter),bolt.y1+(bolt.y2-bolt.y1)*t+(i%2?-jitter:jitter))}c.lineTo(bolt.x2,bolt.y2);c.stroke()}c.restore();}
  if(this.shockwaves.length){c.save();c.globalCompositeOperation="lighter";const waveStart=this.adaptiveEffects?Math.max(0,this.shockwaves.length-16):0;for(let wi=waveStart;wi<this.shockwaves.length;wi++){const wave=this.shockwaves[wi];const progress=1-Math.max(0,wave.life)/(wave.maxLife||.4),radius=(wave.r||3)+((wave.max||30)-(wave.r||3))*progress;c.globalAlpha=Math.max(0,1-progress)*.72;c.strokeStyle=wave.color||"#9cfff2";c.shadowColor=wave.color||"#9cfff2";c.shadowBlur=12;c.lineWidth=Math.max(1,3*(1-progress));c.beginPath();c.arc(wave.x,wave.y,radius,0,Math.PI*2);c.stroke()}c.restore();}
  if(this.novaFlash>0){c.save();c.globalAlpha=Math.min(.22,this.novaFlash*.8);const glow=c.createRadialGradient(this.player.x,this.player.y,12,this.player.x,this.player.y,180);glow.addColorStop(0,"rgba(255,239,153,.35)");glow.addColorStop(1,"rgba(255,100,190,0)");c.fillStyle=glow;c.fillRect(this.player.x-185,this.player.y-185,370,370);c.restore();}
  if(this.bossWarningTimer>0){const pulse=this.reducedFlash?.55:(.62+.25*Math.sin(this.elapsed*13));c.save();c.globalAlpha=pulse;c.strokeStyle="#ff3158";c.shadowColor="#ff174d";c.shadowBlur=18;c.lineWidth=4;c.strokeRect(9,9,this.width-18,this.height-18);c.fillStyle="rgba(88,5,24,.78)";c.fillRect(this.width*.12,Math.max(72,this.height*.16),this.width*.76,48);c.textAlign="center";c.fillStyle="#fff";c.font="900 "+Math.max(12,Math.min(19,this.width*.045))+"px system-ui";c.fillText(translateText("RED ALERT · ELITE INBOUND"),this.width/2,Math.max(102,this.height*.16+30));c.restore();}
  if(shaking)c.restore();
  if(this.bossCelebration>0){const remaining=this.bossCelebration/3.8,pulse=1+.035*Math.sin(this.elapsed*14),y=Math.max(110,this.height*.22);c.save();c.globalAlpha=Math.min(1,remaining*3);c.translate(this.width/2,y);c.scale(pulse,pulse);const half=Math.min(260,this.width*.46);c.fillStyle="rgba(16,18,40,.94)";c.fillRect(-half,-43,half*2,86);c.textAlign="center";c.fillStyle="#fff";c.font="950 "+Math.max(15,Math.min(25,this.width*.055))+"px system-ui";c.fillText(translateText("CONGRATULATIONS · BOSS DEFEATED"),0,-6);c.fillStyle="#ff9fb4";c.font="800 "+Math.max(9,Math.min(12,this.width*.028))+"px system-ui";c.fillText(translateText("THE NEXT WAVE WILL BE STRONGER"),0,20);c.restore()}
 }
}
