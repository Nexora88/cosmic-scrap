export function createSectorTransition(region,isGalaxyTransition=false){
 const duration=isGalaxyTransition?7.2:3.6;
 const stars=isGalaxyTransition?Array.from({length:72},(_,index)=>({
  angle:(index*2.399963229728653)%(Math.PI*2),
  distance:.08+((index*37)%100)/100*.82,
  phase:((index*19)%100)/100
 })):null;
 return {region,timer:duration,duration,pulseClock:0,isGalaxyTransition,stars};
}
export function advanceSectorTransition(state,dt){
 if(!state)return {done:true,pulse:false,progress:1};
 state.timer=Math.max(0,state.timer-dt);
 state.pulseClock+=dt;
 let pulse=false;
 if(state.pulseClock>=.38){state.pulseClock-=.38;pulse=true}
 return {done:state.timer<=0,pulse,progress:Math.max(0,Math.min(1,1-state.timer/state.duration))};
}
