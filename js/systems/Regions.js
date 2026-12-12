const localeNames = {
 debris:{en:"DEBRIS BELT",tr:"ENKAZ KUŞAĞI","pt-BR":"CINTURÃO DE DETRITOS",es:"CINTURÓN DE ESCOMBROS",ru:"ПОЯС ОБЛОМКОВ",id:"SABUK PUING",de:"TRÜMMERGÜRTEL",fr:"CEINTURE DE DÉBRIS",ja:"デブリベルト"},
 ember:{en:"EMBER NEBULA",tr:"KOR BULUTSUSU","pt-BR":"NEBULOSA DE BRASAS",es:"NEBULOSA DE BRASAS",ru:"ТУМАННОСТЬ УГЛЕЙ",id:"NEBULA BARA",de:"GLUTNEBEL",fr:"NÉBULEUSE DE BRAISES",ja:"残火星雲"},
 cryo:{en:"CRYO EXPANSE",tr:"BUZUL BOŞLUĞU","pt-BR":"EXPANSÃO CRIOGÊNICA",es:"EXTENSIÓN CRIOGÉNICA",ru:"КРИО-ПРОСТРАНСТВО",id:"HAMPAAN KRIO",de:"KRYO-WEITE",fr:"ÉTENDUE CRYO",ja:"極寒宙域"},
 rift:{en:"RIFT FIELDS",tr:"YARIK ALANLARI","pt-BR":"CAMPOS DE FENDA",es:"CAMPOS DE GRIETAS",ru:"ПОЛЯ РАЗЛОМОВ",id:"LADANG RETAKAN",de:"SPALTFELDER",fr:"CHAMPS DE FAILLES",ja:"裂け目の領域"},
 starforge:{en:"STARFORGE",tr:"YILDIZ OCAĞI","pt-BR":"FORJA ESTELAR",es:"FRAGUA ESTELAR",ru:"ЗВЁЗДНАЯ КУЗНИЦА",id:"TEMPA BINTANG",de:"STERNENSCHMIEDE",fr:"FORGE STELLAIRE",ja:"星の鍛造所"},
 nova:{en:"NOVA REACH",tr:"NOVA SINIRI","pt-BR":"FRONTEIRA NOVA",es:"FRONTERA NOVA",ru:"РУБЕЖ НОВЫХ ЗВЁЗД",id:"PERBATASAN NOVA",de:"NOVA-GRENZE",fr:"FRONTIÈRE NOVA",ja:"ノヴァ境界"},
 eclipse:{en:"ECLIPSE VEIL",tr:"TUTULMA ÖRTÜSÜ","pt-BR":"VÉU DO ECLIPSE",es:"VELO DEL ECLIPSE",ru:"ПОКРОВ ЗАТМЕНИЯ",id:"SELUBUNG GERHANA",de:"FINSTERSCHLEIER",fr:"VOILE DE L'ÉCLIPSE",ja:"蝕の帳"}
};
const localeHints = {
 debris:{en:"Keep moving. Learn the drift.",tr:"Hareket et. Akışı öğren.","pt-BR":"Continue em movimento. Aprenda a deriva.",es:"No dejes de moverte. Aprende la deriva.",ru:"Продолжай двигаться и изучай дрейф.",id:"Terus bergerak. Pelajari arusnya.",de:"Bleib in Bewegung. Lerne die Drift kennen.",fr:"Restez mobile. Apprenez à maîtriser la dérive.",ja:"動き続け、漂流の流れをつかもう。"},
 ember:{en:"Fast threats cross your path.",tr:"Hızlı tehditlere dikkat et.","pt-BR":"Ameaças velozes cruzam seu caminho.",es:"Amenazas veloces cruzan tu camino.",ru:"На пути появляются быстрые угрозы.",id:"Ancaman cepat melintas di hadapanmu.",de:"Schnelle Bedrohungen kreuzen deinen Weg.",fr:"Des menaces rapides croisent votre route.",ja:"素早い脅威が行く手を横切る。"},
 cryo:{en:"Watch for long-range shots.",tr:"Uzun menzilli atışlara dikkat.","pt-BR":"Cuidado com disparos de longo alcance.",es:"Cuidado con los disparos de largo alcance.",ru:"Остерегайся дальнобойных атак.",id:"Waspadai tembakan jarak jauh.",de:"Achte auf Fernangriffe.",fr:"Méfiez-vous des tirs à longue portée.",ja:"遠距離からの攻撃に注意。"},
 rift:{en:"Unstable enemies move in groups.",tr:"Dengesiz düşmanlar gruplar hâlinde.","pt-BR":"Inimigos instáveis avançam em grupos.",es:"Los enemigos inestables avanzan en grupos.",ru:"Нестабильные враги движутся группами.",id:"Musuh yang tidak stabil bergerak berkelompok.",de:"Instabile Gegner bewegen sich in Gruppen.",fr:"Les ennemis instables se déplacent en groupes.",ja:"不安定な敵は集団で移動する。"},
 starforge:{en:"Hold steady through the final forge.",tr:"Son ocakta dengeni koru.","pt-BR":"Mantenha o controle na forja final.",es:"Mantén el control en la fragua final.",ru:"Сохраняй хладнокровие в последней кузнице.",id:"Tetap tenang melewati tempaan terakhir.",de:"Bewahre Ruhe in der letzten Schmiede.",fr:"Gardez votre sang-froid dans la forge finale.",ja:"最後の鍛造域を落ち着いて進もう。"},
 nova:{en:"A brighter frontier. Keep your rhythm.",tr:"Daha parlak bir sınır. Ritmini koru.","pt-BR":"Uma fronteira mais brilhante. Mantenha o ritmo.",es:"Una frontera más brillante. Mantén el ritmo.",ru:"Более яркий рубеж. Не сбавляй ритм.",id:"Perbatasan yang lebih terang. Jaga ritmemu.",de:"Eine hellere Grenze. Halte deinen Rhythmus.",fr:"Une frontière plus lumineuse. Gardez le rythme.",ja:"さらに明るい最前線。リズムを保とう。"},
 eclipse:{en:"The last frontier rewards calm movement.",tr:"Son sınırda sakin hareket avantaj sağlar.","pt-BR":"A última fronteira recompensa movimentos tranquilos.",es:"La última frontera recompensa los movimientos serenos.",ru:"На последнем рубеже помогает спокойное движение.",id:"Perbatasan terakhir menghargai gerakan yang tenang.",de:"An der letzten Grenze zahlt sich ruhige Bewegung aus.",fr:"La dernière frontière récompense les déplacements mesurés.",ja:"最後の境界では落ち着いた動きが有利になる。"}
};
const colors = {
 debris:{tint:[22,48,72],star:"#b7eaff",accent:"#40cfff",specialEnemy:"fast"},
 ember:{tint:[82,28,38],star:"#ffb0a0",accent:"#ff795f",specialEnemy:"charger"},
 cryo:{tint:[24,62,88],star:"#a9efff",accent:"#70dcff",specialEnemy:"sniper"},
 rift:{tint:[62,34,86],star:"#d4a8ff",accent:"#bd82ff",specialEnemy:"prism"},
 starforge:{tint:[82,48,24],star:"#ffd18a",accent:"#ffb347",specialEnemy:"leech"},
 nova:{tint:[52,38,86],star:"#e8c8ff",accent:"#d08cff",specialEnemy:"phaseStalker"},
 eclipse:{tint:[30,38,66],star:"#b8c8ff",accent:"#8da7ff",specialEnemy:"prism"}
};
export const REGIONS = Object.keys(colors).map(id=>({
 id,name:localeNames[id],hint:localeHints[id],...colors[id]
}));

export function getGalaxyProgress(elapsed,bossesDefeated){
 const cleared=Math.min(Math.floor(Math.max(0,elapsed)/210),Math.max(0,bossesDefeated|0));
 return {cleared,galaxy:Math.floor(cleared/REGIONS.length)+1,sector:cleared%REGIONS.length+1,cycle:Math.floor(cleared/REGIONS.length)};
}
export function getRegion(elapsed,bossesDefeated){
 const progress=getGalaxyProgress(elapsed,bossesDefeated);
 return {...REGIONS[progress.sector-1],galaxy:progress.galaxy,sector:progress.sector,cycle:progress.cycle};
}

export function regionIndex(region){
 return Math.max(0,REGIONS.findIndex(item=>item.id===region?.id));
}
