/* DEEP SPACE 404 -- standalone bundle for file:// and GitHub Pages. Generated from src/engine.mjs and src/app.mjs. */
'use strict';
const VERSION=5;
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
function hashSeed(seed){let h=2166136261; for(const c of String(seed)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
function rng(seed){let x=hashSeed(seed)||1;return ()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return(x>>>0)/4294967296;};}
const syll=['Astra','Vega','Nox','Erebus','Lyra','Khepri','Orion','Solis','Tethys','Kepler','Nyx','Helion'];
const hazards=['Nebulosa de partículas','Campo gravitacional','Tormenta de radiación','Ecos electromagnéticos','Silencio absoluto'];
const biomes=['Océano subglacial','Desierto cristalino','Mundo selvático','Luna volcánica','Gigante gaseoso','Planeta errante','Ruinas orbitales'];
function sector(seed,index){const r=rng(`${seed}:sector:${index}`);const n=1+Math.floor(r()*999);return {id:index,name:`${syll[Math.floor(r()*syll.length)]}-${n}`,biome:biomes[Math.floor(r()*biomes.length)],hazard:hazards[Math.floor(r()*hazards.length)],risk:1+Math.floor(r()*4),richness:1+Math.floor(r()*4),anomaly:r()>.55,visited:false,scanned:false,harvested:false,incidentResolved:false,emergencyFuelUsed:false,sites:expeditionSites(seed,index)};}
const LANDABLE=['Océano subglacial','Desierto cristalino','Mundo selvático','Luna volcánica','Planeta errante'];
const SITES=['Señal enterrada','Estructura ancestral','Biosfera desconocida','Falla de energía','Restos de expedición','Monolito silencioso'];
function expeditionSites(seed,index){const r=rng(`${seed}:surface:${index}:v1`);return Array.from({length:2},(_,i)=>({id:i,title:SITES[Math.floor(r()*SITES.length)],difficulty:2+Math.floor(r()*5),reward:8+Math.floor(r()*12),completed:false,outcome:null}));}
const SURFACE_ROUTES={
 direct:{name:'Travesía directa',oxygen:12,food:8,bonus:0,reward:1},
 survey:{name:'Reconocimiento y balizas',oxygen:16,food:8,bonus:.16,reward:1},
 salvage:{name:'Desvío de recuperación',oxygen:12,food:10,bonus:-.10,reward:1.25}
};
const TERRAIN={
 'Océano subglacial':['Grieta de hielo','Túnel geotérmico'],
 'Desierto cristalino':['Dunas cortantes','Cañón protegido'],
 'Mundo selvático':['Esporas luminiscentes','Dosel de raíces'],
 'Luna volcánica':['Fumarolas','Galería basáltica'],
 'Planeta errante':['Campo de escombros','Refugio en sombra']
};
function surfaceBrief(s,site,route='direct'){
 const p=current(s),r=Object.hasOwn(SURFACE_ROUTES,route)?SURFACE_ROUTES[route]:null;
 if(!r||!p.sites.some(x=>x.id===site)||!LANDABLE.includes(p.biome))return null;
 const terrain=TERRAIN[p.biome]||['Terreno inestable','Refugio'];
 return {...r,terrain:terrain[0],shelter:terrain[1],site:p.sites[site].title};
}
function expeditionChance(s,team,site,approach,route='direct'){const crew=team.map(id=>s.crew.find(c=>c.id===id));const strength=crew.reduce((v,c)=>v+c.skill+(c.assignment==='science'?1:0)+(c.assignment==='engineering'?1:0)-Math.floor(c.fatigue/35)-Math.floor(c.stress/50),0);return clamp(0.52+(strength-site.difficulty*2)*.045+(approach==='cautious'?.14:-.08)-current(s).risk*.035+(Object.hasOwn(SURFACE_ROUTES,route)?SURFACE_ROUTES[route].bonus:0),.08,.95);}
const CREW=[{id:'ada',name:'Ada Voss',role:'Ingeniera',skill:4,trait:'Meticulosa'},{id:'ian',name:'Ilan Rhee',role:'Piloto',skill:4,trait:'Impulsivo'},{id:'sam',name:'Samira Okafor',role:'Científica',skill:5,trait:'Curiosa'},{id:'leo',name:'Leo Maren',role:'Médico',skill:4,trait:'Empático'},{id:'nix',name:'Nix Calder',role:'Especialista',skill:3,trait:'Desconfiado'}];
function initialRelations(){const pairs={};for(let i=0;i<CREW.length;i++)for(let j=i+1;j<CREW.length;j++)pairs[`${CREW[i].id}:${CREW[j].id}`]=50;return pairs;}
const PAIRS=Object.keys(initialRelations());
function relationship(s,a,b){const key=[a,b].sort((x,y)=>CREW.findIndex(c=>c.id===x)-CREW.findIndex(c=>c.id===y)).join(':');return s.relations[key]??50;}
function relationDelta(s,a,b,delta){const key=[a,b].sort((x,y)=>CREW.findIndex(c=>c.id===x)-CREW.findIndex(c=>c.id===y)).join(':');if(Object.hasOwn(s.relations,key))s.relations[key]=clamp(s.relations[key]+delta,0,100);}
function personal(s,id,changes){const c=s.crew.find(x=>x.id===id);if(!c)return;for(const [k,v] of Object.entries(changes))c[k]=clamp(c[k]+v,0,100);}
function history(s,msg){s.crewHistory.unshift({day:s.day,text:msg});s.crewHistory=s.crewHistory.slice(0,40);note(s,msg,'signal');}
function crewStatus(c){return c.stress>=85?'AL BORDE':c.loyalty<=20?'DESAFECTO':c.morale<30?'DESMORALIZADO':c.fatigue>75?'EXHAUSTO':'OPERATIVO';}
// Narrative threads have persistent clues, delayed repercussions and deterministic triggers.
const STORY_ARCS=[
 {id:'echo',title:'EL ECO DE LOS AUSENTES',intro:'Una voz humana atraviesa una frecuencia anterior al primer viaje interestelar.',clue:'La emisión contiene coordenadas y una advertencia: «no respondáis».',reveal:'La baliza lleva cientos de años repitiendo las últimas palabras de una expedición imposible.'},
 {id:'garden',title:'EL JARDÍN DE CRISTAL',intro:'Bajo la superficie palpitan estructuras que parecen cultivar recuerdos.',clue:'Las muestras reproducen fragmentos del diario de la tripulación.',reveal:'La biosfera aprende de quienes la observan y puede alterar su percepción.'},
 {id:'threshold',title:'EL UMBRAL NEGRO',intro:'Una geometría imposible aparece detrás de una estrella apagada.',clue:'Las lecturas señalan una tecnología capaz de estabilizar el salto FTL.',reveal:'Alguien selló deliberadamente esta ruta para impedir que algo la cruzase.'}
];
function narrativeInitial(){return {arcs:Object.fromEntries(STORY_ARCS.map(a=>[a.id,{stage:0,clues:0,choice:null,resolution:null}])),delayed:[],history:[]};}
function storyRecord(s,text){s.narrative.history.unshift({day:s.day,text});s.narrative.history=s.narrative.history.slice(0,48);note(s,text,'signal');}
function startStory(s,arc){const a=s.narrative.arcs[arc.id];if(a.stage!==0)return false;a.stage=1;a.clues=1;storyRecord(s,`${arc.title}: ${arc.intro}`);return true;}
function narrativeDiscover(s,tag){
 const order=[STORY_ARCS[0],STORY_ARCS[1],STORY_ARCS[2]];
 const arc=order[(s.location+ (tag==='surface'?1:0))%3];
 const item=s.narrative.arcs[arc.id];
 if(item.stage===0){startStory(s,arc);return;}
 if(item.stage===1){item.clues=clamp(item.clues+1,0,3);if(item.clues>=2){item.stage=2;storyRecord(s,`${arc.title}: ${arc.clue}`);}return;}
 if(item.stage===2&&item.clues<3){item.clues=3;storyRecord(s,`${arc.title}: ${arc.reveal}`);}
}
function narrativeChoice(s){if(s.pending)return;
 const arc=STORY_ARCS.find(x=>s.narrative.arcs[x.id].stage===2&&s.narrative.arcs[x.id].clues>=3);
 if(!arc)return;
 const unique={
 garden:[
 {label:'Compartir muestras y protocolos',delta:{data:10},morale:4,storyDecision:'share',crewEffects:{sam:{stress:8}}},
 {label:'Incinerar las muestras (4 repuestos)',delta:{parts:-4},morale:-2,storyDecision:'seal'},
 {label:'Cultivar el tejido (8 datos)',delta:{data:-8,food:8},storyDecision:'study',crewEffects:{leo:{stress:12}}}],
 threshold:[
 {label:'Publicar las coordenadas',delta:{data:12},morale:2,storyDecision:'share',crewEffects:{nix:{stress:9}}},
 {label:'Sellar la ruta (4 repuestos)',delta:{parts:-4},morale:3,storyDecision:'seal'},
 {label:'Activar el estabilizador (8 datos)',delta:{data:-8,fuel:12},damage:8,storyDecision:'study'}]
 };
 s.pending={storyArc:arc.id,title:arc.title,body:`${arc.reveal} El mando debe decidir qué hacer con el hallazgo.`,options:unique[arc.id]||[
 {label:'Compartir los datos con toda la tripulación',delta:{data:12},morale:7,storyDecision:'share'},
 {label:'Sellar la información (4 repuestos)',delta:{parts:-4},morale:-6,storyDecision:'seal'},
 {label:'Experimentar con la tecnología (8 datos)',delta:{data:-8,parts:8},damage:6,storyDecision:'study'}
 ]};
}
function narrativeTick(s){if(!s.narrative)return;
 const due=s.narrative.delayed.filter(e=>e.due<=s.day);
 s.narrative.delayed=s.narrative.delayed.filter(e=>e.due>s.day);
 for(const event of due){const a=s.narrative.arcs[event.arc];if(!a||a.stage!==3)continue;
  if(event.arc==='garden'){
  if(event.choice==='share'){charge(s,{data:6});personal(s,'sam',{morale:8,stress:5});storyRecord(s,'JARDÍN: Samira confirma que el tejido reproduce recuerdos que nunca vivió.');}
  else if(event.choice==='seal'){personal(s,'leo',{stress:-12,loyalty:5});storyRecord(s,'JARDÍN: Leo verifica la descontaminación. La última muestra se ha perdido.');}
  else{charge(s,{food:8});personal(s,'leo',{stress:14});storyRecord(s,'JARDÍN: el cultivo es comestible. Leo encuentra su propio nombre inscrito en las células.');}
 }else if(event.arc==='threshold'){
  if(event.choice==='share'){charge(s,{data:8});personal(s,'nix',{stress:10});storyRecord(s,'UMBRAL: una segunda baliza responde a las coordenadas publicadas.');}
  else if(event.choice==='seal'){s.systems.hull=clamp(s.systems.hull+8,0,100);storyRecord(s,'UMBRAL: el sello reduce las vibraciones imposibles del casco.');}
  else{charge(s,{fuel:10});personal(s,'ian',{stress:12});storyRecord(s,'UMBRAL: el salto se estabiliza. Ilan asegura haberlo vivido antes.');}
 }else if(event.choice==='share'){s.crew.forEach(c=>c.morale=clamp(c.morale+4,0,100));charge(s,{data:7});storyRecord(s,`${event.title}: la transparencia refuerza la confianza y revela nuevos patrones.`);}
  else if(event.choice==='seal'){s.crew.forEach(c=>c.stress=clamp(c.stress+7,0,100));charge(s,{oxygen:10});storyRecord(s,`${event.title}: el silencio protege los sistemas, pero alimenta las sospechas.`);}
  else {s.systems.engine=clamp(s.systems.engine+12,0,100);s.crew[2].stress=clamp(s.crew[2].stress+12,0,100);storyRecord(s,`${event.title}: la investigación mejora el motor, pero deja secuelas en Samira.`);}
  a.stage=4;a.resolution=event.choice;
 }
}
// Engineering state: allocation totals 100; module level, power and research persist.
const POWER_KEYS=['engine','life','scanner','shield'];
const RESEARCH={efficiency:{name:'Reactores de alto rendimiento',cost:35},reinforcement:{name:'Blindaje adaptativo',cost:40},automation:{name:'Mantenimiento autónomo',cost:45}};
function engineeringInitial(){return {allocation:{engine:30,life:35,scanner:20,shield:15},levels:{engine:1,life:1,scanner:1,shield:1},research:[],cascades:0};}
function engineeringEfficiency(s,system){const eng=s.engineering;const allocation=eng.allocation[system];const level=eng.levels[system];const support=s.crew.filter(c=>c.assignment===(system==='scanner'?'science':system==='life'?'medical':'engineering')&&c.health>=20).length;
 return clamp(0.5+allocation/70+(level-1)*0.1+support*.05+(eng.research.includes('efficiency')?.10:0),.25,1.45);}
function engineeringTick(s,cost){const eng=s.engineering;const supply=engineeringEfficiency(s,'life');const wear=engineeringEfficiency(s,'engine');s.systems.engine=clamp(s.systems.engine-Math.max(0,Math.round(cost*(2.8-wear))),0,100);s.systems.life=clamp(s.systems.life-Math.max(0,Math.round(cost*(2.5-supply))),0,100);
 if(s.systems.life<35){const damage=Math.ceil((35-s.systems.life)/20)*cost;s.resources.oxygen=clamp(s.resources.oxygen-damage,0,999);if(s.systems.life<18){s.systems.hull=clamp(s.systems.hull-2*cost,0,100);eng.cascades++;note(s,'FALLO EN CASCADA: soporte vital crítico; la presión daña el casco.','danger');}}
 if(s.systems.engine<20){s.systems.hull=clamp(s.systems.hull-cost,0,100);note(s,'ALERTA: vibración del motor transmitida al casco.','danger');}
 if(eng.research.includes('automation')&&s.resources.parts>=1&&s.systems.life<75){charge(s,{parts:-1});s.systems.life=clamp(s.systems.life+3,0,100);}
}
// Authored 72-system atlas: geographic topology is fixed; minor worlds vary by seed.
const REGIONS=[
 {name:'Frontera humana',start:0,count:11,x:16,y:77,color:'#75d8bf',description:'Últimas colonias y rutas de suministros.',biomes:['Ruinas orbitales','Océano subglacial','Desierto cristalino']},
 {name:'Mar de cenizas',start:11,count:10,x:42,y:83,color:'#e2a56b',description:'Fumarolas, minerales y estrellas jóvenes.',biomes:['Luna volcánica','Desierto cristalino','Gigante gaseoso']},
 {name:'Cementerio estelar',start:21,count:10,x:17,y:43,color:'#a7b7cb',description:'Astilleros perdidos y restos de expediciones.',biomes:['Ruinas orbitales','Planeta errante']},
 {name:'Jardín de cristal',start:31,count:10,x:43,y:48,color:'#8ed791',description:'Biosferas que conservan recuerdos.',biomes:['Mundo selvático','Océano subglacial','Desierto cristalino']},
 {name:'Nebulosa de los ecos',start:41,count:10,x:69,y:73,color:'#bd94ed',description:'Transmisiones que preceden a su emisor.',biomes:['Gigante gaseoso','Planeta errante','Mundo selvático']},
 {name:'Abismo de Erebus',start:51,count:10,x:81,y:36,color:'#78a7e3',description:'Estrellas agonizantes y gravedad anómala.',biomes:['Planeta errante','Ruinas orbitales','Luna volcánica']},
 {name:'Umbral negro',start:61,count:11,x:53,y:15,color:'#e98a9d',description:'La frontera de la cartografía humana.',biomes:['Planeta errante','Ruinas orbitales','Gigante gaseoso']}
];
const LANDMARKS={
 0:['Puerto Aurora','Océano subglacial','El último dique humano. Una reserva de emergencia sigue operativa.'],
 3:['Faro de Calisto','Ruinas orbitales','Baliza de retorno y memorial de los primeros navegantes.'],
 8:['Estación Lázaro','Desierto cristalino','Un puesto minero recibe aún transmisiones de socorro.'],
 11:['Fundición de Ícaro','Luna volcánica','Refugio industrial con depósitos sellados.'],
 15:['Vulcano IX','Luna volcánica','Una falla térmica expone estratos metálicos.'],
 19:['Las Dunas de Vidrio','Desierto cristalino','Tormentas cortantes alrededor de un monolito.'],
 21:['Dársena Caronte','Ruinas orbitales','Una estación de rescate abandonada conserva suministros.'],
 25:['Flota de los Ausentes','Ruinas orbitales','Cascos vacíos en formación, todos orientados hacia el norte galáctico.'],
 29:['Astillero Némesis','Planeta errante','Estructuras de atraque sin registro humano.'],
 31:['Refugio Botánico','Mundo selvático','Un invernadero automático aún destila agua.'],
 35:['Jardín de Mnemosine','Mundo selvático','Vegetación que reproduce imágenes familiares.'],
 39:['Catedral de Hielo','Océano subglacial','Columnas cristalinas se extienden bajo la corteza.'],
 41:['Baliza Orfeo','Gigante gaseoso','Un depósito de comunicaciones rodeado de ecos.'],
 45:['La Voz sin Origen','Planeta errante','Los receptores registran palabras antes de ser pronunciadas.'],
 49:['Espejo de Nyx','Mundo selvático','Una luna proyecta sombras que no corresponden a su estrella.'],
 51:['Refugio Erebus','Planeta errante','Último puesto de emergencia antes del vacío.'],
 55:['Sol Mortecino','Ruinas orbitales','Restos de un observatorio alrededor de una estrella extinguida.'],
 59:['Fosa de Tántalo','Luna volcánica','El pozo gravitatorio distorsiona las señales de navegación.'],
 61:['Estación Horizonte','Ruinas orbitales','Un almacén automático vigila el borde del umbral.'],
 71:['El Umbral Negro','Planeta errante','Una geometría no euclidiana ocupa el lugar de una estrella.']
};
function regionFor(id){return REGIONS.findIndex(g=>id>=g.start&&id<g.start+g.count);}
function expanseSector(seed,id){
 const p=sector(seed,id),idx=regionFor(id),g=REGIONS[idx],landmark=LANDMARKS[id];
 if(!g)return p;
 const random=rng(`${seed}:expanse:${id}`);
 p.biome=landmark?landmark[1]:g.biomes[Math.floor(random()*g.biomes.length)];
 p.name=landmark?landmark[0]:p.name;
 p.risk=idx===0?1+Math.floor(random()*2):Math.min(4,1+Math.floor(idx/2)+Math.floor(random()*2));
 p.richness=id===0?4:Math.max(2,p.richness);
 p.anomaly=idx>=4||p.anomaly;
 p.resupplyUsed=false;
 return p;
}
function expanseGalaxy(seed){
 const offsets=[[0,0],[-5,-6],[0,-11],[6,-7],[9,-1],[6,6],[0,10],[-7,6],[-10,-1],[-2,2],[3,-3]];
 const nodes=REGIONS.flatMap((g,region)=>Array.from({length:g.count},(_,i)=>{
 const random=rng(`${seed}:atlas:${g.start+i}`);
 return {id:g.start+i,x:g.x+offsets[i][0]+(random()-.5)*.7,y:g.y+offsets[i][1]+(random()-.5)*.7,links:[],type:LANDMARKS[g.start+i]?'landmark':'ordinary'};
 }));
 function link(a,b){if(!nodes[a].links.includes(b)){nodes[a].links.push(b);nodes[b].links.push(a);}}
 for(const g of REGIONS){for(let i=1;i<g.count;i++)link(g.start+i-1,g.start+i);link(g.start,g.start+4);link(g.start+2,g.start+7);link(g.start+5,g.start+g.count-1);}
 // Deliberate gates and alternative cross-region corridors.
 for(const [a,b] of [[4,11],[2,21],[23,31],[14,35],[18,41],[34,43],[39,61],[46,51],[53,64],[26,63],[48,57]])link(a,b);
 for(const node of nodes)node.links.sort((a,b)=>a-b);
 return nodes;
}
function isExpanse(s){return s.sectors.length===72;}
function supplyStation(s){return isExpanse(s)&&REGIONS.some(g=>g.start===s.location);}

// Campaign is a distinct optional game mode; sandbox and legacy saves keep their original rules.
const CAMPAIGN_CHAPTERS=[{"title":"I · La última frontera","target":0,"kind":"scan","crew":"ada","faction":"coalition","body":"Puerto Aurora recibe una transmisión de la expedición Hécate, desaparecida hace 87 años. Ada reconoce su propia firma de mantenimiento al final del mensaje. Alguien ha reparado AURORA antes de que existiera.","choices":[["Responder y compartir la señal",5,0,8],["Clasificar el mensaje y proteger la tripulación",0,5,-4],["Analizar la firma en privado",8,0,10]]},{"title":"II · Los que no regresaron","target":11,"kind":"battle","crew":"ian","faction":"guild","body":"En Ícaro una fragata minera sin tripulación exige un código de acceso. Ilan reconoce el patrón de ataque de su antiguo escuadrón. El cargamento contiene el último registro de Hécate.","choices":[["Entregar el registro a los mineros",4,0,8],["Proteger el convoy y sellar el registro",0,8,-4],["Conservar la tecnología del enemigo",8,0,12]]},{"title":"III · El jardín imposible","target":35,"kind":"eva","crew":"sam","faction":"archive","body":"Las raíces de Mnemosine conservan recuerdos de Samira que nunca escribió. Recupera una muestra mediante EVA o la expedición táctica. Si el equipo falla, existe un protocolo alternativo de análisis remoto.","choices":[["Compartir la muestra con el Archivo",8,0,7],["Destruir la muestra tras documentarla",0,8,-8],["Cultivar el tejido en contención",12,0,15]]},{"title":"IV · Las voces del vacío","target":45,"kind":"scan","crew":"leo","faction":"archive","body":"Una voz de Leo describe el colapso de AURORA con precisión. El médico confiesa que la tripulación fue elegida a partir de un registro anterior a sus nacimientos. Hécate podría ser la misma nave.","choices":[["Contar toda la verdad",8,0,9],["Informar solo al equipo médico",0,7,-6],["Contrastar el futuro con los registros",10,0,11]]},{"title":"V · La estrella muerta","target":55,"kind":"battle","crew":"nix","faction":"guild","body":"El observatorio de Erebus emite una señal de retorno, pero una nave de vigilancia guarda el núcleo. Nix admite que fue contratado para destruirlo. Es la única prueba de que Hécate regresó.","choices":[["Transmitir el núcleo a los aliados",8,0,8],["Aislar el núcleo y honrar el pacto",0,10,-8],["Integrar su información en AURORA",12,0,12]]},{"title":"VI · El horizonte negro","target":61,"kind":"scan","crew":"ada","faction":"coalition","body":"En Horizonte se abre una ventana de navegación que muestra la Tierra sin humanidad. Ada localiza una firma de AURORA idéntica a la de Hécate. Hay una salida, pero no todas las versiones del futuro pueden sobrevivir.","choices":[["Pedir ayuda a las facciones",6,0,6],["Aislar la ventana y preparar el cierre",0,10,-7],["Calibrar el motor para el cruce",10,0,10]]},{"title":"VII · Más allá del umbral","target":71,"kind":"battle","crew":"sam","faction":"archive","body":"El Umbral Negro responde con cinco voces: las de la tripulación. Una entidad protege el punto de transición. Tras neutralizarla, decide qué mundo recibirá el último mensaje de AURORA.","choices":[["Transmitir la verdad a la Tierra",8,0,6],["Sellar el umbral",0,8,-8],["Cruzar hacia el otro horizonte",12,0,15]]}];
const CAMPAIGN_DOSSIERS=[{"intro":"La estación de Puerto Aurora se queda sin iluminación durante nueve segundos. Al volver la corriente, una cinta magnética gira en un lector desconectado. El manifiesto de Hécate consta de cinco plazas, ninguna ocupada. La última línea contiene la matrícula de nuestra nave.","speaker":"Ada Voss","line":"No es una falsificación. El error de calibración de la firma es el mío. Nadie más trabaja así.","outcomes":["La Coalición difunde la cinta. Varias colonias responden con copias idénticas de la misma señal.","Ada guarda la cinta en una caja de herramientas y pide que nadie vuelva a reproducirla.","El análisis revela una marca temporal imposible: la transmisión termina después de nuestro próximo salto."]},{"intro":"Los astilleros de Ícaro han dejado de contestar. Entre los restos de la fundición, una fragata ejecuta una secuencia de identificación sin esperar respuesta. Sus bodegas emiten una señal de emergencia de Hécate. El contacto armado no parece distinguir entre una nave civil y una invasión.","speaker":"Ilan Rhee","line":"Ese código de ataque se retiró del servicio antes de que yo ingresara. Pero lo recuerdo. Recuerdo haberlo usado.","outcomes":["El Gremio recibe el manifiesto y encuentra una ruta de convoy abandonada.","Los mineros son evacuados. El registro queda bajo custodia y el piloto evita hablar del pasado.","Un módulo intacto reconoce a Ilan como comandante de una nave que jamás pilotó."]},{"intro":"Las imágenes orbitales muestran claros que cambian de forma cuando la cámara pierde el enfoque. El tejido vegetal está reproduciendo un compartimento de AURORA, incluidas las marcas de desgaste del suelo. Una muestra viable podría demostrar que no estamos ante una simple imitación.","speaker":"Samira Okafor","line":"Hay una mesa de laboratorio ahí abajo. Es la que tenía en mi primer trabajo. Incluso conserva la quemadura del borde.","outcomes":["El Archivo recibe una muestra aislada y confirma que conserva memoria de sucesos no registrados.","La descontaminación termina sin incidentes. En el último contenedor aparece una huella de mano por dentro.","La muestra cultivada reproduce el sonido de una puerta que aún no hemos instalado."]},{"intro":"En la nebulosa, el receptor devuelve un mensaje médico completo, con constantes vitales, hora y pronóstico. La grabación pertenece a un día que todavía no hemos vivido. El identificador del paciente coincide con AURORA. Leo pide hablar con el mando sin testigos.","speaker":"Leo Maren","line":"No me eligieron por mi experiencia. Me mostraron una lista con nuestros nombres. Estaba fechada antes de mi nacimiento.","outcomes":["El equipo comparte sus recuerdos y descubre coincidencias que nadie puede explicar.","Leo archiva el diagnóstico. La tripulación percibe su silencio, pero desconoce el motivo.","Las grabaciones futuras dejan de coincidir cuando alteramos deliberadamente una rutina a bordo."]},{"intro":"El sol de Erebus ya no produce luz visible. Su observatorio conserva un núcleo de navegación que identifica a Hécate como nave retornada. Una plataforma de vigilancia sigue defendiendo la instalación. Nix conoce el protocolo de destrucción del núcleo y su código de autorización.","speaker":"Nix Calder","line":"Mi contrato decía que era basura contaminada. Ahora sé que me pagaron para borrar a cinco personas.","outcomes":["El Gremio conserva una copia del núcleo. La prueba ya no depende de una sola nave.","Nix desactiva el transmisor y conserva el núcleo en una caja blindada.","El ordenador de AURORA reconoce el núcleo como una copia de su propia memoria."]},{"intro":"La estación Horizonte presenta dos rutas en el mismo volumen de espacio. Una devuelve las coordenadas terrestres habituales; la otra no registra emisiones humanas. Las dos llevan el mismo identificador de navegación. La firma de mantenimiento de la cinta de Puerto Aurora aparece en el panel de control.","speaker":"Ada Voss","line":"No tenemos un mapa del futuro. Tenemos dos mapas del presente. Y uno de ellos no contiene nuestra casa.","outcomes":["Las facciones intercambian observaciones y mantienen abierta una ventana de comunicación.","Los sistemas se aíslan. Los registros de Horizonte quedan fuera de la red de navegación.","Ada calcula una solución de cruce, aunque no puede garantizar qué lado será el de regreso."]},{"intro":"El Umbral no aparece en los sensores ópticos. Solo se revela cuando los cinco canales biométricos se sincronizan. Al otro lado se oye el sistema de avisos de AURORA, seguido de una petición de auxilio de Hécate. El último contacto hostil bloquea la única trayectoria estable.","speaker":"Samira Okafor","line":"Si la voz que pide ayuda es la nuestra, todavía podemos decidir qué hacemos con ella. Eso es lo único que no nos ha quitado.","outcomes":["AURORA prepara el mensaje final con todas las pruebas conservadas.","El equipo registra las coordenadas y prepara el cierre irreversible.","Los cinco puestos del puente confirman el cruce. La nave conserva una última copia de sus nombres."]}];
const CREW_PROFILES={"ada":["Ingeniera de sistemas y responsable de mantenimiento de AURORA.","Controla cada error para no tener que explicar el único que no comprende."],"ian":["Piloto de maniobras de emergencia.","Confía en sus reflejos incluso cuando reconoce trayectorias que nunca ha volado."],"sam":["Xenobióloga y especialista en memoria.","Su curiosidad es una defensa contra la posibilidad de que sus recuerdos no le pertenezcan."],"leo":["Médico de la expedición.","Protege la intimidad de la tripulación, incluso cuando el silencio empieza a perjudicarla."],"nix":["Especialista en señales y recuperación.","Conoce los contratos que sostienen la frontera y el precio de las pruebas que desaparecen."]};
function campaignArchive(s){return s.campaign?s.campaign.choices.map((choice,i)=>({chapter:CAMPAIGN_CHAPTERS[i].title,decision:CAMPAIGN_CHAPTERS[i].choices[choice][0],aftermath:CAMPAIGN_DOSSIERS[i].outcomes[choice]})):[];}
function crewEpilogue(s){if(!s.campaign||!s.victory)return [];return s.crew.map(c=>({name:c.name,status:c.health===0?'No sobrevivió a la expedición.':c.health<35?'Sobrevive, pero necesita recuperación médica.':c.stress>=75?'Sobrevive con secuelas psicológicas.':c.loyalty<35?'Sobrevive y decide abandonar el servicio.':'Sobrevive y conserva su puesto en AURORA.'}));}
const FACTIONS={"coalition":{"name":"Coalición de la Frontera","description":"Colonias humanas y redes de auxilio.","ports":[0,11,61]},"guild":{"name":"Gremio de Salvamento","description":"Mineros, rescatadores y astilleros.","ports":[21,51]},"archive":{"name":"Archivo de Mnemosine","description":"Investigadores de anomalías y memoria.","ports":[31,41]}};
const CAMPAIGN_BOSSES={"1":{"name":"Fragata Ícaro","hull":60,"shield":18,"damage":8,"pattern":["beam","charge","missile"]},"4":{"name":"Vigilante de Erebus","hull":78,"shield":24,"damage":11,"pattern":["missile","beam","charge","beam"]},"6":{"name":"Custodio del Umbral","hull":100,"shield":32,"damage":14,"pattern":["charge","beam","missile","beam"]}};
const COMBAT_ACTIONS={laser:{name:'Láser',cost:0},ion:{name:'Pulso iónico',cost:0},missile:{name:'Misil',cost:3},guard:{name:'Escudos',cost:0},repair:{name:'Reparación',cost:5}};
const CREW_SECRETS={ada:'La firma técnica de Hécate coincide con la suya.',ian:'Su antiguo escuadrón usaba los códigos de Ícaro.',sam:'Mnemosine conserva recuerdos que nunca vivió.',leo:'Los registros de selección anteceden a los nacimientos.',nix:'Fue contratado para destruir la prueba de Hécate.'};
function campaignInitial(){return {chapter:0,choices:[],reputation:{coalition:50,guild:50,archive:50},trades:{},battles:[],remote:false,battle:null};}
function campaignChapter(s){return s.campaign?CAMPAIGN_CHAPTERS[s.campaign.chapter]||null:null;}
function campaignFaction(s){return Object.keys(FACTIONS).find(k=>FACTIONS[k].ports.includes(s.location))||null;}
function campaignReady(s){const ch=campaignChapter(s),p=current(s);if(!ch||s.location!==ch.target||!p.scanned||s.field||s.pending||s.gameOver||s.campaign.battle)return false;return ch.kind==='scan'||(ch.kind==='battle'&&s.campaign.battles.includes(s.campaign.chapter))||(ch.kind==='eva'&&(p.sites.some(x=>x.outcome==='success')||s.campaign.remote));}
function campaignEnding(s){const c=s.campaign;if(!c||c.choices.length!==7)return null;const last=c.choices[6],study=c.choices.filter(x=>x===2).length,trust=c.choices.filter(x=>x===0).length;
 if(last===1)return {id:'seal',title:'Los guardianes del silencio',text:'AURORA sella la fractura. La Tierra no conocerá el precio de su supervivencia.'};
 if(last===2)return study>=4?{id:'become',title:'La nave que recuerda',text:'Hécate y AURORA se convierten en una sola memoria. Sus voces vuelven a llamar desde el otro lado.'}:{id:'cross',title:'Más allá del horizonte',text:'La tripulación cruza sin saber qué Tierra encontrará. Por primera vez, el futuro deja de estar escrito.'};
 return trust>=4?{id:'truth',title:'La última señal',text:'Las facciones reciben la verdad y conservan los nombres de los ausentes.'}:{id:'archive',title:'El atlas de los supervivientes',text:'La Tierra recibe una versión incompleta de la verdad. El archivo conserva las voces que no pudieron volver.'};
}
function campaignTrade(s,id){const c=s.campaign,k=campaignFaction(s);if(!c||!k||!current(s).scanned)return null;const rep=c.reputation[k],rate=rep>=65?1:rep<30?1.5:1.2;const costs={fuel:{data:-Math.ceil(8*rate),fuel:28},supplies:{parts:-Math.ceil(5*rate),oxygen:24,food:20},maintenance:{data:-Math.ceil(10*rate)}};return Object.hasOwn(costs,id)?{delta:costs[id],faction:k,remaining:3-(c.trades[s.location]||0)}:null;}
function campaignCache(s){if(!s.campaign)return;charge(s,{fuel:3,oxygen:2,food:1,parts:1});note(s,'BALIZA HÉCATE: reserva logística recuperada (+3 FTL, +2 O₂, +1 ración, +1 repuesto).','success');}
function campaignComplete(s,index){const c=s.campaign,ch=campaignChapter(s),choice=ch.choices[index];c.choices.push(index);c.reputation[ch.faction]=clamp(c.reputation[ch.faction]+(index===0?15:index===1?5:-10),0,100);charge(s,{data:choice[1],parts:choice[2],fuel:20,oxygen:14,food:8});for(const k of ['hull','engine','life','scanner'])s.systems[k]=clamp(s.systems[k]+30,0,100);personal(s,ch.crew,{stress:choice[3],loyalty:index===0?8:index===1?4:-3,morale:index===0?6:0});s.crew.forEach(x=>{x.fatigue=clamp(x.fatigue-25,0,100);x.stress=clamp(x.stress-12,0,100);});history(s,ch.title+' · '+choice[0]+' · '+CREW_SECRETS[ch.crew]);c.chapter++;note(s,'RELEVO DE MISIÓN: reservas y sistemas restaurados.','success');}
function combatIntel(s){const c=s.campaign,b=c?.battle,spec=CAMPAIGN_BOSSES[c?.chapter];return b&&spec?{...spec,intent:spec.pattern[b.round%spec.pattern.length],...b}:null;}
function battleTurn(s,id){const c=s.campaign,b=c.battle,z=CAMPAIGN_BOSSES[c.chapter],intent=z.pattern[b.round%z.pattern.length];let hit=0,block=0,disable=false;
 if(id==='laser')hit=17+Math.floor(engineeringEfficiency(s,'scanner')*4);else if(id==='ion'){hit=7;disable=true;b.shield=Math.max(0,b.shield-18);}else if(id==='missile')hit=31;else if(id==='guard'){block=18;b.playerShield=Math.min(35,b.playerShield+12);}else if(id==='repair'){s.systems.hull=clamp(s.systems.hull+18,0,100);block=4;}
 if(id==='missile')b.hull=Math.max(0,b.hull-hit);else{const absorbed=Math.min(b.shield,hit);b.shield-=absorbed;b.hull=Math.max(0,b.hull-(hit-absorbed));}
 b.round++;if(b.hull===0){c.battles.push(c.chapter);c.battle=null;charge(s,{parts:12,data:18,fuel:12});note(s,'CONTACTO NEUTRALIZADO: '+z.name+' · datos y repuestos recuperados.','success');ticking(s);return;}
 let incoming=intent==='charge'?0:intent==='missile'?z.damage+5:z.damage;if(disable)incoming=Math.max(0,incoming-8);incoming=Math.max(0,incoming-block);const absorb=Math.min(b.playerShield,incoming);b.playerShield-=absorb;s.systems.hull=clamp(s.systems.hull-incoming+absorb,0,100);if(intent==='charge'&&!disable)b.shield=Math.min(z.shield,b.shield+9);b.message='Maniobra '+COMBAT_ACTIONS[id].name+' · '+(incoming?'Impacto '+(incoming-absorb):'Sin daño al casco')+'.';
 if(s.systems.hull===0){s.gameOver=true;c.battle=null;note(s,'AURORA perdida durante el combate.','danger');}else if(b.round>=60){c.battle=null;note(s,'El contacto se retira temporalmente; vuelve a preparar el combate.','danger');ticking(s);}
}
function validateCampaign(s){const c=s.campaign;if(c===undefined)return true;const int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;if(!c||!isExpanse(s)||!int(c.chapter,0,7)||!Array.isArray(c.choices)||c.choices.length!==c.chapter||!c.choices.every(x=>int(x,0,2))||!c.reputation||Object.keys(c.reputation).length!==3||!Object.keys(FACTIONS).every(k=>int(c.reputation[k],0,100))||!c.trades||Array.isArray(c.trades)||!Object.entries(c.trades).every(([k,v])=>Object.values(FACTIONS).some(f=>f.ports.includes(Number(k)))&&int(v,1,3))||!Array.isArray(c.battles)||new Set(c.battles).size!==c.battles.length||!c.battles.every(x=>Object.hasOwn(CAMPAIGN_BOSSES,x)&&x<=c.chapter)||!([1,4,6].filter(x=>x<c.chapter).every(x=>c.battles.includes(x)))||typeof c.remote!=='boolean')return false;if(s.victory&&c.chapter!==7)return false;if(c.battle===null)return true;const b=c.battle,z=CAMPAIGN_BOSSES[c.chapter];return !!b&&!!z&&!s.field&&!s.pending&&!s.gameOver&&s.location===CAMPAIGN_CHAPTERS[c.chapter].target&&current(s).scanned&&!c.battles.includes(c.chapter)&&int(b.hull,1,z.hull)&&int(b.shield,0,z.shield)&&int(b.playerShield,0,35)&&int(b.round,0,59)&&typeof b.message==='string'&&b.message.length<=220;}

function initial(seed='404-ODYSSEY',mode='classic'){const expanded=mode==='expanse'||mode==='campaign';return {schemaVersion:VERSION,seed:String(seed).slice(0,80),day:1,turn:0,location:0,resources:{fuel:72,oxygen:90,food:75,parts:30,data:0},systems:{hull:100,engine:90,life:92,scanner:88},crew:CREW.map(c=>({...c,health:100,morale:75,fatigue:8,loyalty:70,stress:15,assignment:'auto'})),relations:initialRelations(),crewHistory:[],sectors:Array.from({length:expanded?72:24},(_,i)=>({... (expanded?expanseSector(seed,i):sector(seed,i)),visited:i===0})),galaxy:expanded?expanseGalaxy(seed):galaxy(seed),log:[{day:1,text:'La nave AURORA-404 abandona el espacio cartografiado. El mando es tuyo.',kind:'signal'}],pending:null,gameOver:false,victory:false,discoveries:0,expeditionHistory:[],narrative:narrativeInitial(),engineering:engineeringInitial(),...(mode==='campaign'?{campaign:campaignInitial()}: {})};}
const current=s=>s.sectors[s.location];
function note(s,text,kind='normal'){s.log.unshift({day:s.day,text,kind});s.log=s.log.slice(0,80);}
function rand(s,tag){return rng(`${s.seed}:${s.turn}:${tag}`)();}
function charge(s,amount){for(const [key,v] of Object.entries(amount))s.resources[key]=clamp(s.resources[key]+v,0,999);}
function ticking(s,cost=1){s.day+=cost;s.turn++;narrativeTick(s);charge(s,{oxygen:-Math.max(1,Math.ceil(2*cost/engineeringEfficiency(s,'life'))),food:-cost});engineeringTick(s,cost);s.crew.forEach(c=>{c.fatigue=clamp(c.fatigue+3*cost,0,100);c.morale=clamp(c.morale-(s.resources.food<15?4:0)-(c.stress>=75?2:0),0,100);c.stress=clamp(c.stress+(s.resources.oxygen<25?5:1)*cost,0,100)});if(s.resources.oxygen===0 || s.resources.food===0 || s.systems.hull===0 || s.crew.every(c=>c.health===0)){s.gameOver=true;note(s,'MISIÓN PERDIDA. Los sistemas vitales o la tripulación han colapsado.','danger');}}
function addEvent(s){const place=current(s);const r=rand(s,'event');
 // Contextual encounters are distinct from the generic jump event deck.
 if(r>.65&&r<.82){
 const local={
 'Océano subglacial':{title:'Voces bajo el hielo',body:'El sonar detecta una cavidad que repite el ritmo cardíaco de la tripulación.',options:[{label:'Enviar sonda acústica',delta:{parts:-3,data:10},morale:-2},{label:'Mantener distancia',delta:{},morale:1}]},
 'Desierto cristalino':{title:'Tormenta de sílice',body:'Una nube de partículas abrasivas se aproxima a la órbita de espera.',options:[{label:'Desviar potencia a los escudos',delta:{fuel:-4},morale:2},{label:'Atravesar el frente',delta:{},damage:6}]},
 'Mundo selvático':{title:'Polen en la esclusa',body:'Los filtros registran moléculas que imitan señales neuronales humanas.',options:[{label:'Aislar y analizar',delta:{oxygen:-5,data:9},crewEffects:{sam:{stress:7}}},{label:'Purgar la esclusa',delta:{},damage:2}]},
 'Luna volcánica':{title:'Erupción magnética',body:'Un pulso térmico arrastra material de alto valor hacia la órbita.',options:[{label:'Recuperar fragmentos',delta:{parts:6,fuel:-3},damage:3},{label:'Alejarse del penacho',delta:{}}]},
 'Gigante gaseoso':{title:'La tormenta inmóvil',body:'Un vórtice gira en contra de la circulación atmosférica prevista.',options:[{label:'Registrar la anomalía',delta:{oxygen:-3,data:8}},{label:'No acercarse',delta:{}}]},
 'Planeta errante':{title:'Baliza sin estrella',body:'Un faro enterrado sigue emitiendo sin una fuente de energía conocida.',options:[{label:'Descifrar la transmisión',delta:{parts:-2,data:11},crewEffects:{nix:{stress:8}}},{label:'Silenciar el receptor',delta:{},morale:-1}]},
 'Ruinas orbitales':{title:'El carguero vacío',body:'Una nave de suministro deriva con todas las luces encendidas. No responde nadie.',options:[{label:'Recuperar provisiones',delta:{food:10,parts:4,fuel:-3},morale:-2},{label:'No acoplar',delta:{}}]}
 }[place.biome];if(local){s.pending=local;return;}
 }
 if(s.crew.some(c=>c.stress>70)||Math.min(...Object.values(s.relations))<25){
 const rivals=PAIRS.map(k=>({ids:k.split(':'),v:s.relations[k]})).sort((a,b)=>a.v-b.v)[0];
 const [a,b]=rivals.ids,ca=s.crew.find(c=>c.id===a),cb=s.crew.find(c=>c.id===b);
 if(r<.60){s.pending={title:'FRACTURA EN LA TRIPULACIÓN',body:`${ca.name} y ${cb.name} discrepan sobre los riesgos. La tensión amenaza la coordinación.`,options:[
 {label:`Escuchar a ${ca.name}`,delta:{},crewEffects:{[a]:{loyalty:9,stress:-8},[b]:{loyalty:-7,stress:9}},relations:[[a,b,-9]]},
 {label:`Escuchar a ${cb.name}`,delta:{},crewEffects:{[b]:{loyalty:9,stress:-8},[a]:{loyalty:-7,stress:9}},relations:[[a,b,-9]]},
 {label:'Mediar (3 raciones)',delta:{food:-3},crewEffects:{[a]:{stress:-12,morale:4},[b]:{stress:-12,morale:4}},relations:[[a,b,15]]}
 ]};return;}
 }
if(r<.22){s.pending={title:'Señal de socorro',body:'Una baliza solicita auxilio. El desvío consume combustible y podría salvar vidas.',options:[{label:'Acudir al rescate',delta:{fuel:-8,parts:7,data:5},morale:8},{label:'Mantener rumbo',delta:{},morale:-9}]};}else if(r<.44){s.pending={title:'Contaminación del aire',body:'Un filtro contaminado compromete el oxígeno. Reparar exige piezas.',options:[{label:'Cambiar filtros',delta:{parts:-6,oxygen:19}},{label:'Aislar cubierta',delta:{oxygen:-13},morale:-7}]};}else if(r<.65){s.pending={title:'Conflicto en el puente',body:'Ilan exige acelerar mientras Samira insiste en estudiar la anomalía.',options:[{label:'Apoyar a Samira',delta:{data:7,fuel:-4},morale:-3},{label:'Apoyar a Ilan',delta:{fuel:6},morale:-4},{label:'Reunir a la tripulación',delta:{food:-4},morale:6}]};}else if(place.anomaly){s.pending={title:'Artefacto desconocido',body:`Una estructura imposible flota cerca de ${place.name}. Su emisión desafía los modelos conocidos.`,options:[{label:'Estudiar a distancia',delta:{data:12,oxygen:-5}},{label:'Abordar el artefacto',delta:{data:24,parts:-9},damage:9},{label:'No arriesgar la nave',delta:{},morale:-3}]};}else{note(s,'El salto revela extrañas emisiones, pero ningún peligro inmediato.','signal');}}
function copy(s){return structuredClone(s);}
function fail(msg){return {ok:false,error:msg};}
function missionEnding(s){
 if(s.campaign){const ending=campaignEnding(s);if(ending)return ending;}
 const a=s.narrative.arcs, done=STORY_ARCS.every(x=>a[x.id].stage===4);
 if(!done)return {id:'atlas',title:'El atlas incompleto',text:'La humanidad recibe el mapa. Algunas señales continúan sin explicación.'};
 if(a.threshold.resolution==='study')return {id:'crossing',title:'Más allá del umbral',text:'El motor abre una ruta que no figura en ningún mapa. AURORA ya no está sola.'};
 if(a.threshold.resolution==='seal')return {id:'guardian',title:'Los guardianes del silencio',text:'El atlas conserva una ausencia deliberada. La frontera queda sellada.'};
 if(a.garden.resolution==='study')return {id:'memory',title:'El jardín recuerda',text:'El atlas contiene recuerdos de una humanidad que aún no existe.'};
 return {id:'signal',title:'La última señal',text:'Los supervivientes transmiten la verdad. Desde la Tierra llega una respuesta imposible.'};
}
// EVA: eight fixed, authored levels. Movement, collision and loot are authoritative in the engine.
const FIELD_MAPS={
 "ice": {
  "name": "Estación bajo el hielo",
  "description": "Una fractura conecta la esclusa con un laboratorio sepultado.",
  "palette": [
   "#142c3e",
   "#25475b",
   "#558598",
   "#a5d9e9",
   "#1c697e"
  ],
  "rows": [
   "#################",
   "#S....#....L....#",
   "#.##..#.######..#",
   "#..#..#.....C#..#",
   "##.#..#####..####",
   "#..#......#..D.O#",
   "#..####.#.#..####",
   "#K......#....M..#",
   "#..~~~..#####...#",
   "#.....PPP.......#",
   "#################"
  ]
 },
 "desert": {
  "name": "Complejo de sílice",
  "description": "Ruinas mineras rodeadas por dunas abrasivas y un santuario clausurado.",
  "palette": [
   "#30271e",
   "#554537",
   "#8d6a48",
   "#d9bd80",
   "#955b36"
  ],
  "rows": [
   "#################",
   "#S...#.......#O##",
   "#.##.#.#####.#D.#",
   "#....#....L#....#",
   "####.####..###..#",
   "#....C..#.......#",
   "#.#####.#####.###",
   "#K....#.....#...#",
   "#..~~~..###.PPP.#",
   "#.....M.........#",
   "#################"
  ]
 },
 "forest": {
  "name": "Invernadero de los ausentes",
  "description": "Raíces y túneles de mantenimiento rodean una muestra imposible.",
  "palette": [
   "#142f27",
   "#25483a",
   "#58765a",
   "#a0ce8b",
   "#467748"
  ],
  "rows": [
   "#################",
   "#S..L....#...#O##",
   "###.###..#..##D.#",
   "#...#....#..#...#",
   "#.#.#.##.#..#...#",
   "#.#.#....#..#...#",
   "#.#.####.#..#C..#",
   "#K#......#..##..#",
   "#...~~~.....PPP.#",
   "#.....M.........#",
   "#################"
  ]
 },
 "lava": {
  "name": "Fundición de ceniza",
  "description": "Galerías de extracción junto a una cámara térmica inestable.",
  "palette": [
   "#30232b",
   "#55333b",
   "#82605b",
   "#e9b079",
   "#b84d38"
  ],
  "rows": [
   "#################",
   "#S......#....#O.#",
   "#.####..#.#####D#",
   "#....#..#...C...#",
   "####.#..####.####",
   "#L...#..........#",
   "#.######.###.##.#",
   "#K.......#...#M.#",
   "#..~~~...#.PPP..#",
   "#...............#",
   "#################"
  ]
 },
 "rogue": {
  "name": "Santuario sin estrella",
  "description": "Pasillos excavados en roca negra. La baliza se activa sin energía.",
  "palette": [
   "#202338",
   "#383e53",
   "#67718b",
   "#b8bde2",
   "#604b83"
  ],
  "rows": [
   "#################",
   "#S...#.....#..#O#",
   "#.##.#.###.#.##D#",
   "#....#.#L#.#....#",
   "##.###.#.#.####.#",
   "#K.....#.#......#",
   "#.######.####.#.#",
   "#....C.......#..#",
   "#.~~~.#####..PPP#",
   "#.....M.........#",
   "#################"
  ]
 },
 "station": {
  "name": "Estación orbital abandonada",
  "description": "Esclusas, enfermería, sala de servidores y puente de comunicaciones.",
  "palette": [
   "#192b34",
   "#354754",
   "#667c87",
   "#a4d5ce",
   "#3e7882"
  ],
  "rows": [
   "#################",
   "#S....#..L......#",
   "#.##..#..####...#",
   "#.....#.....#...#",
   "###.#######.#.###",
   "#K..#C......#...#",
   "#.#.#.#######.#D#",
   "#.#...........#O#",
   "#.####.~~~.##.###",
   "#M.....PPP......#",
   "#################"
  ]
 },
 "wreck": {
  "name": "Pecio de la flota perdida",
  "description": "Un carguero sin tripulación, con mamparos dañados y una bodega sellada.",
  "palette": [
   "#282733",
   "#3c4050",
   "#777687",
   "#e2c89e",
   "#8f634b"
  ],
  "rows": [
   "#################",
   "#S....#.....#..##",
   "#.###.#.###.#.#O#",
   "#...#...#L#...#D#",
   "###.#####.#####.#",
   "#K....C.........#",
   "#.#######.####..#",
   "#.......#....#..#",
   "#..~~~..#.PPP#..#",
   "#M..............#",
   "#################"
  ]
 },
 "gas": {
  "name": "Plataforma de investigación atmosférica",
  "description": "Una plataforma suspendida sobre las capas altas del gigante gaseoso.",
  "palette": [
   "#282c44",
   "#424866",
   "#747da4",
   "#c9c3e9",
   "#725eaa"
  ],
  "rows": [
   "#################",
   "#S...#......L...#",
   "#.##.#.######...#",
   "#....#......#...#",
   "####.#####..###.#",
   "#K..C....#......#",
   "#.#####..#.####D#",
   "#.....#....#..#O#",
   "#.~~~.####.#.####",
   "#M.......PPP....#",
   "#################"
  ]
 },
 "cryo": {
  "name": "Cripta de refrigeración",
  "description": "Cámaras criogénicas y laboratorio en cuarentena.",
  "palette": [
   "#142c3e",
   "#25475b",
   "#558598",
   "#a5d9e9",
   "#1c697e"
  ],
  "rows": [
   "#################",
   "#S..L......#.#O##",
   "#.########.#.#D.#",
   "#....K...#.#....#",
   "####.###.#.####.#",
   "#A...#...#...C..#",
   "#.####.#####.##.#",
   "#...M..#...#....#",
   "#.###..#.#.~~~..#",
   "#H.......#..PPP.#",
   "#################"
  ]
 },
 "refinery": {
  "name": "Refinería de la noche",
  "description": "Tuberías de presión y depósitos sellados.",
  "palette": [
   "#30232b",
   "#55333b",
   "#82605b",
   "#e9b079",
   "#b84d38"
  ],
  "rows": [
   "#################",
   "#S....#L.....#O##",
   "#.##..#.####.#D.#",
   "#..#..#.#..#....#",
   "#..#....#..###..#",
   "#K.######....#..#",
   "#...C....###.#..#",
   "#.###.##...#....#",
   "#A....#M...~~~..#",
   "#H..........PPP.#",
   "#################"
  ]
 },
 "ossuary": {
  "name": "Osario de los ecos",
  "description": "Archivo mineral y cámara ritual.",
  "palette": [
   "#202338",
   "#383e53",
   "#67718b",
   "#b8bde2",
   "#604b83"
  ],
  "rows": [
   "#################",
   "#S..#......L...##",
   "#.#.#.########..#",
   "#.#...#....C.#..#",
   "#.#####.####.#..#",
   "#K....#....#.#..#",
   "#.###.####.#.####",
   "#A..#M.....#..DO#",
   "#.#.####.###.####",
   "#H....~~~...PPP.#",
   "#################"
  ]
 },
 "relay": {
  "name": "Relé de las voces futuras",
  "description": "Antena de emergencia y servidores imposibles.",
  "palette": [
   "#282c44",
   "#424866",
   "#747da4",
   "#c9c3e9",
   "#725eaa"
  ],
  "rows": [
   "#################",
   "#S......#....#O##",
   "#.#####.#.##.#D.#",
   "#...L.#.#..#....#",
   "###.#.#.##.###..#",
   "#K..#.#......C..#",
   "#.###.######.##.#",
   "#A..#....M.#....#",
   "#.#.####.#.~~~..#",
   "#H.......#..PPP.#",
   "#################"
  ]
 }
};
const FIELD_DIRECTIONS={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
const HORROR_MAPS={"ice":{"name":"Estación bajo el hielo","description":"Una fractura conecta la esclusa con un laboratorio sepultado.","palette":["#142c3e","#25475b","#558598","#a5d9e9","#1c697e"],"rows":["#################","#SA...#....L....#","#.##..#.######..#","#..#..#.....C#..#","##.#..#####..####","#..#......#..D.O#","#..####.#.#..####","#K......#....M..#","#..~~~..#####...#","#H....PPP.......#","#################"]},"desert":{"name":"Complejo de sílice","description":"Ruinas mineras rodeadas por dunas abrasivas y un santuario clausurado.","palette":["#30271e","#554537","#8d6a48","#d9bd80","#955b36"],"rows":["#################","#SA..#.......#O##","#.##.#.#####.#D.#","#....#....L#....#","####.####..###..#","#....C..#.......#","#.#####.#####.###","#K...H#.....#...#","#..~~~..###.PPP.#","#.....M.........#","#################"]},"forest":{"name":"Invernadero de los ausentes","description":"Raíces y túneles de mantenimiento rodean una muestra imposible.","palette":["#142f27","#25483a","#58765a","#a0ce8b","#467748"],"rows":["#################","#SA.L....#...#O##","###.###..#..##D.#","#...#....#..#...#","#.#.#.##.#..#...#","#.#.#....#..#...#","#.#.####.#..#C..#","#K#......#..##..#","#...~~~.....PPP.#","#H....M.........#","#################"]},"lava":{"name":"Fundición de ceniza","description":"Galerías de extracción junto a una cámara térmica inestable.","palette":["#30232b","#55333b","#82605b","#e9b079","#b84d38"],"rows":["#################","#SA.....#....#O.#","#.####..#.#####D#","#....#..#...C...#","####.#..####.####","#L...#..........#","#.######.###.##.#","#K......H#...#M.#","#..~~~...#.PPP..#","#...............#","#################"]},"rogue":{"name":"Santuario sin estrella","description":"Pasillos excavados en roca negra. La baliza se activa sin energía.","palette":["#202338","#383e53","#67718b","#b8bde2","#604b83"],"rows":["#################","#SA..#.....#..#O#","#.##.#.###.#.##D#","#....#.#L#.#....#","##.###.#.#.####.#","#K.....#.#......#","#.######.####.#.#","#....C.H.....#..#","#.~~~.#####..PPP#","#.....M.........#","#################"]},"station":{"name":"Estación orbital abandonada","description":"Esclusas, enfermería, sala de servidores y puente de comunicaciones.","palette":["#192b34","#354754","#667c87","#a4d5ce","#3e7882"],"rows":["#################","#SA...#..L......#","#.##..#..####...#","#.....#.....#...#","###.#######.#.###","#K..#C......#...#","#.#.#.#######.#D#","#H#...........#O#","#.####.~~~.##.###","#M.....PPP......#","#################"]},"wreck":{"name":"Pecio de la flota perdida","description":"Un carguero sin tripulación, con mamparos dañados y una bodega sellada.","palette":["#282733","#3c4050","#777687","#e2c89e","#8f634b"],"rows":["#################","#SA...#.....#..##","#.###.#.###.#.#O#","#...#...#L#...#D#","###.#####.#####.#","#K....C.........#","#.#######.####..#","#......H#....#..#","#..~~~..#.PPP#..#","#M..............#","#################"]},"gas":{"name":"Plataforma de investigación atmosférica","description":"Una plataforma suspendida sobre las capas altas del gigante gaseoso.","palette":["#282c44","#424866","#747da4","#c9c3e9","#725eaa"],"rows":["#################","#SA..#......L...#","#.##.#.######...#","#....#......#...#","####.#####..###.#","#K..C....#......#","#.#####..#.####D#","#....H#....#..#O#","#.~~~.####.#.####","#M.......PPP....#","#################"]},"cryo":{"name":"Cripta de refrigeración","description":"Cámaras criogénicas y laboratorio en cuarentena.","palette":["#142c3e","#25475b","#558598","#a5d9e9","#1c697e"],"rows":["#################","#ST.L......#.#O##","#.########.#.#D.#","#....K...#.#....#","####.###.#.####.#","#A...#...#...C..#","#.####.#####.##.#","#...M..#...#....#","#.###..#.#.~~~..#","#H.......#..PPP.#","#################"]},"refinery":{"name":"Refinería de la noche","description":"Tuberías de presión y depósitos sellados.","palette":["#30232b","#55333b","#82605b","#e9b079","#b84d38"],"rows":["#################","#S....#L.....#O##","#.##..#.####.#D.#","#..#..#.#..#....#","#..#....#..###..#","#K.######....#..#","#...C....###.#..#","#.###.##...#....#","#A....#M...~~~..#","#H..........PPP.#","#################"]},"ossuary":{"name":"Osario de los ecos","description":"Archivo mineral y cámara ritual.","palette":["#202338","#383e53","#67718b","#b8bde2","#604b83"],"rows":["#################","#ST.#......L...##","#.#.#.########..#","#.#...#....C.#..#","#.#####.####.#..#","#K....#....#.#..#","#.###.####.#.####","#A..#M.....#..DO#","#.#.####.###.####","#H....~~~...PPP.#","#################"]},"relay":{"name":"Relé de las voces futuras","description":"Antena de emergencia y servidores imposibles.","palette":["#282c44","#424866","#747da4","#c9c3e9","#725eaa"],"rows":["#################","#ST.....#....#O##","#.#####.#.##.#D.#","#...L.#.#..#....#","###.#.#.##.###..#","#K..#.#......C..#","#.###.######.##.#","#A..#....M.#....#","#.#.####.#.~~~..#","#H.......#..PPP.#","#################"]}};
const FIELD_THREATS={"ice":{"type":"drone","name":"Centinela criogénico","code":2,"log":"El hielo responde en canal 2. Fecha de mañana.","damage":16},"desert":{"type":"drone","name":"Sonda de extracción","code":1,"log":"Canal 1. Nadie volvió de la cámara.","damage":16},"forest":{"type":"stalker","name":"Raíz ambulante","code":3,"log":"Frecuencia 3. La muestra conoce nuestros nombres.","damage":18},"lava":{"type":"drone","name":"Autómata térmico","code":2,"log":"Canal 2. Todas las siluetas parecen humanas.","damage":16},"rogue":{"type":"echo","name":"Sombra de Erebus","code":1,"log":"Canal 1. Una llamada de AURORA de hace 87 años.","damage":20},"station":{"type":"drone","name":"Unidad de cuarentena","code":3,"log":"Canal 3. No abras las puertas tras el silencio.","damage":16},"wreck":{"type":"stalker","name":"El pasajero","code":2,"log":"Canal 2. El manifiesto contiene a nuestra tripulación.","damage":18},"gas":{"type":"echo","name":"Eco atmosférico","code":1,"log":"Canal 1. El ruido responde antes de preguntar.","damage":20},"cryo":{"type":"stalker","name":"Paciente cero","code":3,"log":"Canal 3. La cámara vacía tiene pulso.","damage":18},"refinery":{"type":"drone","name":"Vigilante de presión","code":1,"log":"Canal 1. Las tuberías hablan sin aire.","damage":16},"ossuary":{"type":"echo","name":"El archivista","code":2,"log":"Canal 2. Los huesos llevan la fecha de la misión.","damage":20},"relay":{"type":"echo","name":"La transmisión","code":3,"log":"Canal 3. No respondas a tu propia voz.","damage":20}};
// Authored decorative fixtures are mounted in walls; they cannot change collision or routes.
const FIELD_FIXTURES={"ice":[[2,2,"cryopod"],[3,2,"cryopod"],[6,3,"console"],[9,4,"coolant"],[10,4,"coolant"]],"desert":[[2,2,"drill"],[5,3,"ore"],[8,2,"drill"],[8,5,"ore"],[12,6,"console"]],"forest":[[4,3,"roots"],[5,2,"planter"],[9,3,"roots"],[12,5,"planter"],[13,7,"roots"]],"lava":[[2,2,"furnace"],[5,3,"pipes"],[8,2,"furnace"],[10,4,"pipes"],[13,6,"console"]],"rogue":[[5,2,"idol"],[7,3,"glyph"],[9,3,"idol"],[11,4,"glyph"],[8,8,"glyph"]],"station":[[2,2,"locker"],[3,2,"locker"],[6,3,"console"],[10,4,"server"],[12,6,"medbay"]],"wreck":[[2,2,"wreckage"],[3,2,"wreckage"],[8,3,"locker"],[10,3,"console"],[13,7,"wreckage"]],"gas":[[5,2,"antenna"],[8,2,"console"],[9,2,"server"],[12,3,"antenna"],[11,7,"pipes"]],"cryo":[[2,2,"cryopod"],[3,2,"cryopod"],[4,2,"cryopod"],[9,3,"console"],[11,6,"coolant"]],"refinery":[[2,2,"pipes"],[6,2,"furnace"],[8,2,"pipes"],[8,5,"console"],[6,7,"furnace"]],"ossuary":[[4,2,"idol"],[6,3,"glyph"],[8,4,"ossuary"],[11,5,"ossuary"],[13,6,"idol"]],"relay":[[2,2,"server"],[3,2,"server"],[6,3,"console"],[8,3,"antenna"],[11,7,"server"]],"cryo-lower":[[2,2,"cryopod"],[3,2,"cryopod"],[6,3,"coolant"],[8,4,"medbay"],[12,4,"console"]],"ossuary-lower":[[5,2,"idol"],[7,2,"ossuary"],[8,2,"ossuary"],[9,3,"glyph"],[13,6,"idol"]],"relay-lower":[[2,2,"server"],[3,2,"server"],[8,3,"antenna"],[6,5,"console"],[10,6,"server"]]};
function fieldFixtures(f){if(f.layoutRevision===2)return [];return FIELD_FIXTURES[f.map+(f.horror?.deck===1?'-lower':'')]||[];}
const FIELD_ANNEXES={"cryo":{"name":"Cripta · cámara de muestras","palette":["#142c3e","#25475b","#558598","#a5d9e9","#1c697e"],"rows":["#################","#T....#.........#","#.##..#.#######.#","#..#..#.....#...#","#..#..#####.#.#.#","#..#........#.#.#","#..######.###.#.#","#....~~~......#.#","###.###########.#","#..............X#","#################"]},"ossuary":{"name":"Osario · cámara de los nombres","palette":["#202338","#383e53","#67718b","#b8bde2","#604b83"],"rows":["#################","#T...#..........#","#.##.#.#######..#","#....#...#...#..#","####.###.#.#.#..#","#......#...#....#","#.####.#####.##.#","#.~~~#..........#","#....#######.##.#","#............#X.#","#################"]},"relay":{"name":"Relé · archivo de transmisiones","palette":["#282c44","#424866","#747da4","#c9c3e9","#725eaa"],"rows":["#################","#T......#.......#","#.#####.#.#####.#","#.....#.#.....#.#","###.#.#.#####.#.#","#...#.#.......#.#","#.###.#######.#.#","#...#.....~~~.#.#","#.#.#########.#.#","#..............X#","#################"]}};

// Authored revision 2. Omitted revision retains original active EVA geometry.
const ROOM_MAPS={"ice":{"name":"Estación bajo el hielo","description":"Una fractura conecta la esclusa con un laboratorio sepultado.","palette":["#142c3e","#25475b","#558598","#a5d9e9","#1c697e"],"rows":["#################","#SA...#.##..#...#","#...##......D..O#","#.M...#...L.#...#","#.....#.....#####","###.#####.#######","#.....#.........#","#.....#.C....PPP#","#.K.......H.##..#","#.....#.~~~.....#","#################"]},"desert":{"name":"Complejo de sílice","description":"Ruinas mineras rodeadas por dunas abrasivas y un santuario clausurado.","palette":["#30271e","#554537","#8d6a48","#d9bd80","#955b36"],"rows":["#################","#SA..#.###..#####","#......~~...#####","#.M###.~..L.#####","#....#......#####","##.######.#######","#..###.#.##.#...#","#.K....#..H.#...#","#...........D..O#","#..C...#.PPP#...#","#################"]},"forest":{"name":"Invernadero de los ausentes","description":"Raíces y túneles de mantenimiento rodean una muestra imposible.","palette":["#142f27","#25483a","#58765a","#a0ce8b","#467748"],"rows":["#################","#SA..#####..#####","#.........L.#####","#.M....#....#####","####.###....#####","#......###.######","#..~##.#.C..#...#","#..~##.#.##.#...#","#.K~........D..O#","#....H.#.PPP#...#","#################"]},"lava":{"name":"Fundición de ceniza","description":"Galerías de extracción junto a una cámara térmica inestable.","palette":["#30232b","#55333b","#82605b","#e9b079","#b84d38"],"rows":["#################","#SA.###.##..#...#","#.....#...L.#..O#","#...........D...#","#.M...#.....#####","###.######.######","#....~~~#.......#","#..###..#.H.....#","#.K.........###.#","#......C#....PPP#","#################"]},"rogue":{"name":"Santuario sin estrella","description":"Pasillos excavados en roca negra. La baliza se activa sin energía.","palette":["#202338","#383e53","#67718b","#b8bde2","#604b83"],"rows":["#################","#SA..#.###..#####","#......~~...#####","#.M###.~..L.#####","#....#......#####","##.######.#######","#..###.#.##.#...#","#.K....#..H.#...#","#...........D..O#","#..C...#.PPP#...#","#################"]},"station":{"name":"Estación orbital abandonada","description":"Esclusas, enfermería, sala de servidores y puente de comunicaciones.","palette":["#192b34","#354754","#667c87","#a4d5ce","#3e7882"],"rows":["#################","#SA...#.##..#...#","#...##......D..O#","#.M...#...L.#...#","#.....#.....#####","###.#####.#######","#.....#.........#","#.....#.C....PPP#","#.K.......H.##..#","#.....#.~~~.....#","#################"]},"wreck":{"name":"Pecio de la flota perdida","description":"Un carguero sin tripulación, con mamparos dañados y una bodega sellada.","palette":["#282733","#3c4050","#777687","#e2c89e","#8f634b"],"rows":["#################","#SA.###.##..#...#","#.....#...L.#..O#","#...........D...#","#.M...#.....#####","###.######.######","#....~~~#.......#","#..###..#.H.....#","#.K.........###.#","#......C#....PPP#","#################"]},"gas":{"name":"Plataforma de investigación atmosférica","description":"Una plataforma suspendida sobre las capas altas del gigante gaseoso.","palette":["#282c44","#424866","#747da4","#c9c3e9","#725eaa"],"rows":["#################","#SA..#####..#####","#.........L.#####","#.M....#....#####","####.###....#####","#......###.######","#..~##.#.C..#...#","#..~##.#.##.#...#","#.K~........D..O#","#....H.#.PPP#...#","#################"]},"cryo":{"name":"Cripta de refrigeración","description":"Cámaras criogénicas y laboratorio en cuarentena.","palette":["#142c3e","#25475b","#558598","#a5d9e9","#1c697e"],"rows":["#################","#SA...#.##..#...#","#T..##......D..O#","#.M...#...L.#...#","#.....#.....#####","###.#####.#######","#.....#.........#","#.....#.C....PPP#","#.K.......H.##..#","#.....#.~~~.....#","#################"]},"refinery":{"name":"Refinería de la noche","description":"Tuberías de presión y depósitos sellados.","palette":["#30232b","#55333b","#82605b","#e9b079","#b84d38"],"rows":["#################","#SA.###.##..#...#","#.....#...L.#..O#","#...........D...#","#.M...#.....#####","###.######.######","#....~~~#.......#","#..###..#.H.....#","#.K.........###.#","#......C#....PPP#","#################"]},"ossuary":{"name":"Osario de los ecos","description":"Archivo mineral y cámara ritual.","palette":["#202338","#383e53","#67718b","#b8bde2","#604b83"],"rows":["#################","#SA..#.###..#####","#T.....~~...#####","#.M###.~..L.#####","#....#......#####","##.######.#######","#..###.#.##.#...#","#.K....#..H.#...#","#...........D..O#","#..C...#.PPP#...#","#################"]},"relay":{"name":"Relé de las voces futuras","description":"Antena de emergencia y servidores imposibles.","palette":["#282c44","#424866","#747da4","#c9c3e9","#725eaa"],"rows":["#################","#SA..#####..#####","#T........L.#####","#.M....#....#####","####.###....#####","#......###.######","#..~##.#.C..#...#","#..~##.#.##.#...#","#.K~........D..O#","#....H.#.PPP#...#","#################"]}};
const ROOM_ANNEXES={"cryo":{"name":"Cripta · cámara de muestras","palette":["#142c3e","#25475b","#558598","#a5d9e9","#1c697e"],"rows":["#################","#T....#.##..#...#","#...##.........X#","#.....#.....#...#","#.....#.....#####","###.#####.#######","#.....#.........#","#.....#.........#","#...........##..#","#.....#.~~~.....#","#################"]},"ossuary":{"name":"Osario · cámara de los nombres","palette":["#202338","#383e53","#67718b","#b8bde2","#604b83"],"rows":["#################","#T...#.###..#####","#......~~...#####","#..###.~....#####","#....#......#####","##.######.#######","#..###.#.##.#...#","#......#....#...#","#..............X#","#......#....#...#","#################"]},"relay":{"name":"Relé · archivo de transmisiones","palette":["#282c44","#424866","#747da4","#c9c3e9","#725eaa"],"rows":["#################","#T...#####..#####","#...........#####","#......#....#####","####.###....#####","#......###.######","#..~##.#....#...#","#..~##.#.##.#...#","#..~...........X#","#......#....#...#","#################"]}};
const ROOM_PROPS={"ice":[[4,2,2,1,"cryo"],[8,1,2,1,"lab"],[12,8,2,1,"coolant"]],"desert":[[3,3,2,1,"locker"],[3,6,3,1,"drill"],[7,1,3,1,"ore"],[9,6,2,1,"console"]],"forest":[[5,1,2,1,"planter"],[4,6,2,2,"root"],[8,1,2,1,"lab"],[9,7,2,1,"planter"]],"lava":[[4,1,2,1,"pipes"],[3,7,3,1,"furnace"],[8,1,2,1,"console"],[12,8,3,1,"furnace"]],"rogue":[[3,3,2,1,"idol"],[3,6,3,1,"altar"],[7,1,3,1,"idol"],[9,6,2,1,"glyph"]],"station":[[4,2,2,1,"locker"],[8,1,2,1,"console"],[12,8,2,1,"server"]],"wreck":[[4,1,2,1,"wreck"],[3,7,3,1,"cargo"],[8,1,2,1,"console"],[12,8,3,1,"wreck"]],"gas":[[5,1,2,1,"console"],[4,6,2,2,"pipes"],[8,1,2,1,"antenna"],[9,7,2,1,"server"]],"cryo":[[4,2,2,1,"cryo"],[8,1,2,1,"lab"],[12,8,2,1,"coolant"]],"refinery":[[4,1,2,1,"pipes"],[3,7,3,1,"furnace"],[8,1,2,1,"pump"],[12,8,3,1,"tank"]],"ossuary":[[3,3,2,1,"idol"],[3,6,3,1,"ossuary"],[7,1,3,1,"altar"],[9,6,2,1,"glyph"]],"relay":[[5,1,2,1,"server"],[4,6,2,2,"server"],[8,1,2,1,"antenna"],[9,7,2,1,"console"]],"cryo-lower":[[4,2,2,1,"cryo"],[8,1,2,1,"lab"],[12,8,2,1,"cryo"]],"ossuary-lower":[[3,3,2,1,"idol"],[3,6,3,1,"ossuary"],[7,1,3,1,"altar"],[9,6,2,1,"ossuary"]],"relay-lower":[[5,1,2,1,"server"],[4,6,2,2,"server"],[8,1,2,1,"antenna"],[9,7,2,1,"console"]]};
const ROOM_AREAS={"ice":[[1,1,5,4,"ESCLUSA"],[1,6,5,4,"ENFERMERÍA"],[7,1,5,4,"LABORATORIO"],[7,6,9,4,"REFRIGERACIÓN"],[13,1,3,3,"CÁMARA SELLADA"]],"desert":[[1,1,4,4,"CONTROL"],[1,6,6,4,"EXCAVACIÓN"],[6,1,6,4,"PROSPECCIÓN"],[8,6,4,4,"ALMACÉN"],[13,6,3,4,"CÁMARA SELLADA"]],"forest":[[1,1,6,3,"ACCESO"],[1,5,6,5,"INVERNADERO"],[8,1,4,4,"CULTIVO"],[8,6,4,4,"RAÍZ"],[13,6,3,4,"CÁMARA SELLADA"]],"lava":[[1,1,5,4,"VENTILACIÓN"],[1,6,7,4,"CONTROL"],[7,1,5,4,"HORNO"],[9,6,7,4,"FUNDICIÓN"],[13,1,3,3,"CÁMARA SELLADA"]],"rogue":[[1,1,4,4,"VESTÍBULO"],[1,6,6,4,"NAVE RITUAL"],[6,1,6,4,"SANTUARIO"],[8,6,4,4,"ANTESALA"],[13,6,3,4,"CÁMARA SELLADA"]],"station":[[1,1,5,4,"ATRAQUE"],[1,6,5,4,"ENFERMERÍA"],[7,1,5,4,"COMUNICACIONES"],[7,6,9,4,"SERVIDORES"],[13,1,3,3,"CÁMARA SELLADA"]],"wreck":[[1,1,5,4,"CUBIERTA"],[1,6,7,4,"BODEGA"],[7,1,5,4,"PUENTE"],[9,6,7,4,"EVACUACIÓN"],[13,1,3,3,"CÁMARA SELLADA"]],"gas":[[1,1,6,3,"RECEPCIÓN"],[1,5,6,5,"CONDUCTO"],[8,1,4,4,"TRANSMISOR"],[8,6,4,4,"MANTENIMIENTO"],[13,6,3,4,"CÁMARA SELLADA"]],"cryo":[[1,1,5,4,"AISLAMIENTO"],[1,6,5,4,"SUSPENSIÓN"],[7,1,5,4,"LABORATORIO"],[7,6,9,4,"BANCO CRIO"],[13,1,3,3,"CÁMARA SELLADA"]],"refinery":[[1,1,5,4,"CONTROL"],[1,6,7,4,"BOMBEO"],[7,1,5,4,"PRESIÓN"],[9,6,7,4,"DEPÓSITOS"],[13,1,3,3,"CÁMARA SELLADA"]],"ossuary":[[1,1,4,4,"ANTECÁMARA"],[1,6,6,4,"NICHO"],[6,1,6,4,"ARCHIVO"],[8,6,4,4,"UMBRA"],[13,6,3,4,"CÁMARA SELLADA"]],"relay":[[1,1,6,3,"ENLACE"],[1,5,6,5,"TERMINALES"],[8,1,4,4,"ANTENA"],[8,6,4,4,"CANAL"],[13,6,3,4,"CÁMARA SELLADA"]],"cryo-lower":[[1,1,5,4,"TRASLADO"],[1,6,5,4,"ENFERMERÍA"],[7,1,5,4,"LABORATORIO"],[7,6,9,4,"MUESTRAS"],[13,1,3,3,"ARCHIVO"]],"ossuary-lower":[[1,1,4,4,"CRIPTA"],[1,6,6,4,"TÚMULO"],[6,1,6,4,"SANTUARIO"],[8,6,4,4,"ARCHIVO"],[13,6,3,4,"ARCHIVO"]],"relay-lower":[[1,1,6,3,"ENLACE"],[1,5,6,5,"PROCESADOR"],[8,1,4,4,"ANTENAS"],[8,6,4,4,"NÚCLEO"],[13,6,3,4,"ARCHIVO"]]};
function fieldRoomProps(f){return f.layoutRevision===2?ROOM_PROPS[f.map+(f.horror?.deck===1?'-lower':'')]||[]:[];}
function fieldRooms(f){return f.layoutRevision===2?ROOM_AREAS[f.map+(f.horror?.deck===1?'-lower':'')]||[]:[];}
function fieldLayout(f){if(f.layoutRevision===2&&f.horror)return f.horror.deck===1?ROOM_ANNEXES[f.map]:ROOM_MAPS[f.map];return f.horror?.deck===1?FIELD_ANNEXES[f.map]:f.horror?HORROR_MAPS[f.map]:FIELD_MAPS[f.map];}
function fieldHorrorMap(s,site){const id=fieldMapId(s,site);return site===1?({ice:'cryo',desert:'refinery',lava:'refinery',forest:'ossuary',rogue:'ossuary',gas:'relay'}[id]||id):id;}
const fieldDist=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
function fieldLine(f,a,b){if(a.x!==b.x&&a.y!==b.y)return false;let x=a.x,y=a.y;const dx=Math.sign(b.x-x),dy=Math.sign(b.y-y);while(x!==b.x||y!==b.y){x+=dx;y+=dy;if(!fieldCanEnter(f,x,y))return false;}return true;}
function enemyWalk(f,target){const z=f.horror.enemy,m=fieldLayout(f),q=[[z.x,z.y,null]],seen=new Set([z.x+','+z.y]);while(q.length){const [x,y,first]=q.shift();if(x===target.x&&y===target.y)return first;for(const [dx,dy] of Object.values(FIELD_DIRECTIONS)){const a=x+dx,b=y+dy,k=a+','+b;if(!seen.has(k)&&!['#','D','S','O','~'].includes(fieldTile(m,a,b))){seen.add(k);q.push([a,b,first||{x:a,y:b}]);}}}return null;}
function fieldEnemyPosition(f){return f.horror?(f.horror.deck===1||f.horror.enemy.hp===0?null:f.horror.enemy):fieldPatrol(fieldLayout(f),f.steps);}
function fieldReveal(f){const key=f.horror.deck===1?'annexSeen':'seen',seen=new Set(f.horror[key]||[]);for(let y=0;y<11;y++)for(let x=0;x<17;x++)if(Math.abs(x-f.x)+Math.abs(y-f.y)<=4)seen.add(y*17+x);f.horror[key]=[...seen].sort((a,b)=>a-b);}
function initHorror(f){f.oxygen=140;f.horror={ammo:5,stealth:false,decoded:false,seen:[],enemy:{...fieldPatrol(fieldLayout({...f,horror:{deck:0}}),0),hp:2,alert:0,stun:0},lastLog:''};fieldReveal(f);}
function horrorTurn(f){const h=f.horror,z=h.enemy,m=fieldLayout(f),t=FIELD_THREATS[f.map];fieldReveal(f);if(h.deck===1||z.hp===0)return;if(z.stun>0){z.stun--;return;}const d=fieldDist(f,z),safe=['S','O','D'].includes(fieldTile(m,f.x,f.y));
 if(!safe&&(d<=1||!h.stealth&&(t.type==='drone'?d<=4&&fieldLine(f,z,f):t.type==='stalker'?d<=5:d<=3)))z.alert=3;else z.alert=Math.max(0,z.alert-1);
 if(!safe&&d<=1&&z.alert){f.health=Math.max(0,f.health-t.damage);f.message=t.name+' impacta contra el traje.';return;}
 const target=z.alert&&!safe?f:fieldPatrol(m,f.steps);if(target&&(t.type!=='echo'||f.steps%2===0||!z.alert)){const next=enemyWalk(f,target);if(next)Object.assign(z,next);}
}
function validHorror(f){const h=f.horror,z=h?.enemy,m=f.layoutRevision===2?ROOM_MAPS[f.map]:HORROR_MAPS[f.map],i=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;return !!h&&(h.deck===undefined||h.deck===0||h.deck===1&&Object.hasOwn(FIELD_ANNEXES,f.map))&&(h.annexSeen===undefined||Array.isArray(h.annexSeen)&&h.annexSeen.length<=187&&new Set(h.annexSeen).size===h.annexSeen.length&&h.annexSeen.every(v=>i(v,0,186)))&&(h.deck!==1||h.decoded&&Array.isArray(h.annexSeen))&&(!f.items.includes('X')||h.decoded&&Object.hasOwn(FIELD_ANNEXES,f.map))&&i(h.ammo,0,5)&&typeof h.stealth==='boolean'&&typeof h.decoded==='boolean'&&(!h.decoded||f.items.includes('L'))&&(!f.items.includes('H')||h.decoded)&&Array.isArray(h.seen)&&h.seen.length<=187&&new Set(h.seen).size===h.seen.length&&h.seen.every(v=>i(v,0,186))&&typeof h.lastLog==='string'&&h.lastLog.length<=220&&z&&i(z.x,1,15)&&i(z.y,1,9)&&i(z.hp,0,2)&&i(z.alert,0,3)&&i(z.stun,0,2)&&!['#','D','S','O','~'].includes(fieldTile(m,z.x,z.y));}
function fieldMapId(s,site){
 const p=current(s);if(p.biome==='Ruinas orbitales')return site===0?'station':'wreck';
 if(p.biome==='Gigante gaseoso')return 'gas';
 const ids={'Océano subglacial':'ice','Desierto cristalino':'desert','Mundo selvático':'forest','Luna volcánica':'lava','Planeta errante':'rogue'};return Object.hasOwn(ids,p.biome)?ids[p.biome]:null;
}
function fieldTile(map,x,y){return map?.rows[y]?.[x]||'#';}
function fieldPoint(map,token){for(let y=0;y<map.rows.length;y++){const x=map.rows[y].indexOf(token);if(x>=0)return {x,y};}return null;}
function fieldPatrol(map,step){const path=[];map.rows.forEach((row,y)=>[...row].forEach((v,x)=>{if(v==='P')path.push({x,y});}));if(path.length<2)return path[0]||null;const period=(path.length-1)*2,idx=step%period;return path[idx<path.length?idx:period-idx];}
function fieldCanEnter(f,x,y){const tile=fieldTile(fieldLayout(f),x,y);return tile!=='#'&&(tile!=='D'||f.items.includes('K'));}
function fieldReady(s,site,team){
 const p=current(s);if(s.gameOver||s.pending||s.field||!p.scanned||!Number.isInteger(site)||!p.sites[site]||p.sites[site].completed||!fieldMapId(s,site))return false;
 return Array.isArray(team)&&team.length===2&&new Set(team).size===2&&team.every(id=>s.crew.some(c=>c.id===id&&c.health>=20))&&s.resources.oxygen>=12&&s.resources.food>=8;
}
function fieldFinish(s,returned,reason){
 const f=s.field,p=current(s),site=p.sites[f.site],success=returned&&f.items.includes('O');
 site.completed=true;site.outcome=success?'success':'failure';
 if(returned){const data=(success?site.reward:0)+(f.items.includes('L')?5:0)+(f.items.includes('H')?8:0)+(f.items.includes('X')?12:0),parts=(f.items.includes('C')?6:0)+(f.items.includes('X')?4:0);charge(s,{data,parts});if(data||parts)note(s,`RECUPERACIÓN EVA: +${data} datos, +${parts} repuestos.`,'success');}
 const damage=returned?Math.ceil((100-f.health)/5):Math.max(18,Math.ceil((100-f.health)/4));
 for(const id of f.team)personal(s,id,{health:-damage,fatigue:15,stress:success?4:14,morale:success?7:-6});
 s.expeditionHistory.unshift({day:s.day,sector:s.location,site:site.title,team:[...f.team],approach:'cautious',success});s.expeditionHistory=s.expeditionHistory.slice(0,60);
 if(success)narrativeDiscover(s,'surface');
 history(s,`EVA · ${FIELD_MAPS[f.map].name}: ${reason}.`);
 delete s.field;ticking(s,1);
}
function fieldAdvance(s,cost){
 const f=s.field,map=fieldLayout(f);f.steps++;f.oxygen=Math.max(0,f.oxygen-cost);
 if(f.horror)horrorTurn(f);const patrol=f.horror?null:fieldPatrol(map,f.steps);if(patrol&&patrol.x===f.x&&patrol.y===f.y){f.health=Math.max(0,f.health-24);f.message='Contacto con guardián: traje dañado. Evita su ruta de patrulla.';}
 if(f.oxygen===0||f.health===0)fieldFinish(s,false,'Extracción de emergencia; carga perdida');
}
function validateField(s){
 if(s.field===undefined)return true;const f=s.field;if(!f||typeof f!=='object'||Array.isArray(f)||s.gameOver||s.pending)return false;
 if(f.layoutRevision!==undefined&&(f.layoutRevision!==2||!f.horror))return false;
 const p=current(s),map=Object.hasOwn(FIELD_MAPS,f.map)?FIELD_MAPS[f.map]:null;
 if(!map||!p.scanned||f.sector!==s.location||!Number.isInteger(f.site)||!p.sites[f.site]||p.sites[f.site].completed||(f.horror?fieldHorrorMap(s,f.site):fieldMapId(s,f.site))!==f.map)return false;
 if(!Array.isArray(f.team)||f.team.length!==2||new Set(f.team).size!==2||!f.team.every(id=>s.crew.some(c=>c.id===id&&c.health>=20)))return false;
 if(!Number.isInteger(f.x)||!Number.isInteger(f.y)||!Array.isArray(f.items)||f.items.length>(f.horror?8:5)||new Set(f.items).size!==f.items.length||!f.items.every(k=>(f.horror?['K','O','C','M','L','A','H','X']:['K','O','C','M','L']).includes(k))||!fieldCanEnter(f,f.x,f.y))return false;
 return (f.horror===undefined||validHorror(f))&&Number.isInteger(f.oxygen)&&f.oxygen>0&&f.oxygen<=(f.horror?140:100)&&Number.isInteger(f.health)&&f.health>0&&f.health<=100&&Number.isInteger(f.steps)&&f.steps>=0&&f.steps<=(f.horror?170:100)&&typeof f.message==='string'&&f.message.length<=220&&(!f.items.includes('O')||f.items.includes('K'));
}

function act(state,type,payload={}){
if(!state||typeof state!=='object'||typeof type!=='string'||!payload||typeof payload!=='object'||Array.isArray(payload))return fail('Acción o parámetros no válidos.');
if(state.gameOver)return fail('La expedición ha terminado. Inicia una nueva misión.');
if(state.campaign?.battle&&!['combat','combatRetreat'].includes(type))return fail('Contacto hostil: resuelve el combate o retírate.');
if(state.pending && type!=='resolve')return fail('Hay una decisión de mando pendiente.');
if(state.field&&!['fieldMove','fieldInteract','fieldAbort','fieldStealth','fieldPulse','fieldDecode','fieldWait'].includes(type))return fail('El equipo está fuera de AURORA. Regresa o evacúa antes de continuar.');
if(!state.field&&['fieldMove','fieldInteract','fieldAbort','fieldStealth','fieldPulse','fieldDecode','fieldWait'].includes(type))return fail('No hay expedición EVA activa.');
const s=copy(state);let p=current(s);
switch(type){
case 'campaignDecision':{if(!campaignReady(s)||!Number.isInteger(payload.index)||payload.index<0||payload.index>2)return fail('Completa el objetivo del capítulo antes de decidir.');campaignComplete(s,payload.index);break;}
case 'campaignRemote':{const ch=campaignChapter(s);if(!ch||ch.kind!=='eva'||s.location!==ch.target||!p.scanned||!p.sites.every(x=>x.completed)||p.sites.some(x=>x.outcome==='success')||s.campaign.remote||s.resources.data<8)return fail('Análisis remoto: requiere dos expediciones fallidas y 8 datos.');charge(s,{data:-8});s.campaign.remote=true;note(s,'Protocolo remoto: muestra analizada sin recuperar tejido.','signal');ticking(s);break;}
case 'campaignTrade':{const deal=campaignTrade(s,payload.id);if(!deal||deal.remaining<=0||Object.entries(deal.delta).some(([k,v])=>v<0&&s.resources[k]<-v))return fail('Intercambio no disponible.');charge(s,deal.delta);s.campaign.trades[s.location]=(s.campaign.trades[s.location]||0)+1;if(payload.id==='maintenance')for(const k of Object.keys(s.systems))s.systems[k]=clamp(s.systems[k]+22,0,100);note(s,'INTERCAMBIO: '+FACTIONS[deal.faction].name+' · '+payload.id,'success');ticking(s);break;}
case 'combatStart':{const ch=campaignChapter(s),z=CAMPAIGN_BOSSES[s.campaign?.chapter];if(!ch||!z||s.location!==ch.target||!p.scanned||s.campaign.battles.includes(s.campaign.chapter)||s.systems.hull<20)return fail('Contacto no disponible o casco crítico.');s.campaign.battle={hull:z.hull,shield:z.shield,playerShield:Math.min(35,12+s.engineering.levels.shield*5+Math.floor(s.engineering.allocation.shield/5)),round:0,message:'Contacto hostil. Consulta la intención enemiga.'};break;}
case 'combat':{const id=payload.id,option=Object.hasOwn(COMBAT_ACTIONS,id)?COMBAT_ACTIONS[id]:null;if(!s.campaign?.battle||!option||s.resources.parts<option.cost)return fail('Maniobra no disponible.');charge(s,{parts:-option.cost});battleTurn(s,id);break;}
case 'combatRetreat':if(!s.campaign?.battle||s.resources.fuel<8||s.systems.hull<=8)return fail('Retirada requiere 8 FTL y más de 8 de casco.');charge(s,{fuel:-8});s.systems.hull-=8;s.campaign.battle=null;note(s,'Retirada al perímetro del sistema. Contacto pendiente.','danger');ticking(s);break;
case 'fieldStart':{
 if(!fieldReady(s,payload.site,payload.team))return fail('Escanea el sector, elige un enclave pendiente y dos especialistas sanos. Requiere 12 oxígeno y 8 raciones.');
 if(payload.layoutRevision!==undefined&&(payload.layoutRevision!==2||payload.mode!=='horror'))return fail('Arquitectura EVA desconocida.');if(payload.mode!==undefined&&!['classic','horror'].includes(payload.mode))return fail('Modo EVA desconocido.');const horror=payload.mode==='horror',mapId=horror?fieldHorrorMap(s,payload.site):fieldMapId(s,payload.site),start=fieldPoint(horror?(payload.layoutRevision===2?ROOM_MAPS[mapId]:HORROR_MAPS[mapId]):FIELD_MAPS[mapId],'S');
 charge(s,{oxygen:-12,food:-8});s.field={map:mapId,sector:s.location,site:payload.site,team:[...payload.team],x:start.x,y:start.y,oxygen:100,health:100,steps:0,items:[],message:'Esclusa abierta. Busca la tarjeta, abre la cámara, recupera el objetivo y vuelve.'};
 if(payload.layoutRevision===2)s.field.layoutRevision=2;if(horror)initHorror(s.field);note(s,'EVA iniciada: '+FIELD_MAPS[mapId].name,'signal');break;
}
case 'fieldStealth':{const f=s.field;if(!f.horror)return fail('Disponible en survival EVA.');f.horror.stealth=!f.horror.stealth;f.message=f.horror.stealth?'Sigilo activo: menos detección, más consumo de oxígeno.':'Marcha normal.';break;}
case 'fieldWait':{if(!s.field.horror)return fail('Disponible en survival EVA.');s.field.message='Esperando un turno.';fieldAdvance(s,1);break;}
case 'fieldPulse':{const f=s.field,h=f.horror;if(!h)return fail('Disponible en survival EVA.');const z=h.enemy;if(h.deck===1||z.hp===0||fieldDist(f,z)>4||!fieldLine(f,f,z))return fail('Sin blanco visible en línea recta a cuatro casillas.');if(h.ammo<=0)return fail('Sin cargas de pulso.');h.ammo--;z.hp--;z.stun=2;f.message=z.hp===0?'Amenaza neutralizada.':'Pulso: amenaza aturdida.';fieldAdvance(s,1);break;}
case 'fieldDecode':{const f=s.field,h=f.horror;if(!h||!f.items.includes('L')||h.decoded)return fail('Lee primero el registro científico.');if(![1,2,3].includes(payload.channel))return fail('Frecuencia inválida.');if(payload.channel===FIELD_THREATS[f.map].code){h.decoded=true;f.message='Frecuencia correcta: depósito secreto revelado.';}else f.message='Frecuencia incorrecta: pérdida de oxígeno.';fieldAdvance(s,h.decoded?1:4);break;}
case 'fieldMove':{
 const f=s.field,map=fieldLayout(f),dir=Object.hasOwn(FIELD_DIRECTIONS,payload.direction)?FIELD_DIRECTIONS[payload.direction]:null;if(!dir)return fail('Dirección inválida.');
 const x=f.x+dir[0],y=f.y+dir[1],tile=fieldTile(map,x,y);
 if(!fieldCanEnter(f,x,y))return fail(tile==='D'?'Mamparo sellado: encuentra la tarjeta.':'Paso bloqueado.');
 f.x=x;f.y=y;f.message=tile==='~'?'Zona peligrosa: pérdida de oxígeno y daño al traje.':tile==='S'?'Esclusa de retorno. Interactúa para finalizar.':['K','O','C','M','L','A','H','X'].includes(tile)&&!f.items.includes(tile)?'Objeto a tus pies. Pulsa INTERACTUAR.':'Avance confirmado.';
 if(tile==='~')f.health=Math.max(0,f.health-10);
 fieldAdvance(s,(tile==='~'?5:1)+(f.horror?.stealth?1:0));break;
}
case 'fieldInteract':{
 const f=s.field,tile=fieldTile(fieldLayout(f),f.x,f.y);
 if(tile==='T'&&f.horror&&Object.hasOwn(FIELD_ANNEXES,f.map)){const h=f.horror;if(h.deck!==1&&!h.decoded)return fail('Ascensor bloqueado: descifra la frecuencia del registro.');h.deck=h.deck===1?0:1;const p=fieldPoint(fieldLayout(f),'T');f.x=p.x;f.y=p.y;f.message=h.deck===1?'Planta inferior: busca el archivo y vuelve al ascensor.':'Planta principal: ascensor asegurado.';fieldAdvance(s,2);break;}
 if(tile==='S'){if(f.steps===0)return fail('Explora antes de volver, o usa evacuación.');fieldFinish(s,true,f.items.includes('O')?'Objetivo recuperado y equipo a salvo':'Retirada sin objetivo principal');break;}
 if(!(f.horror?['K','O','C','M','L','A','H','X']:['K','O','C','M','L']).includes(tile)||f.items.includes(tile))return fail('Nada pendiente que recoger aquí.');
 if(tile==='O'&&!f.items.includes('K'))return fail('El terminal requiere autorización de la tarjeta.');
 if(tile==='H'&&!f.horror?.decoded)return fail('Depósito oculto: descifra el registro.');f.items.push(tile);
 if(tile==='X'){f.message='Archivo de la planta inferior recuperado. +12 datos y +4 repuestos al extraer.';}else if(tile==='A'){f.oxygen=Math.min(140,f.oxygen+30);f.message='Botella auxiliar: +30 oxígeno.';}else if(tile==='H')f.message='Archivo secreto recuperado. +8 datos al extraerlo.';else if(tile==='L'&&f.horror){f.horror.lastLog=FIELD_THREATS[f.map].log;f.message='Registro leído. Descifra la frecuencia.';}
 else if(tile==='M'){f.health=Math.min(100,f.health+35);f.message='Kit médico: traje estabilizado (+35 integridad).';}
 else f.message=({K:'Tarjeta recuperada. El mamparo de seguridad está desbloqueado.',O:'Objetivo asegurado. Regresa a la esclusa.',C:'Caja de repuestos asegurada. Extráela a la nave.',L:'Registro científico recuperado. Extráelo a la nave.'})[tile];
 fieldAdvance(s,1);break;
}
case 'fieldAbort':fieldFinish(s,false,'Evacuación de emergencia; carga perdida');break;
case 'expedition':{
 if(!p.scanned)return fail('Escanea el planeta antes de desplegar una expedición.');
 if(!LANDABLE.includes(p.biome))return fail('Este entorno no permite aterrizar.');
 const site=Number.isInteger(payload.site)&&payload.site>=0&&payload.site<2?p.sites[payload.site]:null;if(!site||site.completed)return fail('Selecciona un lugar pendiente.');
 const team=payload.team;if(!Array.isArray(team)||team.length!==2||new Set(team).size!==2||!team.every(id=>s.crew.some(c=>c.id===id)))return fail('Selecciona dos especialistas distintos.');
 if(team.some(id=>s.crew.find(c=>c.id===id).health<20))return fail('Hay un tripulante demasiado herido para desembarcar.');
 if(s.resources.oxygen<12||s.resources.food<8)return fail('La expedición requiere 12 de oxígeno y 8 raciones.');
 const approach=payload.approach;if(!['cautious','bold'].includes(approach))return fail('Protocolo de expedición desconocido.');
 const route=payload.route??'direct',brief=surfaceBrief(s,site.id,route);if(!brief)return fail('Ruta de superficie no válida.');
 if(s.resources.oxygen<brief.oxygen||s.resources.food<brief.food)return fail('Suministros insuficientes para esta ruta de superficie.');
 const chance=expeditionChance(s,team,site,approach,route);const success=rand(s,`expedition:${s.location}:${site.id}:${team.join(':')}:${approach}`)<chance;
 charge(s,{oxygen:-brief.oxygen,food:-brief.food});site.completed=true;site.outcome=success?'success':'failure';
 for(const id of team)personal(s,id,{fatigue:approach==='cautious'?12:22,stress:success?3:15,morale:success?7:-8,health:success?0:-(approach==='cautious'?8:19)});
 if(success){const data=Math.round(site.reward*(approach==='bold'?1.5:1)*brief.reward);charge(s,{data,parts:Math.floor(data/3)});note(s,`EXPEDICIÓN: ${site.title}. Recuperados ${data} datos y ${Math.floor(data/3)} repuestos.`, 'success');}
 else{s.systems.hull=clamp(s.systems.hull-(approach==='bold'?7:2),0,100);note(s,`EXPEDICIÓN FALLIDA: ${site.title}. El equipo ha sufrido daños y tensión.`, 'danger');}
 const names=team.map(id=>s.crew.find(c=>c.id===id).name).join(' y ');
 s.expeditionHistory.unshift({day:s.day,sector:s.location,site:site.title,team:[...team],approach,success});s.expeditionHistory=s.expeditionHistory.slice(0,60);
 history(s,`${names} investigan ${site.title} por ${brief.name}: ${success?'hallazgo confirmado':'retirada de emergencia'}.`);if(success)narrativeDiscover(s,'surface');
 ticking(s,approach==='cautious'?2:1);break;
}
case 'scan':if(p.scanned)return fail('Este sector ya está analizado.');if(s.resources.oxygen<4)return fail('Oxígeno insuficiente.');p.scanned=true;{let reward=5+p.richness*3+Math.floor(rand(s,'scan')*6);reward=Math.max(1,Math.round(reward*engineeringEfficiency(s,'scanner')));charge(s,{data:reward});s.discoveries++;campaignCache(s);narrativeDiscover(s,'scan');note(s,`Escaneo de ${p.name}: ${p.biome}. +${reward} datos científicos.`, 'success');}ticking(s);break;
case 'resupply':if(!supplyStation(s)||!p.scanned||p.resupplyUsed)return fail('Reserva no disponible: escanea el puerto o busca otra estación.');if(s.resources.parts<5)return fail('La estación requiere 5 repuestos.');p.resupplyUsed=true;charge(s,{parts:-5,fuel:20,food:18,oxygen:18});note(s,'ACOPLAMIENTO: +20 FTL, +18 raciones, +18 oxígeno; -5 repuestos. Reserva agotada.','success');ticking(s);break;
case 'harvest':if(!p.scanned)return fail('Debes escanear antes de extraer recursos.');if(p.harvested)return fail('Recursos accesibles agotados en este sector.');p.harvested=true;{const v=p.richness*4;charge(s,{fuel:v,parts:Math.floor(v/2),oxygen:6});s.systems.hull=clamp(s.systems.hull-p.risk*2,0,100);note(s,`Operación de extracción completada: +${v} combustible, +${Math.floor(v/2)} piezas.`, 'success');}ticking(s);break;
case 'fuelRecovery':{
 if(!p.scanned)return fail('Analiza el sector antes de activar el recuperador de plasma.');
 if(p.emergencyFuelUsed)return fail('El plasma recuperable de este sector ya se ha agotado.');
 if(s.systems.hull<=15)return fail('Casco demasiado deteriorado para arriesgar esta maniobra.');
 if(s.resources.oxygen<8)return fail('Se necesitan al menos 8 unidades de oxígeno para operar el recuperador.');
 p.emergencyFuelUsed=true;
 charge(s,{fuel:18,oxygen:-5});
 s.systems.hull=clamp(s.systems.hull-9,0,100);
 s.systems.engine=clamp(s.systems.engine-5,0,100);
 note(s,'RECUPERACIÓN DE PLASMA: +18 combustible; casco -9, motor -5, oxígeno -5. La fuente se ha agotado.', 'danger');
 ticking(s);break;
}
case 'jump':{
 const target=payload.target;
 const cost=travelCost(s,target);
 if(cost===null)return fail('Selecciona un sistema conectado a tu posición.');
 const effectiveCost=travelFuelCost(s,target);if(s.resources.fuel<effectiveCost)return fail(`Necesitas ${effectiveCost} unidades de combustible para este salto.`);
 if(s.systems.engine<20)return fail('Motor demasiado dañado.');
 charge(s,{fuel:-Math.max(1,Math.ceil(cost/(engineeringEfficiency(s,'engine')*(s.engineering.research.includes('efficiency')?1.12:1)) ))});s.systems.engine=clamp(s.systems.engine-3,0,100);
 s.systems.hull=clamp(s.systems.hull-(s.sectors[target].risk>2?Math.max(0,3-(s.engineering.levels.shield-1)-(s.engineering.research.includes('reinforcement')?2:0)):0),0,100);
 s.location=target;p=current(s);p.visited=true;
 note(s,`Salto FTL (${effectiveCost} combustible) a ${p.name}. ${p.hazard}.`,'signal');
 ticking(s,2);if(!s.gameOver)addEvent(s);break;
}
case 'allocate':{const distribution=payload.allocation;if(!distribution||POWER_KEYS.some(k=>!Number.isInteger(distribution[k])||distribution[k]<5||distribution[k]>70)||Object.keys(distribution).length!==4||POWER_KEYS.reduce((sum,k)=>sum+distribution[k],0)!==100)return fail('La energía debe repartirse en 100 puntos; cada módulo requiere entre 5 y 70.');s.engineering.allocation={...distribution};note(s,'Distribución energética actualizada.','signal');break;}
case 'upgrade':{const k=payload.system;if(!POWER_KEYS.includes(k))return fail('Módulo desconocido.');const level=s.engineering.levels[k];if(level>=3)return fail('Módulo al nivel máximo.');const parts=12*level,data=8*level;if(s.resources.parts<parts||s.resources.data<data)return fail(`Mejora requiere ${parts} repuestos y ${data} datos.`);charge(s,{parts:-parts,data:-data});s.engineering.levels[k]++;note(s,`Módulo ${k} mejorado a nivel ${level+1}.`,'success');ticking(s);break;}
case 'research':{const id=payload.id,tech=typeof id==='string'&&Object.hasOwn(RESEARCH,id)?RESEARCH[id]:null;if(!tech)return fail('Tecnología desconocida.');if(s.engineering.research.includes(id))return fail('Tecnología ya investigada.');if(s.resources.data<tech.cost)return fail(`Investigación requiere ${tech.cost} datos.`);charge(s,{data:-tech.cost});s.engineering.research.push(id);note(s,`Investigación completada: ${tech.name}.`,'success');ticking(s);break;}
case 'repair':{const target=payload.system;if(!Object.hasOwn(s.systems,target))return fail('Sistema desconocido.');if(s.resources.parts<8)return fail('Faltan 8 piezas.');if(s.systems[target]>=100)return fail('El sistema está al máximo.');charge(s,{parts:-8});s.systems[target]=clamp(s.systems[target]+24+Math.floor(s.crew[0].skill/2)+s.crew.filter(c=>c.assignment==='engineering'&&c.health>=20).length*3,0,100);note(s,`Ada dirige reparaciones: ${target} restaurado.`, 'success');ticking(s);break;}
case 'counsel':{const id=payload.id,c=s.crew.find(x=>x.id===id);if(!c||c.health===0)return fail('Tripulante no disponible.');if(s.resources.food<3)return fail('Necesitas 3 raciones para el encuentro.');charge(s,{food:-3});personal(s,id,{stress:-22,morale:10,loyalty:5,fatigue:-8});history(s,`Entrevista médica con ${c.name}: tensión reducida.`);ticking(s);break;}
case 'mediate':{if(!Array.isArray(payload.ids)||payload.ids.length!==2||!payload.ids.every(id=>typeof id==='string'))return fail('Relación no válida.');const [a,b]=payload.ids;if(!Object.hasOwn(s.relations,[a,b].sort((x,y)=>CREW.findIndex(c=>c.id===x)-CREW.findIndex(c=>c.id===y)).join(':')))return fail('Relación no válida.');if(s.resources.food<4)return fail('Se necesitan 4 raciones.');charge(s,{food:-4});relationDelta(s,a,b,12);personal(s,a,{stress:-9});personal(s,b,{stress:-9});history(s,`Mediación entre ${s.crew.find(c=>c.id===a).name} y ${s.crew.find(c=>c.id===b).name}.`);ticking(s);break;}
case 'assign':{const c=s.crew.find(x=>x.id===payload.id),allowed=['auto','bridge','engineering','science','medical'];if(!c||c.health===0||!allowed.includes(payload.assignment))return fail('Asignación desconocida.');c.assignment=payload.assignment;history(s,`${c.name} asignado a ${payload.assignment}.`);break;}
case 'rest':if(s.resources.food<4)return fail('No hay alimento suficiente.');charge(s,{food:-4});s.crew.forEach(c=>{if(c.health===0)return;c.fatigue=clamp(c.fatigue-28,0,100);c.morale=clamp(c.morale+6,0,100);c.health=clamp(c.health+5,0,100);c.stress=clamp(c.stress-18,0,100);});note(s,'Turno de descanso completado. Mejora la moral y baja la fatiga.','success');ticking(s);break;
case 'resolve':if(!Number.isInteger(payload.index))return fail('Opción desconocida.');if(!s.pending)return fail('No hay ninguna decisión pendiente.');if(payload.index===-1){const affordable=s.pending.options.some(o=>Object.entries(o.delta||{}).every(([k,v])=>v>=0||s.resources[k]>=-v));if(affordable)return fail('Existen opciones disponibles; no se requiere protocolo de emergencia.');s.pending=null;s.systems.hull=clamp(s.systems.hull-10,0,100);s.crew.forEach(c=>{c.morale=clamp(c.morale-10,0,100);c.stress=clamp(c.stress+8,0,100);});note(s,'Protocolo de emergencia: la tripulación rechaza el dilema con graves consecuencias.','danger');ticking(s);break;}{const storyArc=s.pending.storyArc;const o=s.pending.options[payload.index];if(!o)return fail('Opción desconocida.');for(const [key,v] of Object.entries(o.delta))if(v<0 && s.resources[key]<-v)return fail(`Recursos insuficientes: ${key}.`);charge(s,o.delta);s.crew.forEach(c=>c.morale=clamp(c.morale+(o.morale||0),0,100));if(o.crewEffects)for(const [id,changes] of Object.entries(o.crewEffects))personal(s,id,changes);if(o.relations)for(const [a,b,v] of o.relations)relationDelta(s,a,b,v);if(o.damage)s.systems.hull=clamp(s.systems.hull-o.damage,0,100);history(s,`Decisión del mando: ${o.label}.`);if(storyArc&&o.storyDecision){const arc=s.narrative.arcs[storyArc];arc.stage=3;arc.choice=o.storyDecision;s.narrative.delayed.push({arc:storyArc,title:STORY_ARCS.find(a=>a.id===storyArc).title,choice:o.storyDecision,due:s.day+3});storyRecord(s,`Decisión registrada: ${o.label}. Sus consecuencias aún están por llegar.`);}s.pending=null;ticking(s);break;}
case 'story':narrativeChoice(s);if(!s.pending)return fail('Todavía no hay un dilema narrativo disponible.');break;
case 'end':if(s.campaign&&s.campaign.chapter!==7)return fail('Completa los siete capítulos antes de transmitir.');if(!s.campaign&&(s.discoveries<8 || s.resources.data<95))return fail('Necesitas 8 descubrimientos y 95 datos para transmitir el atlas.');s.victory=true;s.gameOver=true;{const ending=missionEnding(s);note(s,`ATLAS TRANSMITIDO · ${ending.title}. ${ending.text}`,'success');}break;
default:return fail('Acción desconocida.');
}
return {ok:true,state:s};}
function safeShape(s){
 try{
  const integer=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
  if(!integer(s.day,1,1000000)||!integer(s.turn,0,1000000)||!integer(s.discoveries,0,s.sectors?.length??0)||typeof s.gameOver!=='boolean'||typeof s.victory!=='boolean')return false;
  if(s.victory&&!s.gameOver)return false;
  if(!Array.isArray(s.crew)||s.crew.length!==CREW.length||!s.crew.every((c,i)=>c&&c.id===CREW[i].id&&Number.isFinite(c.skill)&&c.skill>=0&&c.skill<=20&&typeof c.name==='string'&&c.name.length<=100))return false;
  if(!Array.isArray(s.sectors)||![24,72].includes(s.sectors.length)||!s.sectors.every((p,i)=>p&&p.id===i&&typeof p.name==='string'&&p.name.length<=100&&typeof p.biome==='string'&&typeof p.hazard==='string'&&integer(p.risk,1,4)&&integer(p.richness,1,4)&&['visited','scanned','harvested'].every(k=>typeof p[k]==='boolean')))return false;
  if(!s.resources||!s.systems||Object.keys(s.resources).length!==5||Object.keys(s.systems).length!==4||!['fuel','oxygen','food','parts','data'].every(k=>Number.isFinite(s.resources[k])&&s.resources[k]>=0&&s.resources[k]<=999)||!['hull','engine','life','scanner'].every(k=>Number.isFinite(s.systems[k])&&s.systems[k]>=0&&s.systems[k]<=100))return false;
  if(s.pending!==null){if(!s.pending||typeof s.pending.title!=='string'||s.pending.title.length>200||typeof s.pending.body!=='string'||s.pending.body.length>3000||!Array.isArray(s.pending.options)||s.pending.options.length<1||s.pending.options.length>8||!s.pending.options.every(o=>o&&typeof o.label==='string'&&o.label.length<=200&&o.delta&&typeof o.delta==='object'&&Object.entries(o.delta).every(([k,v])=>['fuel','oxygen','food','parts','data'].includes(k)&&Number.isFinite(v)&&Math.abs(v)<=999)))return false;}
  if(s.pending!==null&&s.pending.storyArc!==undefined&&(!STORY_ARCS.some(a=>a.id===s.pending.storyArc)||s.narrative?.arcs?.[s.pending.storyArc]?.stage!==2))return false;
  if(s.pending!==null && !s.pending.options.every(o=>{
   if(o.morale!==undefined && (!Number.isFinite(o.morale)||Math.abs(o.morale)>100))return false;
   if(o.damage!==undefined && (!Number.isFinite(o.damage)||o.damage<0||o.damage>100))return false;
   if(o.storyDecision!==undefined && (!s.pending.storyArc||!['share','seal','study'].includes(o.storyDecision)))return false;
   if(o.crewEffects!==undefined && (!o.crewEffects||typeof o.crewEffects!=='object'||Array.isArray(o.crewEffects)||!Object.entries(o.crewEffects).every(([id,effects])=>CREW.some(c=>c.id===id)&&effects&&typeof effects==='object'&&!Array.isArray(effects)&&Object.entries(effects).every(([key,v])=>['health','morale','fatigue','loyalty','stress'].includes(key)&&Number.isFinite(v)&&Math.abs(v)<=100))))return false;
   if(o.relations!==undefined && (!Array.isArray(o.relations)||o.relations.length>10||!o.relations.every(pair=>Array.isArray(pair)&&pair.length===3&&PAIRS.includes([pair[0],pair[1]].sort((a,b)=>CREW.findIndex(c=>c.id===a)-CREW.findIndex(c=>c.id===b)).join(':'))&&Number.isFinite(pair[2])&&Math.abs(pair[2])<=100)))return false;
   return true;
  }))return false;
  if(typeof s.gameOver!=='boolean'||typeof s.victory!=='boolean'||(s.victory&&!s.gameOver)||!integer(s.day,1,1000000)||!integer(s.turn,0,1000000)||!integer(s.discoveries,0,s.sectors?.length??0))return false;
  if(!s.sectors.every(p=>typeof p.anomaly==='boolean'&&(!p.harvested||p.scanned)))return false;
  if(!s.crew.every(c=>typeof c.trait==='string'&&c.trait.length<=100&&typeof c.role==='string'&&c.role.length<=100))return false;
  if(!s.log.every(x=>x&&integer(x.day,1,1000000)&&typeof x.text==='string'&&x.text.length<=3000))return false;
  if(!Array.isArray(s.crewHistory)||!s.crewHistory.every(x=>x&&integer(x.day,1,1000000)&&typeof x.text==='string'&&x.text.length<=3000)||!Array.isArray(s.expeditionHistory)||!s.expeditionHistory.every(x=>x&&integer(x.day,1,1000000)&&integer(x.sector,0,s.sectors.length-1)&&typeof x.site==='string'&&Array.isArray(x.team)&&x.team.length===2&&new Set(x.team).size===2&&x.team.every(id=>CREW.some(c=>c.id===id))&&['cautious','bold'].includes(x.approach)&&typeof x.success==='boolean'))return false;
  if(!s.narrative||!Array.isArray(s.narrative.history)||!s.narrative.history.every(x=>x&&integer(x.day,1,1000000)&&typeof x.text==='string'&&x.text.length<=3000)||!Array.isArray(s.narrative.delayed)||!s.narrative.delayed.every(x=>x&&STORY_ARCS.some(a=>a.id===x.arc)&&integer(x.due,1,1000000)&&typeof x.title==='string'&&x.title.length<200&&['share','seal','study'].includes(x.choice)))return false;
  return true;
 }catch{return false;}
}
function validateSave(s){try{return validateSaveShape(s);}catch{return false;}}
function validateSaveShape(s){if(!safeShape(s)||!s||typeof s!=='object'||s.schemaVersion!==VERSION||!Array.isArray(s.sectors)||!Array.isArray(s.crew)||!s.resources||!s.systems||!Number.isInteger(s.location)||s.location<0||s.location>=s.sectors.length||s.sectors.length>10000||s.crew.length!==5||!Array.isArray(s.galaxy)||s.galaxy.length!==s.sectors.length||![24,72].includes(s.sectors.length)||!s.galaxy.every((n,i)=>n&&n.id===i&&Number.isFinite(n.x)&&Number.isFinite(n.y)&&Array.isArray(n.links)&&n.links.every(j=>Number.isInteger(j)&&j>=0&&j<s.galaxy.length&&Array.isArray(s.galaxy[j]?.links)&&s.galaxy[j].links.includes(i)))||typeof s.seed!=='string'||s.seed.length>80||!Array.isArray(s.log)||s.log.length>80)return false;if(!s.sectors.every(p=>typeof p.emergencyFuelUsed==='boolean'))return false;if(isExpanse(s)&&(!s.sectors.every(p=>typeof p.resupplyUsed==='boolean')||s.galaxy.some(n=>n.x<0||n.x>100||n.y<0||n.y>100||n.links.includes(n.id)||new Set(n.links).size!==n.links.length)))return false;if(isExpanse(s)){const seen=new Set([0]),todo=[0];while(todo.length)for(const next of s.galaxy[todo.pop()].links)if(!seen.has(next)){seen.add(next);todo.push(next);}if(seen.size!==72)return false;}if(!Array.isArray(s.expeditionHistory)||s.expeditionHistory.length>60||!s.sectors.every((p,i)=>Array.isArray(p.sites)&&p.sites.length===2&&p.sites.every((site,j)=>site&&site.id===j&&typeof site.title==='string'&&Number.isInteger(site.difficulty)&&Number.isInteger(site.reward)&&typeof site.completed==='boolean'&&[null,'success','failure'].includes(site.outcome)&&site.completed===(site.outcome!==null))))return false;if(!s.engineering||!s.engineering.allocation||!s.engineering.levels||!Array.isArray(s.engineering.research)||!Number.isInteger(s.engineering.cascades)||s.engineering.cascades<0||s.engineering.research.length>3||!s.engineering.research.every(k=>Object.hasOwn(RESEARCH,k))||new Set(s.engineering.research).size!==s.engineering.research.length||POWER_KEYS.some(k=>!Number.isInteger(s.engineering.allocation[k])||s.engineering.allocation[k]<5||s.engineering.allocation[k]>70||!Number.isInteger(s.engineering.levels[k])||s.engineering.levels[k]<1||s.engineering.levels[k]>3)||POWER_KEYS.reduce((v,k)=>v+s.engineering.allocation[k],0)!==100)return false;if(!s.narrative||!Array.isArray(s.narrative.delayed)||s.narrative.delayed.length>20||!Array.isArray(s.narrative.history)||s.narrative.history.length>48||!STORY_ARCS.every(a=>{const v=s.narrative.arcs?.[a.id];return v&&Number.isInteger(v.stage)&&v.stage>=0&&v.stage<=4&&Number.isInteger(v.clues)&&v.clues>=0&&v.clues<=3&&[null,'share','seal','study'].includes(v.choice)&&[null,'share','seal','study'].includes(v.resolution);})||!s.relations||!Array.isArray(s.crewHistory)||s.crewHistory.length>40||!PAIRS.every(k=>Number.isInteger(s.relations[k])&&s.relations[k]>=0&&s.relations[k]<=100)||!s.crew.every(c=>['auto','bridge','engineering','science','medical'].includes(c.assignment)&&['health','morale','fatigue','loyalty','stress'].every(k=>Number.isFinite(c[k])&&c[k]>=0&&c[k]<=100)))return false;return validateCampaign(s)&&validateField(s)&&[...Object.values(s.resources),...Object.values(s.systems)].every(v=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=999);}

// GALAXY v0.2: deterministic undirected network, with guaranteed connectivity.
function galaxy(seed,count=24){
 const r=rng(`${seed}:galaxy:v2`), nodes=[];
 for(let i=0;i<count;i++){
  const angle=i*2.399963229728653, radius= i===0?0:8+Math.sqrt(i/(count-1))*39;
  nodes.push({id:i,x:clamp(Math.round(50+Math.cos(angle)*radius+(r()-.5)*7),6,94),y:clamp(Math.round(50+Math.sin(angle)*radius+(r()-.5)*7),7,93),links:[],type:r()>.80?'anomaly':r()>.55?'resource':'ordinary'});
 }
 function link(a,b){if(a===b||nodes[a].links.includes(b))return;nodes[a].links.push(b);nodes[b].links.push(a);}
 for(let i=1;i<count;i++){
  let parent=0,best=Infinity;
  for(let j=0;j<i;j++){const d=Math.hypot(nodes[i].x-nodes[j].x,nodes[i].y-nodes[j].y);if(d<best){best=d;parent=j;}}
  link(i,parent);
 }
 for(let i=0;i<count;i++){
  let nearest=-1,best=Infinity;
  for(let j=0;j<count;j++)if(i!==j&&!nodes[i].links.includes(j)){
   const d=Math.hypot(nodes[i].x-nodes[j].x,nodes[i].y-nodes[j].y);
   if(d<best){best=d;nearest=j;}
  }
  if(nearest>=0&&best<25&&r()>.3)link(i,nearest);
 }
 for(const n of nodes)n.links.sort((a,b)=>a-b);
 return nodes;
}
function travelCost(s,target){
 const map=s.galaxy;if(!map||!Number.isInteger(target)||!map[target]||target===s.location||!map[s.location]?.links.includes(target))return null;
 const a=map[s.location],b=map[target],distance=Math.hypot(a.x-b.x,a.y-b.y);
 return Math.max(8,Math.round(7+distance*.46+(s.sectors[target]?.risk||1)*1.5));
}
function travelFuelCost(s,target){const cost=travelCost(s,target);return cost===null?null:Math.max(1,Math.ceil(cost/(engineeringEfficiency(s,'engine')*(s.engineering.research.includes('efficiency')?1.12:1))));}
// Dijkstra on the current FTL graph. Estimates assume present engine efficiency,
// no subsequent damage, repairs, research, harvesting or emergency recovery.
function routePlan(s, destination, origin=s.location){
 if(!Number.isInteger(origin)||!Number.isInteger(destination)||!s.galaxy?.[origin]||!s.galaxy?.[destination])return null;
 const size=s.galaxy.length, distance=Array(size).fill(Infinity), previous=Array(size).fill(-1), seen=new Set();
 distance[origin]=0;
 for(let step=0;step<size;step++){
  let node=-1;for(let i=0;i<size;i++)if(!seen.has(i)&&(node<0||distance[i]<distance[node]))node=i;
  if(node<0||!Number.isFinite(distance[node]))break;
  seen.add(node);if(node===destination)break;
  for(const neighbor of s.galaxy[node].links){
   const estimate={...s,location:node};const cost=travelFuelCost(estimate,neighbor);
   if(cost!==null&&distance[node]+cost<distance[neighbor]){distance[neighbor]=distance[node]+cost;previous[neighbor]=node;}
  }
 }
 if(!Number.isFinite(distance[destination]))return null;
 const path=[];let at=destination;while(at!==-1){path.unshift(at);at=previous[at];}
 return {path,cost:distance[destination],hops:path.length-1};
}
function routeAdvisory(s,target){
 const outward=routePlan(s,target);if(!outward)return null;
 // Safe havens are previously scanned systems, not necessarily the origin.
 const visited=s.sectors.flatMap((p,i)=>(p.visited||p.scanned)?[i]:[]);
 const options=visited.map(i=>routePlan(s,i,target)).filter(Boolean).sort((a,b)=>a.cost-b.cost);
 const retreat=options[0]||null;
 const reserve=s.resources.fuel-outward.cost;
 const local=s.sectors[target];
 return {outward,reserve,retreat,roundTripCost:retreat?outward.cost+retreat.cost:null,
  canArrive:reserve>=0,canRetreat:!!retreat&&reserve>=retreat.cost,
  possibleLocalRecovery:!local.emergencyFuelUsed,
  warning:reserve<0?'COMBUSTIBLE INSUFICIENTE':retreat&&reserve<retreat.cost?'SIN RESERVA DE RETORNO':!retreat?'RETORNO NO IDENTIFICADO':'RUTA CON RESERVA'};
}
function upgradeSave(saved){
 try{
 if(!saved||![1,2,3,4,5].includes(saved.schemaVersion)||!Array.isArray(saved.sectors)||!saved.sectors.length)return null;
 const s=structuredClone(saved);const map=galaxy(s.seed);if(s.schemaVersion===1){s.relations=initialRelations();s.crewHistory=[];for(const c of s.crew){c.loyalty=70;c.stress=15;c.assignment='auto';}s.schemaVersion=2;}
 if(s.schemaVersion<=2){for(let i=0;i<s.sectors.length;i++)s.sectors[i].sites=expeditionSites(s.seed,i);s.expeditionHistory=[];s.schemaVersion=3;}
 if(s.schemaVersion<=3){s.narrative=narrativeInitial();s.schemaVersion=4;}
 if(s.schemaVersion<=4){s.engineering=engineeringInitial();s.schemaVersion=5;}
 for(const p of s.sectors)if(p.emergencyFuelUsed===undefined)p.emergencyFuelUsed=false;
 if(!s.galaxy){
  if(s.location>=map.length||s.sectors.length>map.length)return null;
  s.sectors=Array.from({length:map.length},(_,i)=>s.sectors[i]||sector(s.seed,i));
  for(let i=0;i<=s.location;i++)s.sectors[i].visited=true;
  s.galaxy=map;
 }
 return validateSave(s)?s:null;
 }catch{return null;}
}

const $=id=>document.getElementById(id);const LABEL={fuel:'COMBUSTIBLE',oxygen:'OXÍGENO',food:'RACIONES',parts:'REPUESTOS',data:'DATOS',hull:'CASCO',engine:'MOTOR',life:'SOPORTE VITAL',scanner:'SENSORES'};
const INTRO_KEY='deep-space-404-intro-v1';const STORE='deep-space-404-v1';const DAMAGED_BACKUP='deep-space-404-corrupted-save-backup-v1';const PREF='deep-space-404-prefs-v1';let prefs={theme:'aurora',audio:false,motion:true,station:'bridge'};try{const v=JSON.parse(localStorage.getItem(PREF));if(v&&typeof v==='object')prefs={theme:['aurora','amber','violet','retro'].includes(v.theme)?v.theme:'aurora',audio:v.audio===true,motion:v.motion!==false,station:['bridge','nav','orbital','surface','engineering','crew','anomalies'].includes(v.station)?v.station:'bridge'};}catch{}let audioContext=null,masterAudio=null,ftlTimer=null;let volume=.65;try{const raw=localStorage.getItem('deep-space-404-volume-v1');if(raw!==null&&Number.isFinite(Number(raw)))volume=Math.max(0,Math.min(1,Number(raw)));}catch{}function persistPrefs(){try{localStorage.setItem(PREF,JSON.stringify(prefs));}catch{}}function syncPrefs(){document.documentElement.dataset.theme=prefs.theme;document.documentElement.dataset.motion=prefs.motion?'on':'off';$('theme').value=prefs.theme;$('audioToggle').textContent=`SONIDO: ${prefs.audio?'ON':'OFF'}`;$('audioToggle').setAttribute('aria-pressed',String(prefs.audio));$('motionToggle').textContent=`EFECTOS: ${prefs.motion?'ON':'OFF'}`;$('motionToggle').setAttribute('aria-pressed',String(!prefs.motion));$('soundVolume').value=String(Math.round(volume*100));$('soundLevel').textContent=Math.round(volume*100)+'%';}function audioBus(gesture=false){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;if(!audioContext){if(!gesture)return null;audioContext=new AC();}if(!masterAudio){masterAudio=audioContext.createGain();masterAudio.gain.value=prefs.audio&&!document.hidden?volume:0;masterAudio.connect(audioContext.destination);}if(gesture&&audioContext.state==='suspended')audioContext.resume().catch(()=>{});return masterAudio;}
function updateAudioLevel(){if(masterAudio&&audioContext)masterAudio.gain.setTargetAtTime(prefs.audio&&!document.hidden?volume:0,audioContext.currentTime,.025);}
function tone(freq,end,duration,level=.03,type='sine',delay=0){const bus=audioBus();if(!bus||audioContext.state!=='running')return;const now=audioContext.currentTime+delay,o=audioContext.createOscillator(),g=audioContext.createGain();o.type=type;o.frequency.setValueAtTime(freq,now);o.frequency.exponentialRampToValueAtTime(Math.max(15,end),now+duration);g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(level,now+Math.min(.04,duration/3));g.gain.exponentialRampToValueAtTime(.0001,now+duration);o.connect(g);g.connect(bus);o.start(now);o.stop(now+duration+.02);o.onended=()=>{o.disconnect();g.disconnect();};}
function sound(kind){if(!prefs.audio||document.hidden)return;try{if(!audioBus(true))return;const fx={jump:[[80,220,.52,.045,'triangle'],[340,780,.28,.014,'sine',.1]],danger:[[145,58,.42,.035,'sawtooth'],[96,48,.32,.025,'triangle']],confirm:[[440,550,.11,.022],[660,880,.18,.017,'sine',.08]],step:[[84,56,.075,.009,'triangle']],pulse:[[780,145,.22,.038,'triangle'],[190,70,.19,.016,'square']],pickup:[[392,523,.12,.023],[659,784,.18,.018,'sine',.09]],decode:[[330,330,.09,.018],[495,495,.09,.018,'sine',.1],[660,880,.18,.022,'sine',.2]],laser:[[1100,180,.15,.026,'triangle']],ion:[[180,640,.24,.029,'sine'],[95,95,.3,.014,'triangle']],missile:[[120,45,.48,.033,'sawtooth']],guard:[[165,330,.3,.02,'sine']],repair:[[250,360,.14,.02,'triangle'],[490,610,.12,.015,'triangle',.12]]};for(const spec of fx[kind]||fx.confirm)tone(...spec);}catch{}}
let ambience=null,scoreTimer=null,scoreBeat=0,scoreMode='';
const SCORE_MOTIFS={
 bridge:[48,null,55,51,null,43,46,null,48,55,null,58,51,null,46,null],
 frost:[40,null,47,null,41,null,48,43,null,40,46,null,38,null,45,null],
 metal:[36,null,43,37,null,48,43,null,36,null,42,39,null,43,37,null],
 organic:[41,null,44,48,null,46,40,null,43,null,47,41,38,null,44,null],
 void:[39,null,40,null,46,43,null,38,null,45,40,null,37,null,43,null],
 combat:[36,43,37,43,36,42,37,45,36,43,39,43,36,42,37,45],
 ending:[48,null,55,null,60,58,null,51,55,null,46,null,48,51,55,null]
};
function scoreNote(){if(!prefs.audio||document.hidden||!audioContext||audioContext.state!=='running')return;try{const map=s.field?.map,mode=s.gameOver?(s.victory?'ending':'void'):s.campaign?.battle?'combat':map?(['ice','cryo'].includes(map)?'frost':['lava','desert','refinery','station','wreck','gas'].includes(map)?'metal':map==='forest'?'organic':'void'):'bridge';if(mode!==scoreMode){scoreBeat=0;scoreMode=mode;}const notes=SCORE_MOTIFS[mode],step=scoreBeat++%notes.length,midi=notes[step],hz=m=>440*Math.pow(2,(m-69)/12);if(midi!==null)tone(hz(midi),hz(midi),mode==='combat'?.24:.62,.013,mode==='metal'?'triangle':'sine');if(step%4===0){const bass=mode==='combat'?31:mode==='bridge'||mode==='ending'?36:29;tone(hz(bass),hz(bass),1.15,.009,'sine');}if(step%8===4&&midi!==null)tone(hz(midi+12),hz(midi+12),.48,.004,'sine',.09);}catch{}}
const STATION_TONES={bridge:[43,64.5],nav:[48,72],orbital:[38,57],surface:[51,76.5],engineering:[32,48],crew:[55,82.5],anomalies:[42,59]};

// Low-level environmental bed, original deterministic noise. All audio routes through masterAudio.
function createAirBed(bus){const rate=audioContext.sampleRate,n=rate*3,buffer=audioContext.createBuffer(1,n,rate),data=buffer.getChannelData(0);let seed=404,last=0;for(let i=0;i<n;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;last=.92*last+.08*(seed/4294967296*2-1);data[i]=last;}for(let i=0;i<128;i++){const k=i/128;data[n-128+i]=data[n-128+i]*(1-k)+data[i]*k;}const source=audioContext.createBufferSource(),filter=audioContext.createBiquadFilter(),gain=audioContext.createGain();source.buffer=buffer;source.loop=true;filter.type='lowpass';filter.frequency.value=220;gain.gain.value=0;source.connect(filter);filter.connect(gain);gain.connect(bus);source.start();return {source,filter,gain};}
function syncAirBed(bed){const kind=s.field?evaArtFor(s.field)[1]:'ship',hazard=!!s.field?.horror?.enemy.alert||s.systems.life<35;const freq=({ice:420,cryo:190,sand:680,root:310,heat:540,refinery:380,stone:140,bone:120,steel:220,wreck:270,gas:880,relay:480,ship:150})[kind]||220;bed.filter.frequency.setTargetAtTime(freq*(hazard?1.3:1),audioContext.currentTime,.35);bed.gain.gain.setTargetAtTime(s.gameOver?.002:s.field?(hazard?.034:.018):.009,audioContext.currentTime,.45);}

function syncAmbience(gesture=false){
 updateAudioLevel();if(!prefs.audio||document.hidden){if(scoreTimer!==null){clearInterval(scoreTimer);scoreTimer=null;}if(ambience){for(const osc of ambience.osc){try{osc.stop();osc.disconnect();}catch{}}ambience.gain.disconnect();if(ambience.air){try{ambience.air.source.stop();ambience.air.source.disconnect();ambience.air.filter.disconnect();ambience.air.gain.disconnect();}catch{}}ambience=null;}return;}
 if(!gesture&&!audioContext)return;
 try{const bus=audioBus(gesture);if(!bus)return;updateAudioLevel();
 if(audioContext.state!=='running'&&!gesture)return;if(scoreTimer===null){scoreTimer=setInterval(scoreNote,720);}
 if(!ambience){const gain=audioContext.createGain();gain.gain.value=.013;gain.connect(bus);const osc=[0,1].map(i=>{const o=audioContext.createOscillator();o.type=i?'sine':'triangle';o.connect(gain);o.start();return o;});ambience={gain,osc,air:createAirBed(bus)};}
 const fieldTone=s.field?.horror?({drone:[39,58],stalker:[31,47],echo:[43,46]}[FIELD_THREATS[s.field.map].type]):null;const tones=fieldTone||STATION_TONES[activeStation]||STATION_TONES.bridge,critical=s.systems.hull<35||s.systems.life<35||!!s.field?.horror?.enemy.alert;
 ambience.osc.forEach((o,i)=>o.frequency.setTargetAtTime(tones[i]*(critical?.86:1),audioContext.currentTime,.45));
 ambience.gain.gain.setTargetAtTime(s.gameOver?.004:critical?.021:.013,audioContext.currentTime,.4);if(ambience.air)syncAirBed(ambience.air);
 }catch{}
}
document.addEventListener('visibilitychange',()=>syncAmbience());
function showFTL(){if(!prefs.motion)return;const overlay=$('ftlOverlay');if(ftlTimer)clearTimeout(ftlTimer);overlay.classList.add('active');ftlTimer=setTimeout(()=>overlay.classList.remove('active'),1050);}syncPrefs();$('theme').addEventListener('change',e=>{prefs.theme=e.target.value;persistPrefs();syncPrefs();});$('audioToggle').addEventListener('click',()=>{prefs.audio=!prefs.audio;persistPrefs();syncPrefs();if(prefs.audio)sound('confirm');syncAmbience(true);});$('soundVolume').addEventListener('input',()=>{volume=Number($('soundVolume').value)/100;$('soundLevel').textContent=Math.round(volume*100)+'%';try{localStorage.setItem('deep-space-404-volume-v1',String(volume));}catch{}updateAudioLevel();});$('motionToggle').addEventListener('click',()=>{prefs.motion=!prefs.motion;persistPrefs();syncPrefs();if(!prefs.motion)$('ftlOverlay').classList.remove('active');});let s;let invalidLocalSave=false;try{const raw=localStorage.getItem(STORE);const saved=raw?JSON.parse(raw):null;const restored=saved?upgradeSave(saved):null;invalidLocalSave=!!raw&&!restored;if(invalidLocalSave){try{if(!localStorage.getItem(DAMAGED_BACKUP))localStorage.setItem(DAMAGED_BACKUP,raw);}catch{}}s=restored||initial('404-ODYSSEY','expanse');}catch{invalidLocalSave=true;try{const raw=localStorage.getItem(STORE);if(raw&&!localStorage.getItem(DAMAGED_BACKUP))localStorage.setItem(DAMAGED_BACKUP,raw);}catch{}s=initial('404-ODYSSEY','expanse');}let selected=null;let activeStation=prefs.station||'bridge';

const STATION_NAMES={bridge:'PUENTE DE MANDO',nav:'CARTA ESTELAR',orbital:'OPERACIONES ORBITALES',surface:'SUPERFICIE PLANETARIA',engineering:'INGENIERÍA',crew:'TRIPULACIÓN',anomalies:'ANOMALÍAS Y BITÁCORA'};
function switchStation(station,{focus=false}={}){if(s.field)station='surface';if(s.campaign?.battle)station='bridge';const allowed=Object.keys(STATION_NAMES);if(!allowed.includes(station))station='bridge';const changed=activeStation!==station;activeStation=station;document.body.dataset.station=station;prefs.station=station;persistPrefs();document.querySelectorAll('.station-tab').forEach(button=>{const active=button.dataset.station===station;button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));if(focus&&active)button.focus({preventScroll:true});});document.querySelectorAll('.station-view').forEach(view=>{const visible=view.dataset.station===station;view.hidden=!visible;if(visible){view.classList.add('is-revealed');if(changed&&prefs.motion){view.classList.remove('deck-enter');void view.offsetWidth;view.classList.add('deck-enter');}}});const heading=$('activeStationName');if(heading)heading.textContent=STATION_NAMES[station];const serial=$('activeStationNumber');if(serial)serial.textContent=`ESTACIÓN ${String(allowed.indexOf(station)+1).padStart(2,'0')} / 07`;if(changed&&station==='bridge')for(const n of bhCrewNodes.values())bhPlayCrew(n);syncAmbience();}

function stationForTarget(selector){const direct=document.querySelector(selector);const stationView=direct?.closest?.('.station-view');if(stationView)return stationView.dataset.station;const fallbackMap={"#scan":'orbital',"#harvest":'orbital',"#jump":'orbital',"#surfacePanel":'surface',"#engineeringPanel":'engineering',"#objectivePanel":'bridge',"#galaxyTitle":'nav'};return fallbackMap[selector]||'bridge';}
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;}
let toastTimer=null;function setBanner(t){$('banner').textContent=t;const toast=$('commandToast');if(!toast)return;if(toastTimer)clearTimeout(toastTimer);toast.classList.remove('visible');if(t){toast.textContent=t;toast.classList.toggle('danger',/fallid|insuficiente|error|dañad|crític|imposible/i.test(t));toast.classList.add('visible');toastTimer=setTimeout(()=>toast.classList.remove('visible'),4500);}}
function save(){try{localStorage.setItem(STORE,JSON.stringify(s));}catch{setBanner('No se ha podido guardar la partida. Exporta una copia de seguridad.');}}
let eventTimer=null;function showMissionEvent(kicker,title,detail,danger=false){const box=$('missionEvent');if(!box)return;clearTimeout(eventTimer);$('eventKicker').textContent=kicker;$('eventTitle').textContent=title;$('eventDetail').textContent=detail;box.classList.toggle('is-danger',danger);box.hidden=false;box.classList.remove('event-appear');void box.offsetWidth;box.classList.add('event-appear');eventTimer=setTimeout(()=>{box.hidden=true;},6600);}
function describeAction(type,before,after){const old=before.resources,newRes=after.resources,changes=Object.keys(newRes).filter(k=>newRes[k]!==old[k]).map(k=>`${LABEL[k]||k} ${newRes[k]>old[k]?'+':''}${newRes[k]-old[k]}`);const summary=changes.slice(0,3).join(' · ')||`Día ${after.day} · Sistemas sincronizados`;const titles={scan:'ESCANEO COMPLETADO',harvest:'RECURSOS RECUPERADOS',jump:'SALTO FTL COMPLETADO',expedition:'EXPEDICIÓN FINALIZADA',repair:'REPARACIÓN EJECUTADA',rest:'TRIPULACIÓN EN DESCANSO',counsel:'APOYO REALIZADO',mediate:'MEDIACIÓN COMPLETADA',research:'INVESTIGACIÓN COMPLETADA',story:'PROTOCOLO NARRATIVO',resolve:'DECISIÓN REGISTRADA',end:'TRANSMISIÓN DEL ATLAS',fuelRecovery:'PLASMA DE EMERGENCIA'};const title=titles[type];if(!title)return;let detail=summary;if(type==='scan')detail=`${current(after).name} · ${current(after).biome} · ${summary}`;if(type==='jump')detail=`Nueva posición: ${current(after).name} · ${summary}`;if(type==='expedition')detail=`Informe de superficie recibido · ${summary}`;if(after.pending)detail+=' · Decisión de mando pendiente';showMissionEvent('AURORA AI // INFORME DE OPERACIÓN',title,detail,after.systems.hull<35||after.systems.life<35||after.gameOver&&!after.victory);}
function run(type,payload,{keepDestination=false}={}){const before=s;const outcome=act(s,type,payload);if(!outcome.ok){setBanner(outcome.error);return;}s=outcome.state;if(type==='fieldStart')switchStation('surface');if(type==='combatStart')switchStation('bridge');if(type==='jump'){if(!keepDestination||selected===s.location)selected=null;showFTL();sound('jump');}else if(s.gameOver&&!s.victory)sound('danger');else if(type==='combat')sound(payload.id);else sound('confirm');setBanner(s.gameOver?s.victory?'MISIÓN COMPLETADA · El atlas está a salvo.':'MISIÓN TERMINADA · La AURORA-404 se ha perdido.':'');save();render();bhCombatEffect(type,before,s,payload);describeAction(type,before,s);if(type==='end'&&s.campaign&&s.victory)openCinematic('ending');} 
function renderMap(){
 const map=$('galaxyMap');map.replaceChildren();const expanded=isExpanse(s);map.classList.toggle('expanse-map',expanded);$('mapMode').textContent=expanded?'EXPANSE · 72 SISTEMAS / 7 REGIONES':'CLÁSICO · 24 SISTEMAS';
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 100 100');svg.setAttribute('preserveAspectRatio','none');
 const plan=routeAdvisory(s,selected);const edgeOnPath=(a,b)=>!!plan?.outward.path.some((id,i,arr)=>i>0&&((id===a&&arr[i-1]===b)||(id===b&&arr[i-1]===a)));
 if(expanded)for(const g of REGIONS){const halo=document.createElementNS(ns,'ellipse');for(const [k,v] of Object.entries({cx:g.x,cy:g.y,rx:12,ry:13,fill:g.color,'fill-opacity':'.075',stroke:g.color,'stroke-opacity':'.25','stroke-width':'.22'}))halo.setAttribute(k,v);svg.append(halo);const label=document.createElementNS(ns,'text');label.setAttribute('x',String(g.x));label.setAttribute('y',String(g.y-13.7));label.setAttribute('text-anchor','middle');label.setAttribute('fill',g.color);label.setAttribute('font-size','1.65');label.textContent=g.name;svg.append(label);}
 for(const n of s.galaxy)for(const j of n.links)if(j>n.id){const other=s.galaxy[j],line=document.createElementNS(ns,'line');for(const [k,v] of Object.entries({x1:n.x,y1:n.y,x2:other.x,y2:other.y,stroke:edgeOnPath(n.id,j)?'#d1ffe8':n.id===s.location||j===s.location?'#66baca':'#25495e','stroke-width':edgeOnPath(n.id,j)?'.65':'.32'}))line.setAttribute(k,v);svg.append(line);}
 map.append(svg);
 for(const node of s.galaxy){const b=el('button',`star-node ${node.id===s.location?'current':''} ${s.sectors[node.id].visited?'visited':''} ${s.galaxy[s.location].links.includes(node.id)?'connected':''} ${selected===node.id?'selected':''}`);b.type='button';b.dataset.starId=String(node.id);b.style.left=`${node.x}%`;b.style.top=`${node.y}%`;const known=s.sectors[node.id].visited||(expanded&&Object.hasOwn(LANDMARKS,node.id));if(expanded){b.style.setProperty('--region-color',REGIONS[regionFor(node.id)].color);b.classList.toggle('landmark',Object.hasOwn(LANDMARKS,node.id));b.classList.toggle('mission-target',campaignChapter(s)?.target===node.id);b.classList.toggle('port-node',Object.values(FACTIONS).some(f=>f.ports.includes(node.id)));b.classList.toggle('anomaly-node',s.sectors[node.id].scanned&&s.sectors[node.id].anomaly);}b.title=`${known?s.sectors[node.id].name:'Sistema desconocido'} · ${node.id===s.location?'POSICIÓN ACTUAL':s.galaxy[s.location].links.includes(node.id)?'CONECTADO':'FUERA DE ALCANCE'}`;b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',String(selected===node.id));b.addEventListener('click',()=>{const restoreFocus=document.activeElement===b;selected=node.id;render();if(restoreFocus)map.querySelector(`[data-star-id="${node.id}"]`)?.focus({preventScroll:true});});map.append(b);}
 const cost=travelCost(s,selected),fuelCost=travelFuelCost(s,selected);$('routeInfo').textContent=selected===null?'Selecciona una estrella para consultar una ruta.':selected===s.location?'Esta es la ubicación actual de AURORA-404.':cost===null?'No existe conexión FTL directa desde tu posición. Elige una estrella enlazada.':`DESTINO: ${s.sectors[selected].visited?s.sectors[selected].name:'SISTEMA SIN CARTOGRAFIAR'} · COSTE ${fuelCost} COMBUSTIBLE · ${s.resources.fuel<fuelCost?'AUTONOMÍA INSUFICIENTE':'RUTA DISPONIBLE'}`;
 const advice=plan;const list=$('destinationSelect');list.replaceChildren();const placeholder=el('option','','Selecciona destino');placeholder.value='';list.append(placeholder);for(const node of s.galaxy){const p=s.sectors[node.id],o=el('option','',`${expanded?REGIONS[regionFor(node.id)].name+' · ':''}${p.visited||(expanded&&Object.hasOwn(LANDMARKS,node.id))?p.name:'Sistema '+(node.id+1)}${s.galaxy[s.location].links.includes(node.id)?' · FTL directo':''}`);o.value=String(node.id);list.append(o);}list.value=selected===null?'':String(selected);$('nextHop').disabled=!advice||advice.outward.path.length<2||s.gameOver||!!s.pending||s.resources.fuel<travelFuelCost(s,advice.outward.path[1])||s.systems.engine<20;const hop=advice?.outward.path[1];$('nextHop').textContent=hop===undefined?'SALTAR PRIMER TRAMO':`SALTAR PRIMER TRAMO · ${travelFuelCost(s,hop)} FTL`;const target=selected===null?s.location:selected;$('regionIntel').textContent=expanded?`${REGIONS[regionFor(target)].name} — ${REGIONS[regionFor(target)].description}${LANDMARKS[target]?' '+LANDMARKS[target][2]:''}`:'Universo clásico: las rutas y los mundos de tu partida se conservan.';
 if(advice&&selected!==s.location){
  const route=advice.outward.path.map(i=>s.sectors[i].visited?s.sectors[i].name:`#${i+1}`).join(' → ');
  const retreat=advice.retreat?`Retorno a ${s.sectors[advice.retreat.path.at(-1)].name}: ${advice.retreat.cost} FTL`:'Sin refugio explorado';
  $('routeInfo').textContent+=` | RUTA ${route} (${advice.outward.cost} FTL, ${advice.outward.hops} saltos) | ${retreat} | ${advice.warning}${advice.possibleLocalRecovery?' · plasma potencial sin verificar':''}`;
 }

}
$('destinationSelect').addEventListener('change',()=>{selected=$('destinationSelect').value===''?null:Number($('destinationSelect').value);render();});$('nextHop').addEventListener('click',()=>{const hop=routeAdvisory(s,selected)?.outward.path[1];if(hop!==undefined)run('jump',{target:hop},{keepDestination:true});});$('resupply').addEventListener('click',()=>run('resupply'));
let surfaceSelection=null,surfaceSector=-1,surfaceRoute='direct';
function renderSurface(p){
 renderField();const evaActive=!!s.field;$('surfacePlanning').hidden=evaActive;if(evaActive)return;
 const holder=$('expeditionSites');holder.replaceChildren();const canLand=LANDABLE.includes(p.biome),canEVA=!!fieldMapId(s,0);
 $('surfaceInfo').textContent=!p.scanned?'Escanea primero el mundo para localizar puntos de interés.':!canLand?'Acceso mediante EVA orbital: estación, plataforma o pecio.':`Bioma: ${p.biome} · Riesgo ${p.risk}/4 · Elige enclave, equipo y ruta.`;
 if(surfaceSector!==s.location){surfaceSector=s.location;surfaceSelection=null;surfaceRoute='direct';}
 if(!p.sites.some(x=>x.id===surfaceSelection&&!x.completed))surfaceSelection=p.sites.find(x=>!x.completed)?.id??null;
 const t1=$('expCrew1'),t2=$('expCrew2');for(const select of [t1,t2]){const keep=select.value;select.replaceChildren();for(const c of s.crew){const o=el('option','',`${c.name} · ${c.role} · Salud ${c.health}%`);o.value=c.id;select.append(o);}select.value=s.crew.some(c=>c.id===keep)?keep:(select===t1?'sam':'ada');}
 if(t1.value===t2.value)t2.value=s.crew.find(c=>c.id!==t1.value)?.id||'';
 for(const site of p.sites){
 const d=el('div','surface-site'),title=el('strong','',site.title),desc=el('span','',site.completed?`TERMINADA · ${site.outcome==='success'?'Hallazgo':'Retirada'}`:`Dificultad ${site.difficulty}/6 · Potencial ${site.reward} datos`),button=el('button','',site.completed?'EXPLORADO':surfaceSelection===site.id?'ENCLAVE SELECCIONADO':'SELECCIONAR ENCLAVE');
 button.disabled=!p.scanned||!canEVA||site.completed||s.gameOver||!!s.pending;button.setAttribute('aria-pressed',String(surfaceSelection===site.id));button.addEventListener('click',()=>{surfaceSelection=site.id;renderSurface(p);($('surfaceRoutes').querySelector('button[aria-pressed="true"]')||$('fieldStart')).focus();});d.append(title,desc,button);holder.append(d);}
 const chosen=p.sites.find(site=>site.id===surfaceSelection),brief=chosen&&p.scanned&&canLand?surfaceBrief(s,chosen.id,surfaceRoute):null;
 const teamForEVA=[t1.value,t2.value];$('fieldStart').disabled=!fieldReady(s,surfaceSelection,teamForEVA);const fieldId=$('fieldMode').value!=='classic'?fieldHorrorMap(s,surfaceSelection):fieldMapId(s,surfaceSelection);$('fieldBrief').textContent=p.scanned&&surfaceSelection!==null&&fieldId?FIELD_MAPS[fieldId].name+' · '+FIELD_MAPS[fieldId].description:'Escanea y selecciona un enclave para desplegar el equipo.';
 const map=$('surfaceRoutes');map.replaceChildren();map.dataset.biome=canLand?p.biome:'orbital';$('surfacePlan').hidden=!brief;
 if(!brief){$('expOdds').textContent='Selecciona un lugar disponible para la expedición.';$('surfaceDeploy').disabled=true;return;}
 const origin=el('div','tactical-origin','◉ ZONA DE ATERRIZAJE'),branches=el('div','tactical-branches'),dest=el('div','tactical-destination','◇ '+chosen.title);map.append(origin,branches,dest);
 for(const [key,route] of Object.entries(SURFACE_ROUTES)){const b=el('button','tactical-route');b.type='button';b.setAttribute('aria-pressed',String(surfaceRoute===key));b.disabled=s.gameOver||!!s.pending;b.append(el('strong','',route.name),el('span','',key==='direct'?brief.terrain:key==='survey'?brief.shelter:'Restos y materiales'),el('small','',`${route.oxygen} O₂ · ${route.food} raciones`));b.addEventListener('click',()=>{surfaceRoute=key;renderSurface(p);map.querySelector('button[aria-pressed="true"]')?.focus();});branches.append(b);}
 const team=[t1.value,t2.value],healthy=team.every(id=>s.crew.find(c=>c.id===id)?.health>=20);
 $('expOdds').textContent=`Éxito estimado: ${Math.round(expeditionChance(s,team,chosen,$('expApproach').value,surfaceRoute)*100)}% · ${brief.oxygen} oxígeno, ${brief.food} raciones${healthy?'':' · equipo herido'}`;
 $('surfaceDeploy').disabled=s.gameOver||!!s.pending||!healthy||s.resources.oxygen<brief.oxygen||s.resources.food<brief.food;
}
for(const id of ['expCrew1','expCrew2','expApproach','fieldMode'])$(id).addEventListener('change',()=>renderSurface(current(s)));
$('surfaceDeploy').addEventListener('click',()=>run('expedition',{site:surfaceSelection,team:[$('expCrew1').value,$('expCrew2').value],approach:$('expApproach').value,route:surfaceRoute}));
$('fieldStart').addEventListener('click',()=>{run('fieldStart',{site:surfaceSelection,team:[$('expCrew1').value,$('expCrew2').value],mode:$('fieldMode').value==='classic'?'classic':'horror',...($('fieldMode').value==='rooms'?{layoutRevision:2}:{})});if(s.field)$('fieldCanvas').focus();});
function fieldAction(type,payload){
 if(!s.field)return;const out=act(s,type,payload);
 if(!out.ok){$('fieldMessage').textContent=out.error;return;}
 const previous=s.field;s=out.state;save();if(s.field){queueFieldMotion(previous,s.field,type);if(s.field.health<previous.health)sound('danger');else if(type==='fieldPulse')sound('pulse');else if(type==='fieldDecode')sound('decode');else if(type==='fieldInteract')sound('pickup');else if(type==='fieldMove')sound('step');syncAmbience();renderField();return;}sound(s.gameOver?'danger':'confirm');render();$('fieldStart').focus();const report=s.expeditionHistory[0];setBanner(s.gameOver?'MISIÓN TERMINADA · Consulta la bitácora.':report?.success?'Equipo recuperado con el objetivo. Consulta la bitácora.':'Expedición terminada sin objetivo principal. Consulta la bitácora.');
}
const FIELD_LABELS={K:'Tarjeta de acceso',O:'Objetivo científico',C:'Repuestos',M:'Kit médico (usado)',L:'Registro científico',A:'Botella auxiliar (usada)',H:'Archivo secreto',X:'Archivo de planta inferior'};

// Original native pixel-art renderer: deterministic surfaces, cached scenery and visual-only interpolation.
const ART_STYLES={
 ice:['frost','#8cdbe7','Laboratorio glacial'],cryo:['frost','#a1e8ff','Criogenia'],
 desert:['sand','#d8ad71','Excavación de sílice'],lava:['metal','#e57740','Fundición'],refinery:['metal','#eb9850','Refinería'],
 forest:['organic','#83d6a3','Biosfera'],rogue:['stone','#a598dc','Santuario'],ossuary:['stone','#d3bca2','Osario'],
 station:['tech','#7bc5ce','Estación orbital'],wreck:['wreck','#bd8e7b','Pecio'],gas:['tech','#b7b6f1','Plataforma'],relay:['tech','#c5a7f6','Relé']
};

// Wall-mounted set pieces, drawn from original pixel primitives at native tile resolution.
function drawFixture(p,u,v,type,accent){
 const q=(x,y,w,h,col)=>p(u+x,v+y,w,h,col);
 q(2,3,28,27,'#101923');q(3,3,26,3,'#667681');q(3,28,26,2,'#070c13');
 if(type==='cryopod'||type==='medbay'){q(6,7,20,20,'#4f727e');q(8,8,16,17,'#142f42');q(10,9,12,13,'#43818c');q(14,10,5,4,'#c1dbd4');q(12,14,9,8,'#89aaa9');q(8,7,2,18,'#9ac9d3');q(24,8,2,3,accent);}
 else if(type==='console'||type==='server'||type==='antenna'){q(5,7,22,17,'#354754');q(7,9,18,11,'#0a1d2a');for(let i=0;i<4;i++)q(9,10+i*2,10+(i%2)*4,1,accent);q(7,22,18,3,'#7b8583');if(type==='server'){for(let i=0;i<4;i++){q(5,6+i*5,22,3,'#4b5a62');q(24,7+i*5,2,1,accent);}}if(type==='antenna'){q(13,5,6,19,'#a0a8bd');q(5,7,22,2,'#849ba9');q(7,10,18,2,accent);}}
 else if(type==='furnace'||type==='pipes'||type==='coolant'){q(5,7,22,20,'#3a454c');q(7,9,18,15,'#211f26');for(let i=0;i<4;i++){q(8+i*4,9,2,15,type==='coolant'?'#60b3d0':'#ab704e');q(9+i*4,10,1,10,accent);}q(4,7,24,3,'#8c9a98');q(4,25,24,2,'#8c9a98');}
 else if(type==='roots'||type==='planter'){q(5,9,22,17,'#1d332e');for(const [x,y,w,h] of [[6,9,4,16],[12,7,4,19],[18,11,5,15],[24,8,3,17]]){q(x,y,w,h,'#46734e');q(x-1,y+2,w+2,4,accent);q(x+1,y+5,2,8,'#9cbd71');}}
 else if(type==='idol'||type==='glyph'||type==='ossuary'){q(5,6,22,21,'#51495a');q(7,8,18,17,'#292b3a');q(12,9,8,6,accent);q(10,15,12,3,'#b6a8ae');q(13,18,6,5,accent);q(8,24,16,2,'#84747b');if(type==='ossuary'){q(9,10,4,4,'#d9c7a5');q(19,10,4,4,'#d9c7a5');q(13,16,6,7,'#cdbd9b');}}
 else if(type==='drill'||type==='ore'){q(5,8,22,18,'#655442');q(7,9,9,13,'#ad9671');q(16,12,9,9,'#d3aa67');q(11,22,13,3,'#292a31');if(type==='drill'){q(13,6,6,17,'#9d9e93');q(15,9,2,12,'#ede0bb');q(11,21,10,3,'#5f5145');}}
 else{q(6,7,20,20,type==='locker'?'#566777':'#684f4a');q(8,9,16,16,'#27343e');q(14,9,2,16,'#829296');q(20,15,3,4,accent);if(type==='wreckage'){q(7,9,4,12,'#ad7052');q(10,14,12,3,'#101923');q(17,18,7,6,'#b08671');}}
}
// Original small portraits, data-defined silhouettes and individual uniforms.

const PORTRAIT_ART={
 ada:{skin:['#8a5c51','#b9876e','#d6b19a','#ecd0b2'],hair:['#231d27','#47313a','#705054'],uniform:['#263844','#476d79','#80a6a8'],face:[[27,17],[46,14],[58,20],[62,36],[60,51],[52,64],[43,70],[31,64],[23,52],[21,33]],hairBack:[[15,24],[19,13],[30,8],[47,8],[62,17],[68,34],[67,70],[57,76],[52,49],[22,49],[20,73],[13,63]],fringe:[[16,29],[21,17],[33,12],[50,13],[59,21],[62,35],[50,26],[35,25],[24,36],[22,57],[16,54]],eyeY:35,features:'engineer'},
 ian:{skin:['#835449','#ae7e62','#cfaa83','#ead0a4'],hair:['#171e27','#303d45','#4f5a5b'],uniform:['#3b322e','#8c7156','#c1a37a'],face:[[25,19],[48,15],[60,24],[63,39],[58,54],[50,65],[37,68],[26,58],[20,42]],hairBack:[[17,23],[21,13],[32,8],[51,10],[63,18],[65,31],[60,43],[58,24],[45,21],[25,25],[22,43],[17,35]],fringe:[[19,26],[22,16],[31,12],[50,13],[59,19],[61,29],[51,22],[37,23],[26,28]],eyeY:36,features:'pilot'},
 sam:{skin:['#543935','#845640','#ae7a55','#d5a178'],hair:['#211c27','#44313a','#69474a'],uniform:['#223b35','#436e5e','#88b79a'],face:[[27,18],[48,15],[59,26],[61,44],[54,59],[44,67],[32,63],[23,53],[21,36]],hairBack:[[13,22],[20,11],[34,7],[49,8],[64,18],[69,32],[68,65],[62,76],[54,66],[58,37],[23,35],[24,68],[17,76],[11,65]],fringe:[[16,29],[19,17],[30,12],[48,11],[60,21],[63,33],[51,27],[35,22],[25,29],[23,39],[16,37]],eyeY:36,features:'scientist'},
 leo:{skin:['#997467','#b98e7b','#e1b9a0','#f0d5bb'],hair:['#53525a','#848e91','#bdc1b9'],uniform:['#263646','#52708c','#9ab6cb'],face:[[24,19],[46,15],[60,22],[63,37],[60,54],[51,67],[38,70],[26,59],[21,41]],hairBack:[[17,29],[19,17],[29,10],[50,9],[62,17],[66,32],[61,45],[58,27],[44,23],[25,28],[23,45],[17,37]],fringe:[[19,28],[23,17],[34,13],[50,12],[60,22],[61,29],[49,22],[35,24],[25,29]],eyeY:36,features:'medic'},
 nix:{skin:['#805952','#ae7e71','#c9a391','#e2bda2'],hair:['#25212f','#483849','#745d70'],uniform:['#2d293e','#61546e','#a38cb2'],face:[[27,20],[48,15],[59,24],[61,38],[57,53],[48,65],[36,67],[25,57],[21,40]],hairBack:[[13,30],[17,16],[28,8],[49,7],[62,15],[71,31],[67,62],[60,77],[51,65],[60,38],[23,38],[25,64],[18,75],[10,60]],fringe:[[16,29],[21,17],[31,13],[49,13],[61,23],[64,33],[56,29],[48,22],[36,27],[26,37],[22,54],[16,51]],eyeY:36,features:'specialist'}
};
const portraitCache=new Map();
function crewPortrait(id){const canvas=document.createElement('canvas');canvas.width=84;canvas.height=104;canvas.className='crew-portrait';canvas.setAttribute('aria-hidden','true');const g=canvas.getContext('2d');if(!g)return canvas;if(portraitCache.has(id)){g.drawImage(portraitCache.get(id),0,0);return canvas;}const a=PORTRAIT_ART[id];if(!a)return canvas;const [shadow,base,lit,high]=a.skin,[hd,hm,hh]=a.hair,[ud,um,ul]=a.uniform,p=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},poly=(pts,c)=>pixelPath(g,pts,c),line=(pts,c,w=1)=>pixelLine(g,pts,c,w);
 p(0,0,84,104,'#12212a');for(let k=0;k<8;k++)p(3,5+k*12,78,1,'#20343d');p(2,2,80,2,ul);p(2,100,80,2,ud);
 poly([[2,103],[4,88],[12,79],[28,73],[56,73],[72,79],[80,90],[83,103]],'#101922');poly([[5,103],[9,88],[16,81],[31,75],[52,75],[69,82],[76,89],[80,103]],um);
 poly([[10,90],[22,83],[32,79],[31,96],[26,103],[7,103]],ud);poly([[55,78],[71,84],[76,93],[78,103],[55,103],[52,93]],ud);line([[12,88],[25,82],[33,78]],ul,2);line([[55,79],[68,84],[74,91]],ul,2);
 poly([[29,61],[54,61],[55,77],[49,85],[39,89],[29,79]],shadow);poly([[32,62],[50,62],[50,75],[43,80],[34,75]],base);
 poly(a.hairBack,hd);poly(a.face,shadow);poly(a.face.map(([x,y])=>[x>42?x-2:x+1,y<30?y+1:y-1]),base);
 poly([[26,26],[34,19],[46,20],[51,29],[47,37],[45,49],[49,57],[43,64],[33,60],[27,49],[25,39]],lit);poly([[29,27],[37,23],[45,24],[48,30],[39,32],[30,32]],high);
 poly([[52,27],[58,31],[59,44],[53,53],[48,52],[47,44]],shadow);poly([[23,38],[19,38],[19,47],[24,51],[27,47]],base);poly([[60,39],[64,38],[65,45],[60,50],[58,47]],shadow);
 const y=a.eyeY;line([[27,y-3],[33,y-5],[39,y-3]],hm,2);line([[46,y-3],[52,y-4],[57,y-2]],hd,2);poly([[27,y],[31,y-1],[38,y],[36,y+3],[29,y+3]],'#e8d8bb');poly([[46,y],[50,y-1],[56,y],[54,y+3],[47,y+3]],'#d6c5b1');p(32,y,3,3,'#25363b');p(50,y,3,3,'#283138');p(32,y,1,1,'#e1daca');p(50,y,1,1,'#d9d4ba');
 poly([[41,y+1],[38,y+10],[42,y+13],[46,y+11],[44,y+2]],shadow);line([[40,y+2],[39,y+9],[42,y+10]],high);line([[36,56],[42,55],[49,56]],shadow,2);line([[38,58],[46,58]],lit);line([[31,49],[34,51]],high);line([[53,47],[50,51]],base);
 poly(a.fringe,hm);line(a.fringe.slice(1,5),hh,2);line([[21,25],[27,18],[36,15],[45,15]],hh);
 if(a.features==='engineer'){line([[18,29],[20,53],[24,63]],hh,2);line([[61,31],[64,54],[61,68]],hm,3);p(19,46,3,5,'#c7a773');p(57,47,3,5,'#c7a773');}
 if(a.features==='pilot'){line([[26,16],[40,13],[55,18]],hh,2);line([[23,42],[23,48],[27,54]],hd);line([[36,63],[43,65],[51,61]],shadow,2);}
 if(a.features==='scientist'){for(const xx of [15,18,62,65]){line([[xx,27],[xx-1,45],[xx+1,62],[xx-1,72]],hm,3);for(let yy=31;yy<72;yy+=7)p(xx-1,yy,3,2,hh);}p(19,53,3,4,'#d7b270');}
 if(a.features==='medic'){poly([[26,50],[32,55],[36,59],[43,60],[49,57],[57,49],[57,57],[50,65],[39,69],[29,61]],hm);line([[31,59],[38,63],[44,64],[52,59]],hh,2);g.strokeStyle='#435762';g.lineWidth=2;g.strokeRect(26,33,14,9);g.strokeRect(45,33,14,9);line([[40,36],[45,36]],ul,1);}
 if(a.features==='specialist'){poly([[12,31],[19,17],[29,9],[49,8],[64,17],[71,31],[66,53],[61,68],[56,60],[61,37],[52,23],[38,19],[27,24],[21,41],[25,60],[18,69],[11,52]],hd);line([[15,31],[23,17],[32,13],[48,12],[60,20],[65,33]],hh,2);line([[51,45],[56,41]],'#b48683',1);}
 poly([[28,75],[38,84],[43,93],[31,86],[24,81]],ud);poly([[54,75],[45,84],[43,93],[56,86],[61,81]],ud);line([[26,80],[38,90],[43,96],[48,88],[59,80]],ul,1);
 p(11,94,16,5,ud);p(13,95,12,2,ul);p(58,93,12,7,ud);p(60,95,3,3,ul);p(65,95,3,3,'#d9b879');p(41,94,2,8,'#141f29');
 const copy=document.createElement('canvas');copy.width=84;copy.height=104;copy.getContext('2d').drawImage(canvas,0,0);portraitCache.set(id,copy);return canvas;}

let fieldMotion=null,fieldFrame=0,fieldScenery=null;
function fieldMotionAllowed(){return prefs.motion&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches;}
function queueFieldMotion(before,after,type){
 if(!fieldMotionAllowed()||before.map!==after.map||(before.horror?.deck||0)!==(after.horror?.deck||0)){fieldMotion=null;return;}
 fieldMotion={from:{x:before.x,y:before.y},enemy:fieldEnemyPosition(before),started:performance.now(),type,hit:after.health<before.health,steps:after.steps,dx:after.x-before.x,dy:after.y-before.y};
}

// Authored pixel matrices, same data as the reference atlas. Synchronous drawing works offline and file://.
const EVA_PIXEL_ART={"astronaut":["......OOOO......",".....OHHHHO.....","....OHLLLHHO....","....OHVVVVHO....","....OHVBBVHO....",".....OHHHHO.....","...OOOSSSSOOO...","..OSSSSTTSSSSO..","..OSSSTTTTSSSO..","..OSOSSTTSSOSO..","..OHOOSSSSOOHO..",".....OSTTSO.....",".....OSOOSO.....",".....OSOOSO.....","....OHHOOHHO....","....OOOOOOOO...."],"drone":["......AAA.......",".....AALA.......","..OAAALLAAAO....",".OAAAMMMMAAAO...","OAAOMMMMMMOAAO..","OALOHRRHHOLAAO..","OALOHRRHHOLAAO..","OAAOMMMMMMOAAO..",".OAAAMMMMAAAO...","..OAAALLAAAO....","...OAAOAAO......","..OALO..OALO....","..OAOO..OOAO....","...OO....OO.....","................","................"],"stalker":[".O............O.","OAO..........OAO","OALO........OALO",".OALO......OALO.","..OALOOOOOOALO..","...OAMMMMMAO....","..OAMHMMHMAO....","..OMHRRRRHMO....","..OMMMMMMMMO....","...OAMMMMAO.....","..OAOOMMOOAO....",".OALO.OO.OALO...","OALO......OALO..","OAO........OAO..",".O..........O...","................"],"echo":["......LL........",".....LHHLL......","....LHHHHHL.....","...LHHVVHHHL....","...LHVHHVHHL....","....LHHHHHL.....","....LAMMHAL.....","...LAMMMMHAL....","..LAMLHHLMHAL...","..LAMLHHLMAAL...","...LAMLMLMAL....","....LALLLAL.....","...LAL.L.LAL....","..LL.....LL.....","..L.......L.....","................"],"key":["................","................","...OOOOOOOOOO...","..OLLLLLLLLLLO..","..OLAAAMAAAALO..","..OLAAAMAAAALO..","..OLAAAMHHHALO..","..OLAAAMHHHALO..","..OLAAAMAAAALO..","..OLLLLLLLLLLO..","...OOOOOOOOOO...","................","................","................","................","................"],"objective":[".......OO.......","......OLLO......",".....OLHHLO.....","....OLHHHHLO....","...OLHHLLHHLO...","...OLHLLLLHLO...","...OLHLLLLHLO...","....OLHHHHLO....",".....OLHHLO.....","......OLLO......",".....OOAAOO.....","....OAAAAAAO....","...OALLLLAAAO...","...OOOOOOOOOO...","................","................"],"medkit":["................","................","....OOOOOOOO....","...OLLLLLLLLO...","...OLLLRRLLLO...","...OLLLRRLLLO...","...OLRRRRRRLO...","...OLRRRRRRLO...","...OLLLRRLLLO...","...OLLLRRLLLO...","...OLLLLLLLLO...","....OOOOOOOO....","................","................","................","................"],"oxygen":["......OOOO......","......OLLO......",".....OOOOOO.....","....OLHHHHLO....","....OLHAHHLO....","....OLHAHHLO....","....OLHAHHLO....","....OLHAHHLO....","....OLHAHHLO....","....OLHAHHLO....","....OLHHHHLO....",".....OOOOOO.....","......O..O......","................","................","................"],"log":["................","...OOOOOOOOOO...","..OALLLLLLLLAO..","..OALHHHHHHLAO..","..OALHMMMMHLAO..","..OALHHHHHHLAO..","..OALHMMMMHLAO..","..OALHHHHHHLAO..","..OALHHHHHHLAO..","..OALLLLLLLLAO..","..OAAAAAALAAAO..","...OOOOOOOOOO...","................","................","................","................"],"cargo":["................","....OOOOOOOO....","...OALLLLLLAO...","..OALLLLLLLLAO..","..OAAAAMMAAAAO..","..OAAAAMMAAAAO..","..OALLAMMALLAO..","..OALLAMMALLAO..","..OAAAAMMAAAAO..","..OAAAAMMAAAAO..","...OOOOOOOOOO...","................","................","................","................","................"]};
const EVA_PIXEL_PALETTES={"astronaut":{"O":"#111b24","H":"#c5cfc5","L":"#f0e5cb","V":"#2d5f70","B":"#92d8d9","S":"#829c9e","T":"#c6a86c"},"drone":{"O":"#111820","A":"#66656a","L":"#a8aaa4","M":"#394751","H":"#9dada6","R":"#fb997b"},"stalker":{"O":"#191620","A":"#7e4658","L":"#c18c92","M":"#4a3648","H":"#d0b0a0","R":"#f7baa5"},"echo":{"L":"#7668a7","H":"#c7b5eb","V":"#f5deff","A":"#594879","M":"#292740"},"key":{"O":"#141a20","L":"#e7c681","A":"#a68442","M":"#6d542c","H":"#e4e9be"},"objective":{"O":"#1f1b2a","L":"#997bc8","H":"#e3baf4","A":"#64627b"},"medkit":{"O":"#1a2930","L":"#b6d7c1","R":"#a05161"},"oxygen":{"O":"#16303b","L":"#559fa5","H":"#d2e9dc","A":"#9fc5bd"},"log":{"O":"#121e28","A":"#4e7083","L":"#91d0cb","H":"#aed9d5","M":"#25434f"},"cargo":{"O":"#1c2027","A":"#8c6948","L":"#d5ae75","M":"#4c4939"}};

/* BH 2.3: generated original artwork, cropped to 32x32 transparent cells. */
const BH_ATLAS_CELLS={astronaut:0,drone:1,stalker:2,echo:3,cryo:4,bed:5,lab:6,server:7,console:8,antenna:9,furnace:10,coolant:11,planter:12,altar:13,drill:14,cargo:15};
const BH_PROP_ALIASES={locker:'cargo',tank:'coolant',pump:'coolant',pipes:'coolant',root:'planter',idol:'altar',glyph:'altar',ossuary:'altar',ore:'drill',wreck:'cargo',wreckage:'cargo',cryopod:'cryo',medbay:'bed',roots:'planter'};
const bhAtlas=new Image();let bhAtlasReady=false;
bhAtlas.addEventListener('load',()=>{bhAtlasReady=bhAtlas.naturalWidth===128&&bhAtlas.naturalHeight===128;if(!bhAtlasReady)return;fieldScenery=null;if(s.field)drawFieldScene(s.field);});
bhAtlas.src='./assets/sprites/black-horizon-atlas.png';
function bhDrawArt(ctx,id,x,y,w,h){const cell=BH_ATLAS_CELLS[BH_PROP_ALIASES[id]||id];if(!bhAtlasReady||cell===undefined)return false;const size=Math.floor(Math.min(w,h));if(size<1)return false;ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(bhAtlas,(cell%4)*32,Math.floor(cell/4)*32,32,32,Math.round(x+(w-size)/2),Math.round(y+(h-size)/2),size,size);ctx.restore();return true;}
function bhMaterialDetails(g,map,f){const [,,floor,mid,light,dark]=evaArtFor(f);const p=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};const isWall=(x,y)=>fieldTile(map,x,y)==='#';
 for(let y=0;y<11;y++)for(let x=0;x<17;x++){const u=x*32,v=y*32,t=fieldTile(map,x,y),hash=((x*92821+y*68917)>>>0);
  if(t==='#'){if([[-1,0],[1,0],[0,-1],[0,1]].every(([dx,dy])=>isWall(x+dx,y+dy)))continue;for(let k=0;k<4;k++){const a=4+(hash+k*7)%24,b=8+(hash+k*13)%18;p(u+a,v+b,2,1,'#0b111b55');}continue;}
  if(t!=='.'&&t!=='P')continue;
  for(let k=0;k<8;k++){const a=3+(hash+k*7)%26,b=3+(hash+k*11)%26;p(u+a,v+b,1+(k%3===0?2:0),1,k%3===0?'#c9c4ae16':'#070c1528');}
  if(isWall(x,y-1)){p(u+2,v+2,28,3,'#080e1870');if((x+y)%3===0){p(u+7,v+4,18,2,dark);p(u+8,v+4,16,1,light);}}
  if(isWall(x-1,y))p(u+2,v+2,3,28,'#080e1850');
 }
}
function bhRoomLighting(g,f){if(f.layoutRevision!==2)return;for(const [x,y,w,h] of fieldRooms(f)){const xx=(x+w/2)*32,yy=(y+h/2)*32,r=Math.min(w,h)*19;const glow=g.createRadialGradient(xx,yy,0,xx,yy,r);glow.addColorStop(0,'#e7dfbb16');glow.addColorStop(1,'#e7dfbb00');g.fillStyle=glow;g.fillRect(x*32,y*32,w*32,h*32);}}

function drawEvaSprite(p,id,x,y,scale=2,ctx=null){if(ctx&&bhDrawArt(ctx,id,x,y,16*scale,16*scale))return;const rows=EVA_PIXEL_ART[id],colors=EVA_PIXEL_PALETTES[id];for(let yy=0;yy<rows.length;yy++){const row=rows[yy];for(let xx=0;xx<row.length;xx++){const color=colors[row[xx]];if(color)p(x+xx*scale,y+yy*scale,scale,scale,color);}}}


const EVA_DECK_ART={"ice":["FOSA GLACIAL / LABORATORIO","ice","#203d50","#52758a","#98bfcb","#112331",[{"cells":[[4,1],[5,1],[7,1],[8,1],[4,2],[5,2],[7,2]],"label":"01 · CUARENTENA"},{"cells":[[9,1],[10,1],[12,1]],"label":"02 · REGISTROS"},{"cells":[[4,5],[5,5],[6,5],[7,5],[8,5]],"label":"03 · REFRIGERACIÓN"}]],"cryo":["CRIPTA / SUSPENSIÓN","cryo","#273d46","#658d99","#a9d8dc","#10242c",[{"cells":[[3,1],[5,1],[6,1],[7,1],[8,1]],"label":"01 · AISLAMIENTO"},{"cells":[[4,3],[6,3],[7,3]],"label":"02 · BANCO DE MUESTRAS"},{"cells":[[11,5],[12,5],[14,5]],"label":"03 · CÁMARAS"}]],"desert":["EXCAVACIÓN / SILICIO","sand","#49382a","#8a7350","#c5a471","#231d19",[{"cells":[[3,1],[4,1]],"label":"01 · ACCESO"},{"cells":[[7,1],[8,1],[9,1],[10,1],[11,1]],"label":"02 · PROSPECCIÓN"},{"cells":[[9,5],[10,5],[11,5],[12,5],[13,5]],"label":"03 · EXTRACCIÓN"}]],"forest":["BIOSFERA / SIMBIOSIS","root","#223d30","#4a7250","#93bb78","#13251e",[{"cells":[[5,1],[6,1],[7,1]],"label":"01 · INVERNADERO"},{"cells":[[6,3],[7,3],[8,3]],"label":"02 · CULTIVO"},{"cells":[[10,8],[11,8]],"label":"03 · RAÍZ"}]],"lava":["FUNDICIÓN / BASALTO","heat","#47302d","#875b49","#c58c68","#211b20",[{"cells":[[3,1],[4,1],[5,1],[6,1]],"label":"01 · VENTILACIÓN"},{"cells":[[10,3],[11,3]],"label":"02 · HORNO"},{"cells":[[7,5],[8,5],[9,5],[10,5],[11,5],[12,5],[13,5]],"label":"03 · CONDUCTO"}]],"refinery":["REFINERÍA / PRESIÓN","refinery","#453b36","#806c56","#d4ae7a","#242027",[{"cells":[[3,1],[4,1],[5,1]],"label":"01 · CONTROL"},{"cells":[[8,1],[9,1],[10,1],[11,1],[12,1]],"label":"02 · BOMBEO"},{"cells":[[8,9],[9,9],[10,9],[11,9]],"label":"03 · DEPÓSITO"}]],"rogue":["SANTUARIO / EREBUS","stone","#303242","#68657b","#adadc4","#161823",[{"cells":[[6,1],[7,1],[8,1],[9,1],[10,1]],"label":"01 · VESTÍBULO"},{"cells":[[2,5],[3,5],[4,5],[5,5]],"label":"02 · UMBRAL"},{"cells":[[8,7],[9,7],[10,7],[11,7]],"label":"03 · ALTAR"}]],"ossuary":["OSARIO / ARCHIVO","bone","#3f393b","#81726b","#c3ae96","#211f29",[{"cells":[[5,1],[6,1],[7,1],[8,1],[9,1]],"label":"01 · ANTECÁMARA"},{"cells":[[7,7],[8,7],[9,7]],"label":"02 · NICHO"},{"cells":[[5,9]],"label":"03 · REGISTRO"}]],"station":["ESTACIÓN / CUARENTENA","steel","#303f43","#6c8588","#bacdbe","#14242b",[{"cells":[[3,1],[4,1],[5,1]],"label":"01 · ATRAQUE"},{"cells":[[8,1],[10,1],[11,1],[12,1]],"label":"02 · OFICINAS"},{"cells":[[8,7],[9,7],[10,7],[11,7],[12,7]],"label":"03 · TRÁNSITO"}]],"wreck":["PECIO / SIN PRESIÓN","wreck","#333941","#665e65","#a99b8e","#171c24",[{"cells":[[3,1],[4,1],[5,1]],"label":"01 · CUBIERTA"},{"cells":[[5,5],[7,5],[8,5],[9,5]],"label":"02 · CARGA"},{"cells":[[3,9],[4,9],[5,9],[6,9],[7,9],[8,9]],"label":"03 · EVACUACIÓN"}]],"gas":["PLATAFORMA / TORMENTA","gas","#343951","#6a7898","#b5bed8","#1b2031",[{"cells":[[6,1],[7,1],[8,1],[9,1],[10,1]],"label":"01 · RECEPCIÓN"},{"cells":[[7,3],[8,3],[9,3],[10,3],[11,3]],"label":"02 · TRANSMISOR"},{"cells":[[12,9],[13,9]],"label":"03 · CONDUCTO"}]],"relay":["RELÉ / TRANSMISIÓN","relay","#38374a","#756f98","#c8b8e0","#1c1b2b",[{"cells":[[3,1],[4,1],[5,1],[6,1]],"label":"01 · TERMINALES"},{"cells":[[10,5],[11,5],[12,5],[14,5]],"label":"02 · ANTENA"},{"cells":[[3,9],[4,9],[5,9],[6,9],[7,9]],"label":"03 · CANAL"}]],"cryo-lower":["CRIÓGENIA / ARCHIVO INFERIOR","cryo","#263d44","#6a8995","#bad9df","#0e252a",[{"cells":[[3,1],[4,1],[5,1]],"label":"01 · TRASLADO"},{"cells":[[7,1],[8,1],[9,1],[10,1],[11,1],[12,1]],"label":"02 · LABORATORIO"},{"cells":[[5,9],[6,9],[7,9],[8,9],[9,9],[10,9],[11,9]],"label":"03 · MUESTRAS"}]],"ossuary-lower":["OSARIO / CÁMARA PROFUNDA","bone","#403b40","#8c7d77","#ccbaa3","#221e29",[{"cells":[[6,1],[7,1],[8,1],[9,1],[10,1],[11,1]],"label":"01 · CRIPTA"},{"cells":[[6,7],[7,7],[8,7],[9,7],[10,7],[11,7],[12,7]],"label":"02 · ARCHIVO"},{"cells":[[4,9],[5,9],[6,9],[7,9],[8,9],[9,9],[10,9]],"label":"03 · TÚMULO"}]],"relay-lower":["RELÉ / NÚCLEO SUBTERRÁNEO","relay","#353647","#7e739c","#c3b6e4","#1b1b2d",[{"cells":[[3,1],[4,1],[5,1],[6,1]],"label":"01 · ENLACE"},{"cells":[[8,5],[9,5],[10,5],[11,5],[12,5]],"label":"02 · PROCESADOR"},{"cells":[[3,9],[4,9],[5,9],[6,9],[7,9],[8,9],[9,9]],"label":"03 · NÚCLEO"}]]};
function evaArtFor(f){return EVA_DECK_ART[f.map+(f.horror?.deck===1?'-lower':'')]||EVA_DECK_ART.station;}
function pixelPath(g,points,color,ox=0,oy=0){g.fillStyle=color;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(ox+x,oy+y):g.moveTo(ox+x,oy+y));g.closePath();g.fill();}
function pixelLine(g,points,color,width=1,ox=0,oy=0){g.strokeStyle=color;g.lineWidth=width;g.lineCap='square';g.lineJoin='bevel';g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(ox+x+.5,oy+y+.5):g.moveTo(ox+x+.5,oy+y+.5));g.stroke();}
function paintDeck(g,map,f){const [title,kind,floor,mid,light,dark,zones]=evaArtFor(f),T=32,p=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},tile=(x,y)=>fieldTile(map,x,y),solid=(x,y)=>tile(x,y)==='#';
 const metal=['steel','refinery','heat','wreck','cryo','relay','gas'].includes(kind);
 for(let y=0;y<11;y++)for(let x=0;x<17;x++){const u=x*T,v=y*T,seed=((x*73856093^y*19349663)>>>0),t=tile(x,y),wall=t==='#';p(u,v,T,T,wall?dark:floor);
  if(wall){
   // Continuous walls: boundary treatment depends on actual neighboring walkable geometry.
   const above=!solid(x,y-1),below=!solid(x,y+1),left=!solid(x-1,y),right=!solid(x+1,y);
   p(u+2,v+2,28,28,mid);p(u+3,v+3,26,4,light);p(u+3,v+8,26,21,dark);
   if(metal){p(u+4,v+9,24,17,mid);p(u+6,v+11,20,13,floor);p(u+7,v+12,18,2,light);if(seed%4===0){for(let k=0;k<3;k++)p(u+8,v+16+k*3,16,1,dark);}else if(seed%4===1){p(u+9,v+15,14,6,dark);p(u+11,v+16,10,2,mid);p(u+21,v+20,2,2,light);}else if(seed%4===2){p(u+14,v+14,3,9,light);p(u+10,v+17,10,2,dark);}else{p(u+8,v+21,16,1,dark);}for(const xx of [4,26])for(const yy of [8,26])p(u+xx,v+yy,2,2,light);}
   else if(kind==='ice'){pixelPath(g,[[2,8],[10,3],[20,7],[29,3],[31,20],[23,27],[15,23],[6,29],[2,18]],mid,u,v);pixelPath(g,[[2,8],[10,3],[15,12],[5,16]],light,u,v);pixelLine(g,[[13,6],[15,15],[24,18],[20,28]],'#b0d6e2',1,u,v);}
   else if(kind==='root'){pixelPath(g,[[0,11],[8,8],[12,1],[18,0],[18,9],[24,16],[31,18],[31,25],[20,22],[15,13],[8,17],[0,20]],mid,u,v);pixelLine(g,[[1,15],[9,12],[15,6],[16,13],[23,20],[31,22]],light,2,u,v);}
   else if(kind==='sand'){pixelPath(g,[[2,6],[15,3],[27,7],[31,18],[21,26],[4,29],[1,19]],mid,u,v);pixelLine(g,[[3,7],[14,4],[26,9]],light,2,u,v);pixelLine(g,[[9,16],[17,13],[20,18],[29,20]],dark,2,u,v);}
   else {p(u+3,v+7,26,18,mid);p(u+5,v+10,22,13,floor);pixelLine(g,[[3,9],[12,9],[12,17],[29,17]],dark,2,u,v);if(kind==='bone'&&seed%4===0){pixelPath(g,[[11,7],[18,7],[22,12],[19,18],[19,21],[11,21],[11,18],[7,12]],light,u,v);p(u+10,v+11,4,4,dark);p(u+17,v+11,4,4,dark);}}
   if(above){p(u,v,T,3,light);p(u,v+3,T,2,mid);}if(below){p(u,v+25,T,4,mid);p(u,v+29,T,3,light);}if(left){p(u,v,3,T,light);p(u+3,v,2,T,dark);}if(right){p(u+29,v,3,T,light);p(u+27,v,2,T,dark);}
   if(!above&&!below&&!left&&!right){p(u,v,T,T,dark);p(u+5,v+5,22,22,floor);p(u+6,v+6,20,1,mid);}continue;
  }
  if(metal){p(u,v,T,1,dark);p(u,v,1,T,dark);p(u+1,v+1,30,1,mid);p(u+1,v+1,1,30,mid);p(u+28,v+28,2,2,light);p(u+3,v+28,2,2,mid);
   if(kind==='cryo'){pixelLine(g,[[0,22],[10,22],[14,17],[26,17],[31,11]],'#719ba9',1,u,v);}
   if(kind==='heat'||kind==='refinery'){if(y%2===0){p(u+1,v+12,30,8,dark);for(let k=0;k<7;k++)p(u+2+k*4,v+13,2,6,mid);}else p(u+1,v+28,30,2,'#ad7751');}
   if(kind==='relay'||kind==='gas'){p(u+1,v+12,30,2,dark);p(u+1,v+14,30,1,mid);p(u+1,v+19,30,1,'#8176a8');}
   if(kind==='wreck'&&seed%3===0){pixelLine(g,[[0,4],[8,9],[5,16],[22,21],[31,27]],dark,2,u,v);pixelLine(g,[[7,9],[12,7],[15,1]],'#b7876c',1,u,v);}
  }else if(kind==='ice'){pixelPath(g,[[0,0],[10,6],[20,3],[32,8],[32,0]],mid,u,v);pixelLine(g,[[0,22],[9,17],[14,20],[23,13],[32,14]],mid,1,u,v);pixelLine(g,[[9,17],[7,9],[16,5]],light,1,u,v);}
  else if(kind==='sand'){for(let k=0;k<4;k++){const yy=3+k*7;pixelLine(g,[[2,yy],[9,yy-1],[20,yy+1],[29,yy]],k%2?mid:'#5d4935',1,u,v);}if(seed%5===0)pixelPath(g,[[6,9],[10,7],[15,9],[12,14],[7,14]],mid,u,v);}
  else if(kind==='root'){pixelLine(g,[[0,12],[9,14],[16,10],[23,16],[32,15]],mid,2,u,v);pixelLine(g,[[8,14],[10,22],[17,25]],dark,2,u,v);if(seed%3===0){p(u+17,v+8,2,2,light);p(u+19,v+12,2,2,light);}}
  else {p(u+1,v+1,30,30,mid);p(u+3,v+3,26,26,floor);pixelLine(g,[[4,16],[16,4],[28,16],[16,28],[4,16]],dark,1,u,v);if(kind==='bone')p(u+14,v+14,4,4,'#877969');else if(seed%4===0)p(u+14,v+14,4,4,'#8482a4');}
  if(t==='~'){p(u+2,v+2,28,28,dark);for(let i=0;i<4;i++)pixelPath(g,[[3+i*7,3],[6+i*7,3],[3+i*7,26],[0+i*7,26]],kind==='root'?'#618d4c':kind==='ice'||kind==='cryo'?'#67adc8':'#b86847',u,v);p(u+2,v+2,28,2,light);p(u+2,v+28,28,2,light);}
  if(t==='P'){p(u+12,v+13,8,6,mid);p(u+15,v+11,2,10,light);}
  if(t==='D'||t==='S'||t==='T'){const opened=t==='D'&&f.items.includes('K');p(u+2,v+2,28,28,dark);p(u+3,v+3,26,4,light);p(u+3,v+7,4,22,mid);p(u+25,v+7,4,22,mid);if(opened){p(u+8,v+8,16,19,floor);p(u+8,v+26,16,2,light);}else{p(u+8,v+8,16,18,mid);p(u+9,v+9,6,16,floor);p(u+17,v+9,6,16,floor);p(u+15,v+9,2,16,dark);p(u+19,v+14,3,3,t==='D'?'#d99265':'#b3dfb5');}for(let k=0;k<5;k++)p(u+5+k*5,v+28,3,2,k%2?dark:'#d9ba7d');}
 }
 // Architecture trim reads as continuous solid walls rather than a checkerboard.
 for(let y=0;y<11;y++)for(let x=0;x<17;x++){if(solid(x,y))continue;const u=x*T,v=y*T;for(const [dx,dy] of [[0,-1],[0,1],[-1,0],[1,0]])if(solid(x+dx,y+dy)){if(dx===-1)p(u,v,2,T,dark);if(dx===1)p(u+30,v,2,T,dark);if(dy===-1)p(u,v,T,2,dark);if(dy===1)p(u,v+30,T,2,dark);}}
 // The designer's room markings are only applied on unobstructed plain floor in this specific layout.
 for(const zone of (f.layoutRevision===2?[]:zones)){for(const [x,y] of zone.cells){if(tile(x,y)!=='.')continue;p(x*T+4,y*T+25,24,2,mid);p(x*T+4,y*T+27,24,1,dark);}}
 bhMaterialDetails(g,map,f);bhRoomLighting(g,f);
 for(const [x,y,type] of fieldFixtures(f))if(solid(x,y))paintProp(g,x*T,y*T,type,light,mid,dark);
 for(const [x,y,w,h,type] of fieldRoomProps(f))paintRoomProp(g,x*T,y*T,w*T,h*T,type,light,mid,dark);
 for(const [x,y,w,h,name] of fieldRooms(f)){const xx=x*T+4,yy=y*T+4;if(tile(x,y)==='.') {g.font='bold 7px monospace';g.fillStyle='#101923d9';const tw=Math.min(w*T-8,g.measureText(name).width+4);g.fillRect(xx,yy,tw,10);g.fillStyle=light;g.fillText(name,xx+2,yy+7,tw-4);}}
}

function paintRoomProp(g,x,y,w,h,type,light,mid,dark){if(bhAtlasReady){const cell=BH_ATLAS_CELLS[BH_PROP_ALIASES[type]||type];if(cell!==undefined){g.fillStyle='#0c151d';g.fillRect(x+1,y+1,w-2,h-2);g.fillStyle='#46535a';g.fillRect(x+2,y+2,w-4,2);const cols=Math.max(1,Math.round(w/h)),ww=w/cols;for(let k=0;k<cols;k++)bhDrawArt(g,type,x+k*ww+2,y+2,ww-4,h-4);return;}}const p=(a,b,c,d,e)=>{g.fillStyle=e;g.fillRect(x+a,y+b,c,d)},shape=(pts,c)=>pixelPath(g,pts,c,x,y),line=(pts,c,k=1)=>pixelLine(g,pts,c,k,x,y);
 p(1,1,w-2,h-2,'#111a22');p(3,3,w-6,h-6,mid);p(4,4,w-8,2,light);p(4,h-6,w-8,2,dark);
 if(['cryo','bed','lab'].includes(type)){for(let i=7;i<w-13;i+=24){p(i,7,19,h-14,'#1c3843');p(i+2,9,15,h-18,type==='bed'?'#77938c':'#568c9b');p(i+5,11,9,6,'#c6d0bc');p(i+5,18,9,Math.max(3,h-27),'#8ca9a4');p(i+1,9,1,h-18,light);}}
 else if(['server','console','antenna'].includes(type)){for(let i=7;i<w-12;i+=20){p(i,7,16,h-14,'#283c46');p(i+2,9,12,Math.min(13,h-18),'#12303a');line([[i+3,15],[i+6,12],[i+10,16],[i+13,11]],'#b3d9c2');for(let k=0;k<3;k++)p(i+3+k*4,h-11,2,2,k%2?'#c6a06a':'#8fcdb0');}}
 else if(['tank','pump','furnace','coolant','pipes','drill'].includes(type)){for(let i=7;i<w-12;i+=24){p(i,7,19,h-14,'#26313a');p(i+3,9,13,h-18,type==='coolant'?'#6397a5':'#956b4d');for(let k=0;k<3;k++)p(i+5+k*4,10,1,h-20,light);p(i,7,19,3,'#b2b4a7');p(i,h-10,19,3,'#6d7778');}if(type==='drill')shape([[w-18,8],[w-7,8],[w-7,h-14],[w-12,h-5],[w-18,h-14]],'#c6b59a');}
 else if(['root','planter'].includes(type)){p(5,5,w-10,h-10,'#20382a');for(let i=8;i<w-6;i+=10){shape([[i,h-6],[i+3,13],[i-2,7],[i+7,11],[i+5,h-6]],'#719662');line([[i+2,h-7],[i+4,15],[i,9]],'#a4c581');}}
 else if(['altar','idol','glyph','ossuary'].includes(type)){for(let i=8;i<w-14;i+=22){shape([[i,h-6],[i+2,10],[i+8,5],[i+15,9],[i+18,h-6]],'#5f586a');shape([[i+4,10],[i+12,10],[i+15,15],[i+11,20],[i+6,20]],'#c6b8a2');p(i+5,13,3,3,dark);p(i+10,13,3,3,dark);}}
 else {for(let i=6;i<w-10;i+=20){p(i,6,17,h-12,type==='ore'?'#8a7558':'#4c5c61');p(i+2,8,13,2,light);p(i+7,9,2,h-17,dark);p(i+11,12,3,3,'#c7a775');}if(type==='wreck')line([[5,5],[w/3,h-8],[w/2,6],[w-6,h-7]],'#c68e70',3);}
}

function paintProp(g,x,y,type,light,metal,dark){if(bhDrawArt(g,type,x+1,y+1,30,30))return;const q=(a,b,w,h,c)=>{g.fillStyle=c;g.fillRect(x+a,y+b,w,h)},shape=(pts,c)=>pixelPath(g,pts,c,x,y),line=(pts,c,w=1)=>pixelLine(g,pts,c,w,x,y);
 shape([[2,6],[6,2],[26,2],[30,6],[30,27],[26,30],[6,30],[2,27]],'#101923');q(4,4,24,24,metal);q(5,5,22,2,light);q(5,26,22,2,dark);
 if(type==='cryopod'||type==='medbay'){shape([[8,8],[12,5],[21,5],[25,9],[25,23],[21,27],[11,27],[7,23]],'#203c49');shape([[10,9],[14,7],[20,7],[22,10],[22,22],[19,25],[13,25],[10,21]],'#578795');shape([[14,9],[18,9],[20,12],[19,15],[21,20],[20,23],[13,23],[12,19],[14,15],[13,12]],'#a6c6b9');q(9,10,1,13,'#d3e3d8');q(24,9,2,2,'#8de1bb');}
 else if(type==='console'||type==='server'||type==='antenna'){q(6,7,20,17,'#202d3a');for(let k=0;k<3;k++){q(7,8+k*5,18,4,'#49636a');q(9,9+k*5,10,1,light);q(21,9+k*5,2,2,k===1?'#d9a46e':'#7bc9ae');}if(type==='antenna'){shape([[8,22],[13,12],[14,5],[18,5],[19,12],[24,22],[20,25],[12,25]],'#647a8c');line([[7,11],[12,15],[21,15],[26,11]],light,2);q(15,8,2,13,'#c8d3dc');}else if(type==='console'){q(6,7,20,11,'#102a35');line([[8,14],[12,11],[15,13],[19,9],[23,11]],'#97d6c2');q(9,21,14,2,'#adb4a6');}}
 else if(type==='furnace'||type==='pipes'||type==='coolant'){q(6,7,20,18,'#2d3138');for(let k=0;k<3;k++){const xx=8+k*6;q(xx,8,4,17,type==='coolant'?'#6e9eb0':'#9c6d4e');q(xx+1,9,1,15,light);}q(5,7,22,3,'#a1a69c');q(5,24,22,3,'#646e70');if(type==='furnace'){shape([[11,12],[21,12],[23,20],[20,24],[12,24],[9,20]],'#6b362f');shape([[13,15],[15,11],[18,16],[20,14],[20,21],[12,21]],'#dba05e');}}
 else if(type==='roots'||type==='planter'){q(6,8,20,17,'#203d2c');for(const pts of [[[7,24],[10,14],[8,7],[13,10],[15,22]],[[15,25],[18,13],[22,7],[23,14],[21,24]],[[11,24],[14,18],[20,16],[24,20],[24,25]]]){shape(pts,'#547957');line(pts.slice(0,3),'#a2bc7b',1);}q(8,24,16,2,'#8b9870');}
 else if(type==='idol'||type==='glyph'||type==='ossuary'){shape([[6,25],[9,11],[12,5],[20,5],[23,11],[26,25]],'#504b60');shape([[12,8],[20,8],[23,14],[19,19],[18,24],[14,24],[13,19],[9,14]],type==='ossuary'?'#c5b39b':'#9891b8');q(12,12,3,3,'#242330');q(18,12,3,3,'#242330');q(15,17,2,4,'#242330');line([[7,25],[16,27],[25,25]],light);}
 else if(type==='drill'||type==='ore'){q(6,8,20,17,'#473b33');shape([[7,19],[12,8],[18,11],[20,6],[26,17],[22,25],[10,25]],'#ab9268');shape([[12,8],[18,11],[16,19],[7,19]],'#d1b37b');if(type==='drill'){q(12,7,8,12,'#65716d');shape([[12,19],[20,19],[16,27]],'#bec7b5');for(let i=0;i<3;i++)q(13,9+i*3,6,1,'#333e42');}}
 else {q(7,7,18,18,'#566771');q(8,8,16,16,'#2e414a');q(15,8,1,16,'#8a9ba0');q(19,14,3,3,light);if(type==='wreckage'){shape([[7,8],[15,12],[12,17],[23,20],[26,27],[17,24],[8,18]],'#96765d');line([[8,9],[15,13],[10,18],[23,21]],'#d0aa79',2);}}
}

function drawFieldScene(f,now=performance.now()){
 const canvas=$('fieldCanvas'),ctx=canvas.getContext('2d');if(!ctx)return;
 const map=fieldLayout(f),horror=f.horror,T=32,W=544,H=352,style=ART_STYLES[f.map]||ART_STYLES.station,[kind,accent]=style,[floor,wall,edge,light,danger]=map.palette;
 if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;}ctx.imageSmoothingEnabled=false;
 canvas.dataset.art=bhAtlasReady?'atlas':'fallback';const key=(bhAtlasReady?'atlas:':'fallback:')+f.map+':'+(f.layoutRevision||1)+':'+(horror?'survival':'classic')+':'+(horror?.deck||0)+':'+f.items.includes('K');
 if(!fieldScenery||fieldScenery.key!==key){
  const bg=document.createElement('canvas');bg.width=W;bg.height=H;const g=bg.getContext('2d');g.imageSmoothingEnabled=false;
  paintDeck(g,map,f);
  fieldScenery={key,canvas:bg};
 }
 ctx.drawImage(fieldScenery.canvas,0,0);
 const p=(x,y,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(Math.round(x),Math.round(y),w,h)};
 const motion=fieldMotion&&fieldMotion.steps===f.steps&&fieldMotionAllowed()?fieldMotion:null;
 const t=motion?Math.min(1,Math.max(0,(now-motion.started)/155)):1,phase=t<1?Math.sin(t*Math.PI):0;
 for(let y=0;y<11;y++)for(let x=0;x<17;x++){const tile=fieldTile(map,x,y),u=x*T,v=y*T;if(!['K','O','C','M','L','A','H','X'].includes(tile)||f.items.includes(tile)||tile==='H'&&!horror?.decoded)continue;
  p(u+5,v+25,22,3,'#020811');drawEvaSprite(p,({K:'key',O:'objective',C:'cargo',M:'medkit',L:'log',A:'oxygen',H:'objective',X:'objective'})[tile],u,v,2,ctx);
 }
 const z=fieldEnemyPosition(f);if(z){
  const ex=(motion?.enemy?motion.enemy.x+(z.x-motion.enemy.x)*t:z.x)*T,ey=(motion?.enemy?motion.enemy.y+(z.y-motion.enemy.y)*t:z.y)*T,typ=horror?FIELD_THREATS[f.map].type:'drone';
  p(ex+4,ey+27,24,3,'#0009');drawEvaSprite(p,typ,ex,ey,2,ctx);if(!bhAtlasReady&&phase>0){const k=Math.round(phase*3);if(typ==='drone'){p(ex+8,ey+25+k,4,3,'#8dc6d1');p(ex+20,ey+25+k,4,3,'#8dc6d1');}else if(typ==='stalker'){p(ex+3+k,ey+22,4,7,'#ae7888');p(ex+24-k,ey+22,4,7,'#ae7888');}else{p(ex+8,ey+27-k,3,3,'#b8a4e4');p(ex+21,ey+27-k,3,3,'#b8a4e4');}}  if(horror?.enemy.alert)p(ex+13,ey+1,6,3,'#ffc0a3');
 }
 const px=(motion?motion.from.x+(f.x-motion.from.x)*t:f.x)*T,py=(motion?motion.from.y+(f.y-motion.from.y)*t:f.y)*T,gait=Math.round(phase*3)*(f.steps%2?1:-1);
 p(px+5,py+29,23,3,'#000a');drawEvaSprite(p,'astronaut',px,py-Math.round(phase*2),2,ctx);if(!bhAtlasReady&&(motion?.dx||motion?.dy)){const ox=motion.dx<0?-2:motion.dx>0?2:0,oy=motion.dy<0?-2:motion.dy>0?2:0;p(px+14+ox,py+8+oy,4,2,'#d5ead8');p(px+10,py+26+gait,4,3,'#a4b3a8');p(px+18,py+26-gait,4,3,'#a4b3a8');} if(horror?.stealth)p(px+8,py+20,16,2,'#9ae8bc');if(motion?.type==='fieldPulse'&&t<1){const z=motion.enemy;if(z&&(z.x===f.x||z.y===f.y)&&Math.abs(z.x-f.x)+Math.abs(z.y-f.y)<=4){ctx.strokeStyle='rgba(157,226,241,'+(1-t)+')';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(px+16,py+16);ctx.lineTo(z.x*T+16,z.y*T+16);ctx.stroke();}else{ctx.strokeStyle='rgba(157,226,241,'+(1-t)+')';ctx.beginPath();ctx.arc(px+16,py+16,8+t*18,0,Math.PI*2);ctx.stroke();}}
 if(horror){const known=new Set(horror.deck===1?horror.annexSeen:horror.seen);for(let y=0;y<11;y++)for(let x=0;x<17;x++){const d=Math.abs(x-f.x)+Math.abs(y-f.y);if(!known.has(y*17+x))p(x*T,y*T,T,T,'#030710');else if(d>4)p(x*T,y*T,T,T,'#03071073');else if(d>2)p(x*T,y*T,T,T,'#03071026');}
  const glow=ctx.createRadialGradient(px+16,py+16,8,px+16,py+16,126);glow.addColorStop(0,'#cde9c92c');glow.addColorStop(1,'#03071000');ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);}
 ctx.strokeStyle=horror?.stealth?'#98e1af':'#a0dce0';ctx.lineWidth=1;ctx.strokeRect(Math.round(px)+7.5,Math.round(py)+26.5,17,3);
 if(motion?.hit&&t<1){ctx.strokeStyle='rgba(229,100,94,'+(1-t)+')';ctx.lineWidth=5;ctx.strokeRect(2,2,W-4,H-4);}
 if(t<1&&fieldFrame===0){fieldFrame=requestAnimationFrame(time=>{fieldFrame=0;if(s.field===f&&activeStation==='surface'&&!document.hidden)drawFieldScene(f,time);});}
 else if(t>=1)fieldMotion=null;
}

function renderField(){
 const f=s.field,section=$('fieldActive');section.hidden=!f;document.body.classList.toggle('eva-active',!!f);
 document.querySelectorAll('.station-tab').forEach(b=>{b.disabled=!!f&&b.dataset.station!=='surface';});
 if(!f){if(fieldFrame)cancelAnimationFrame(fieldFrame);fieldFrame=0;fieldMotion=null;return;}
 const map=fieldLayout(f),canvas=$('fieldCanvas'),ctx=canvas.getContext('2d');$('fieldTitle').textContent=map.name;$('fieldSuit').textContent=f.health+'%';$('fieldAir').textContent=f.oxygen+'%';$('fieldSteps').textContent=String(f.steps);
 const horror=f.horror;$('fieldSurvival').hidden=!horror;if(horror){const threat=FIELD_THREATS[f.map];$('fieldAmmo').textContent=String(horror.ammo);$('fieldThreat').textContent=horror.deck===1?'PLANTA INFERIOR · SIN CONTACTO':horror.enemy.hp===0?'NEUTRALIZADA':horror.enemy.alert?'CONTACTO · '+threat.name:'SEÑAL DÉBIL · '+threat.name;$('fieldStealth').setAttribute('aria-pressed',String(horror.stealth));$('fieldStealth').textContent=horror.stealth?'SIGILO: ON':'SIGILO: OFF';$('fieldPulse').disabled=horror.deck===1||horror.ammo===0||horror.enemy.hp===0;$('fieldLog').textContent=horror.lastLog||'Sin registros descifrados.';$('fieldDecode').disabled=!f.items.includes('L')||horror.decoded;$('fieldDecode').textContent=horror.decoded?'FRECUENCIA VERIFICADA':'DESCIFRAR';$('fieldAir').textContent=f.oxygen+'/140';}
 $('fieldMessage').textContent=f.message;$('fieldInventory').textContent=f.items.length?f.items.map(k=>FIELD_LABELS[k]).join(' · '):'Sin objetos recuperados';
 $('fieldObjective').textContent=f.items.includes('O')?'REGRESA A LA ESCLUSA':f.items.includes('K')?'RECUPERA EL OBJETIVO':'BUSCA LA TARJETA DE ACCESO';
 $('fieldPosition').textContent='Columna '+(f.x+1)+', fila '+(f.y+1)+' · '+({'#':'Muro',S:'Esclusa',D:'Mamparo',O:'Objetivo',K:'Tarjeta',C:'Repuestos',L:'Registro',M:'Kit médico',A:'Oxígeno',H:'Depósito secreto','~':'Peligro',P:'Patrulla',T:'Ascensor / interactuar',X:'Archivo de planta inferior'}[fieldTile(map,f.x,f.y)]||'Pasillo');
 $('fieldArtLabel').textContent=(f.layoutRevision===2?'CUBIERTA 2.2 · ':'')+evaArtFor(f)[0]+' · '+(horror?.deck===1?'NIVEL INFERIOR':'NIVEL PRINCIPAL');
 $('fieldTeam').textContent=f.team.map(id=>s.crew.find(c=>c.id===id).name).join(' / ');
 if(fieldFrame){cancelAnimationFrame(fieldFrame);fieldFrame=0;}drawFieldScene(f);
 canvas.setAttribute('aria-label',map.name+' · '+$('fieldPosition').textContent);
}
document.querySelectorAll('[data-field-dir]').forEach(b=>b.addEventListener('click',()=>fieldAction('fieldMove',{direction:b.dataset.fieldDir})));
$('fieldInteract').addEventListener('click',()=>fieldAction('fieldInteract'));
$('fieldStealth').addEventListener('click',()=>fieldAction('fieldStealth'));$('fieldPulse').addEventListener('click',()=>fieldAction('fieldPulse'));$('fieldWait').addEventListener('click',()=>fieldAction('fieldWait'));$('fieldDecode').addEventListener('click',()=>fieldAction('fieldDecode',{channel:Number($('fieldChannel').value)}));
$('fieldAbort').addEventListener('click',()=>{if(confirm('¿Evacuar? Perderás la carga recuperada y el enclave quedará cerrado.'))fieldAction('fieldAbort');});
$('fieldCanvas').addEventListener('keydown',event=>{if(document.querySelector('dialog[open]')||event.altKey||event.ctrlKey||event.metaKey)return;const key=event.key.toLowerCase(),dir={arrowup:'up',w:'up',arrowdown:'down',s:'down',arrowleft:'left',a:'left',arrowright:'right',d:'right'}[key];if(dir){event.preventDefault();fieldAction('fieldMove',{direction:dir});}else if(key==='e'||key===' '){event.preventDefault();fieldAction('fieldInteract');}else if(key==='q'){event.preventDefault();fieldAction('fieldStealth');}else if(key==='f'){event.preventDefault();fieldAction('fieldPulse');}else if(key==='r'){event.preventDefault();fieldAction('fieldWait');}});
let padLast=0,padButtons=[];function pollFieldPad(now){if(s.field&&activeStation==='surface'&&!document.hidden&&!document.querySelector('dialog[open]')&&navigator.getGamepads){const pad=Array.from(navigator.getGamepads()).find(p=>p?.connected&&p.mapping==='standard');if(pad){const down=i=>!!pad.buttons[i]?.pressed;const dir=down(12)||pad.axes[1]<-.6?'up':down(13)||pad.axes[1]>.6?'down':down(14)||pad.axes[0]<-.6?'left':down(15)||pad.axes[0]>.6?'right':null;const actions={0:'fieldInteract',2:'fieldPulse',3:'fieldStealth',1:'fieldWait'};if(dir&&now-padLast>230){fieldAction('fieldMove',{direction:dir});padLast=now;}else for(const [i,action] of Object.entries(actions))if(down(Number(i))&&!padButtons[i]){fieldAction(action);break;}padButtons=pad.buttons.map(b=>b.pressed);}else padButtons=[];}else padButtons=[];if(s.field&&!document.hidden)requestAnimationFrame(pollFieldPad);else setTimeout(()=>pollFieldPad(performance.now()),250);}requestAnimationFrame(pollFieldPad);


// Text-led cinematic sequences: manual advance, replay and skip; no story-state mutation.
const INTRO_CARDS=[
 {title:'HÉCATE · 87 AÑOS DE SILENCIO',body:'La última transmisión de la expedición Hécate llegó hace ochenta y siete años. Después, el espacio quedó mudo.',scene:'archive'},
 {title:'AURORA-404 · PUERTO AURORA',body:'Cinco especialistas cruzan la frontera. Una cinta recuperada del archivo registra un identificador que todavía no debería existir.',scene:'ship'},
 {title:'TRANSMISIÓN ENTRANTE',body:'La señal se repite. Esta vez, el canal de retorno contiene el nombre de la nave. La expedición comienza.',scene:'signal'}
];
const END_CARDS={
 seal:['Las coordenadas se borran de la red.','El sello se cierra. AURORA permanece en este lado del silencio.'],
 become:['Dos registros de navegación convergen.','En el receptor quedan cinco voces y una sola nave.'],
 cross:['La ruta de retorno desaparece detrás de la nave.','Al otro lado, la primera señal todavía no tiene nombre.'],
 truth:['Los archivos se replican por toda la frontera.','La Tierra recibe los nombres y la prueba de lo que ocurrió.'],
 archive:['El mensaje cruza la frontera, incompleto.','El archivo conserva las ausencias que nadie se atreve a nombrar.']
};
let cinematicCards=[],cinematicIndex=0;
function renderCinematic(){const item=cinematicCards[cinematicIndex];if(!item)return;$('cinemaArt').dataset.scene=item.scene;$('cinemaIllustration').src='./assets/cinematics/'+(item.art||'prologue-'+item.scene)+'.svg';$('cinemaCount').textContent=(cinematicIndex+1)+' / '+cinematicCards.length;$('cinemaTitle').textContent=item.title;$('cinemaText').textContent=item.body;$('cinemaNext').textContent=cinematicIndex===cinematicCards.length-1?'FINALIZAR':'CONTINUAR';}
function openCinematic(kind){if($('decision').open||$('welcome').open||$('manual').open)return;if(kind==='ending'){if(!s.campaign||!s.victory)return;const end=missionEnding(s),lines=END_CARDS[end.id]||['La señal parte de AURORA.','La tripulación conserva el registro de la expedición.'];cinematicCards=[{title:'ÚLTIMA TRANSMISIÓN',body:lines[0],scene:'signal'},{title:end.title,body:end.text+' '+lines[1],scene:'ending',art:'ending-'+(Object.hasOwn(END_CARDS,end.id)?end.id:'archive')},{title:'TRIPULACIÓN · EPÍLOGO',body:crewEpilogue(s).map(x=>x.name+': '+x.status).join('\n'),scene:'ship'}];}else cinematicCards=INTRO_CARDS;cinematicIndex=0;renderCinematic();if(!$('cinematic').open)$('cinematic').showModal();}
$('cinemaNext').addEventListener('click',()=>{if(++cinematicIndex>=cinematicCards.length)$('cinematic').close();else renderCinematic();});$('cinemaSkip').addEventListener('click',()=>$('cinematic').close());
$('campaignIntro').addEventListener('click',()=>openCinematic('intro'));$('campaignEndingReplay').addEventListener('click',()=>openCinematic('ending'));

function renderCampaign(){const c=s.campaign,active=!!c,section=$('campaignPanel');$('campaignNew').hidden=active;$('campaignIntro').disabled=!!s.pending||!!s.field||!!c?.battle;$('campaignEndingReplay').hidden=!s.campaign||!s.victory;section.hidden=!active;$('campaignCombat').hidden=!c?.battle;if(!active)return;const ch=campaignChapter(s),blocked=s.gameOver||!!s.pending||!!s.field||!!c.battle;$('campaignHeading').textContent=ch?ch.title:'EPÍLOGO · HÉCATE';$('campaignBrief').textContent=ch?(s.location===ch.target&&current(s).scanned?ch.body:'La señal de Hécate conduce al siguiente punto de investigación. Traza la ruta, conserva las reservas y escanea el destino para recibir el informe completo.'):'Los siete capítulos han terminado. Transmite el último mensaje desde el puente.';const dossier=ch?CAMPAIGN_DOSSIERS[c.chapter]:null,revealed=!!ch&&s.location===ch.target&&current(s).scanned;$('campaignDossier').hidden=!revealed;if(revealed){$('chapterArtImage').src='./assets/cinematics/chapter-'+(c.chapter+1)+'.svg';$('chapterArtLabel').textContent=s.sectors[ch.target].name;}$('campaignScene').textContent=revealed?dossier.intro:'';$('campaignVoice').textContent=revealed?dossier.speaker+' — «'+dossier.line+'»':'';$('campaignArchive').replaceChildren(...campaignArchive(s).map(entry=>{const card=el('article','hecate-record');card.append(el('strong','',entry.chapter),el('small','',entry.decision),el('p','',entry.aftermath));return card;}));$('campaignSurvivors').replaceChildren(...crewEpilogue(s).map(entry=>el('p','',entry.name+' · '+entry.status)));$('campaignTarget').textContent=ch?`${s.sectors[ch.target].name} · ${ch.kind==='battle'?'Neutraliza el contacto orbital':ch.kind==='eva'?'Recupera una muestra':'Escanea el sistema'}`:'OBJETIVOS COMPLETADOS';$('campaignRoute').disabled=!ch||blocked||s.location===ch.target;$('campaignRoute').hidden=!ch;$('campaignChapters').replaceChildren(...CAMPAIGN_CHAPTERS.map((x,i)=>el('span',i<c.chapter?'chapter-done':i===c.chapter?'chapter-current':'chapter-future',String(i+1))));$('campaignChoices').replaceChildren();if(ch)for(const [index,choice] of ch.choices.entries()){const b=el('button','',choice[0]);b.disabled=!campaignReady(s);b.addEventListener('click',()=>run('campaignDecision',{index}));$('campaignChoices').append(b);}$('campaignFight').hidden=!(ch?.kind==='battle'&&s.location===ch.target&&current(s).scanned&&!c.battles.includes(c.chapter)&&!c.battle);$('campaignFight').disabled=blocked||s.systems.hull<20;$('campaignRemote').hidden=!(ch?.kind==='eva'&&s.location===ch.target&&current(s).sites.every(x=>x.completed)&&!current(s).sites.some(x=>x.outcome==='success')&&!c.remote);$('campaignRemote').disabled=blocked||s.resources.data<8;$('campaignFactions').replaceChildren(...Object.entries(FACTIONS).map(([id,v])=>el('div','faction-line',`${v.name} · ${c.reputation[id]}/100 · ${v.description}`)));const trades=$('campaignTrades');trades.replaceChildren();const faction=campaignFaction(s);if(faction&&current(s).scanned){for(const [id,label] of [['fuel','COMBUSTIBLE'],['supplies','VÍVERES Y OXÍGENO'],['maintenance','MANTENIMIENTO']]){const deal=campaignTrade(s,id),b=el('button','',`${label} · ${Object.entries(deal.delta).map(([k,v])=>`${k} ${v>0?'+':''}${v}`).join(' / ')} · ${deal.remaining}/3`);b.disabled=blocked||deal.remaining<=0||Object.entries(deal.delta).some(([k,v])=>v<0&&s.resources[k]<-v);b.addEventListener('click',()=>run('campaignTrade',{id}));trades.append(b);}}else trades.append(el('p','map-help','Comercio disponible en los siete puertos de facción escaneados.'));const secrets=$('campaignSecrets');secrets.replaceChildren(...Object.entries(CREW_SECRETS).map(([id,txt])=>el('p','',CAMPAIGN_CHAPTERS.slice(0,c.chapter).some(x=>x.crew===id)?`${s.crew.find(x=>x.id===id).name}: ${txt}`:`${s.crew.find(x=>x.id===id).name}: ${CREW_PROFILES[id][0]}`)));const b=combatIntel(s);if(b){$('combatRadar').dataset.boss=String(c.chapter);$('combatRadar').dataset.intent=b.intent;$('combatRadar').classList.toggle('player-shielded',b.playerShield>0);$('combatRadar').classList.toggle('enemy-shielded',b.shield>0);$('combatRadar').style.setProperty('--damage',String(1-b.hull/CAMPAIGN_BOSSES[c.chapter].hull));$('combatRadar').style.setProperty('--damage-player',String(1-s.systems.hull/100));$('hostileHullMeter').value=b.hull;$('hostileHullMeter').max=CAMPAIGN_BOSSES[c.chapter].hull;$('hostileShieldMeter').value=b.shield;$('hostileShieldMeter').max=CAMPAIGN_BOSSES[c.chapter].shield;$('playerHullMeter').value=s.systems.hull;$('playerShieldMeter').value=b.playerShield;$('combatName').textContent=b.name;$('combatStatus').textContent=`CASCO HOSTIL ${b.hull} · ESCUDO ${b.shield} · AURORA ${s.systems.hull}% · ESCUDO ${b.playerShield} · TURNO ${b.round+1}`;$('combatIntent').textContent='INTENCIÓN: '+({beam:'RAYO',charge:'RECARGA DE ESCUDO',missile:'MISIL'}[b.intent])+' · '+b.message;$('combatActions').replaceChildren(...Object.entries(COMBAT_ACTIONS).map(([id,o])=>{const button=el('button','',o.name+(o.cost?` · ${o.cost} repuestos`:''));button.disabled=s.resources.parts<o.cost;button.addEventListener('click',()=>run('combat',{id}));return button;}));$('combatRetreat').disabled=s.resources.fuel<8||s.systems.hull<=8;document.querySelectorAll('.station-tab').forEach(b=>b.disabled=b.dataset.station!=='bridge');}}
$('campaignNew').addEventListener('click',()=>{if(!confirm('¿Comenzar campaña Hécate? Sustituirá la misión actual. Exporta antes tu guardado si quieres conservarlo.'))return;s=initial('HECATE-404','campaign');selected=null;switchStation('bridge');save();render();openCinematic('intro');});$('campaignRoute').addEventListener('click',()=>{const ch=campaignChapter(s);if(ch){selected=ch.target;switchStation('nav');render();}});$('campaignFight').addEventListener('click',()=>run('combatStart'));$('campaignRemote').addEventListener('click',()=>run('campaignRemote'));$('combatRetreat').addEventListener('click',()=>run('combatRetreat'));
function renderStories(){
 const holder=$('storyArcs');holder.replaceChildren();
 for(const arc of STORY_ARCS){const progress=s.narrative.arcs[arc.id],card=el('div','story-card');card.append(el('strong','',progress.stage?'◈ '+arc.title:'◇ SEÑAL SIN IDENTIFICAR'),el('span','',progress.stage===0?'Sin pistas':progress.stage===1?`Investigación · ${progress.clues}/3 pistas`:progress.stage===2?(progress.clues>=3?'Revelación completa · decisión disponible':`Investigación · ${progress.clues}/3 pistas`):progress.stage===3?'Consecuencias en curso':`Archivo cerrado · ${progress.resolution}`));holder.append(card);}
 const pending=s.narrative.delayed.length;
 $('storyDecision').disabled=s.gameOver||!!s.pending||!STORY_ARCS.some(a=>s.narrative.arcs[a.id].stage===2&&s.narrative.arcs[a.id].clues>=3);
 $('storyHistory').replaceChildren(el('div','',`${pending} consecuencias pendientes`),...s.narrative.history.slice(0,6).map(entry=>el('p','',`Día ${entry.day} · ${entry.text}`)));
}
const ENGINEERING_LABELS={engine:'Propulsión',life:'Soporte vital',scanner:'Sensores',shield:'Escudos'};
function renderEngineering(){const holder=$('powerControls');holder.replaceChildren();for(const key of POWER_KEYS){const row=el('div','power-row');const label=el('label','',ENGINEERING_LABELS[key]);const input=el('input');input.type='number';input.min='5';input.max='70';input.step='1';input.value=s.engineering.allocation[key];input.dataset.power=key;label.append(input);row.append(label,el('span','',`Nivel ${s.engineering.levels[key]} · Rendimiento ${Math.round(engineeringEfficiency(s,key)*100)}%`));holder.append(row);}const upgrades=$('upgrades');upgrades.replaceChildren();for(const key of POWER_KEYS){const level=s.engineering.levels[key],b=el('button','',level>=3?`${ENGINEERING_LABELS[key]} · MÁXIMO`:`MEJORAR ${ENGINEERING_LABELS[key]} · ${12*level} piezas / ${8*level} datos`);b.disabled=level>=3||s.gameOver||!!s.pending||s.resources.parts<12*level||s.resources.data<8*level;b.addEventListener('click',()=>run('upgrade',{system:key}));upgrades.append(b);}const research=$('research');research.replaceChildren();for(const [id,tech] of Object.entries(RESEARCH)){const done=s.engineering.research.includes(id),b=el('button','',`${tech.name} · ${done?'COMPLETADA':tech.cost+' datos'}`);b.disabled=done||s.gameOver||!!s.pending||s.resources.data<tech.cost;b.addEventListener('click',()=>run('research',{id}));research.append(b);}$('applyPower').disabled=s.gameOver||!!s.pending;$('cascadeStatus').textContent=`Fallos en cascada registrados: ${s.engineering.cascades}`;}
$('applyPower').addEventListener('click',()=>{const allocation=Object.fromEntries([...document.querySelectorAll('[data-power]')].map(i=>[i.dataset.power,Number(i.value)]));const r=act(s,'allocate',{allocation});if(!r.ok){$('powerFeedback').textContent=r.error;return;}s=r.state;save();render();$('powerFeedback').textContent='Energía redistribuida correctamente.';});
function spotlightTarget(selector){const station=stationForTarget(selector);switchStation(station);const target=document.querySelector(selector);if(!target)return;for(let d=target.closest('details');d;d=d.parentElement?.closest('details'))d.open=true;target.scrollIntoView({behavior:prefs.motion?'smooth':'auto',block:'center'});target.classList.add('guide-flash');setTimeout(()=>target.classList.remove('guide-flash'),1800);const focusTarget=target.matches('button,select,input,[href]')?target:target.querySelector('button:not([disabled]),select:not([disabled]),input:not([disabled]),[tabindex]:not([tabindex="-1"])');focusTarget?.focus?.({preventScroll:true});}
function currentGuideStage(){const p=current(s);let stage;if(!p.scanned)stage=0;else if(p.harvested===false || (typeof p.harvested==='number'&&p.harvested===0))stage=1;else if(selected===null)stage=2;else if(selected!==s.location)stage=3;else stage=4;if(s.gameOver)stage=4;return stage;}
function renderLaunchpad(){const p=current(s);const stage=currentGuideStage();const steps=[{card:'launchStepScan',meta:'launchMetaScan',desc:'launchDescScan',target:'#scan',ready:'IR A ESCANEAR ↗',idle:'Descubre el bioma y abre el primer ciclo de recursos.',done:'Bioma y lecturas orbitales confirmadas.'},{card:'launchStepHarvest',meta:'launchMetaHarvest',desc:'launchDescHarvest',target:'#harvest',ready:'IR A EXTRAER ↗',idle:'Extrae recursos para mantener a la tripulación y reparar la nave.',done:'Suministros reunidos en este sistema.'},{card:'launchStepRoute',meta:'launchMetaRoute',desc:'launchDescRoute',target:'#galaxyTitle',ready:'ABRIR CARTA ESTELAR ↗',idle:'Elige una estrella conectada y revisa el coste antes de gastar combustible.',done:'Destino seleccionado y ruta disponible.'},{card:'launchStepJump',meta:'launchMetaJump',desc:'launchDescJump',target:'#jump',ready:'IR AL SALTO FTL ↗',idle:'Cuando tengas ruta y combustible, confirma el salto para avanzar a otro sistema.',done:'FTL autorizado. La nave está lista para abandonar la órbita.'}];for(const [index,item] of steps.entries()){const card=$(item.card),meta=$(item.meta),desc=$(item.desc),button=card.querySelector('.launch-go');const isDone=index<stage;const isCurrent=index===stage;card.dataset.state=isDone?'done':isCurrent?'current':'upcoming';card.setAttribute('aria-current',isCurrent?'step':'false');meta.textContent=isDone?'COMPLETADO':isCurrent?'PASO RECOMENDADO':'PENDIENTE';if(index===2&&selected!==null&&selected!==s.location){desc.textContent=`Destino fijado: ${s.sectors[selected].visited?s.sectors[selected].name:'sistema sin cartografiar'} · ${travelFuelCost(s,selected)} combustible.`;}else if(index===3&&selected!==null&&selected!==s.location){desc.textContent=`Pulsa SALTAR AL DESTINO para ejecutar la ruta a ${s.sectors[selected].visited?s.sectors[selected].name:'tu objetivo'}.`;}else desc.textContent=isDone?item.done:item.idle;button.dataset.target=item.target;button.textContent=isCurrent?item.ready:isDone?'REVISAR ↗':'ABRIR PANEL ↗';button.disabled=index>stage+1;}}
function renderGuide(){const p=current(s);const stages=[['ESCANEA TU PRIMER MUNDO','El primer paso es revelar el planeta. Pulsa ESCANEAR para descubrir su bioma y sus recursos.','scan','#scan'],['OBTÉN SUMINISTROS','Ya conoces este mundo. Extrae recursos para preparar la próxima expedición.','harvest','#harvest'],['PLANIFICA TU RUTA','Elige una estrella conectada en la carta galáctica. La ruta y el coste aparecerán debajo del mapa.','map','#galaxyTitle'],['SALTA A UN NUEVO SISTEMA','Ya has seleccionado un destino. Comprueba el coste FTL y confirma el salto.','jump','#jump'],['EXPLORA LA FRONTERA','Escanea, extrae y explora más sectores. Revisa siempre combustible, soporte vital y tripulación.','surface','#surfacePanel']];let stage;if(!p.scanned)stage=0;else if(p.harvested===false || (typeof p.harvested==='number'&&p.harvested===0))stage=1;else if(selected===null)stage=2;else if(selected!==s.location)stage=3;else stage=4;if(s.gameOver)stage=4;const [title,description,,target]=stages[stage];$('guideTitle').textContent=title;$('guideDescription').textContent=description;$('guideProgress').textContent=s.campaign?`HÉCATE · CAPÍTULOS ${s.campaign.chapter}/7`:`PROTOCOLO ${Math.min(stage+1,5)} / 5 · ${s.discoveries} DE 8 MUNDOS CARTOGRAFIADOS`;$('guideAction').dataset.target=target;$('guideAction').textContent=stage===0?'IR A ESCANEAR ↗':stage===1?'IR A EXTRAER ↗':stage===2?'ABRIR CARTA ESTELAR ↗':stage===3?'IR AL SALTO FTL ↗':'VER EXPLORACIÓN ↗';}
function renderOverview(){const stage=currentGuideStage();const directive=['Escanea tu mundo inicial','Extrae suministros para la misión','Abre la carta estelar','Ejecuta el salto FTL','Mantén el ciclo de exploración'][Math.min(stage,4)];$('overviewDirective').textContent=directive;$('overviewSummary').textContent=stage===0?'Aún no tienes lecturas del planeta actual. Inicia el ciclo de exploración orbital.':stage===1?'Con los datos orbitales listos, reúne combustible, comida y repuestos antes de partir.':stage===2?'Busca un sistema conectado y revisa el consumo antes de comprometer el viaje.':stage===3?'El destino ya está fijado. Solo falta autorizar la maniobra FTL.':'La expedición ya está en marcha. Alterna entre estaciones para mantenerlo todo bajo control.';$('overviewCondition').textContent=s.gameOver?(s.victory?'Misión cumplida':'Misión terminada'):s.systems.life<35||s.systems.hull<35?'Alerta crítica':'Operativa';$('overviewStatus').textContent=s.gameOver?(s.victory?'El atlas ha sido transmitido a la Tierra.':'La AURORA-404 ya no puede continuar.'):(s.systems.life<35||s.systems.hull<35?'Los sistemas vitales requieren atención inmediata en ingeniería.':'La nave mantiene un perfil estable y puede continuar la misión.');const firstOverviewButton=document.querySelector('.bridge-jump-button');if(firstOverviewButton)firstOverviewButton.dataset.target=stage<=1?'#scan':stage===2?'#galaxyTitle':stage===3?'#jump':'#surfacePanel';}

// Original cutaway overlay: presentation only, existing simulation drives the crew and conditions.
const BH_ROOMS=[["engine","Motor",92,126,82,116,"engineering","engine"],["reactor","Reactor",184,126,86,116,"engineering","life"],["quarters","Camarotes",184,52,86,62,"crew",null],["cargo","Almacén",184,254,86,62,"orbital",null],["medical","Enfermería",280,52,92,62,"crew",null],["science","Laboratorio",280,254,92,62,"anomalies","scanner"],["shield","Escudos",280,126,92,116,"engineering",null],["comms","Comunicaciones",382,88,82,76,"orbital","scanner"],["airlock","Esclusa",382,204,82,76,"surface",null],["bridge","Puente",474,136,106,96,"nav",null]];
const BH_BG=["frontier","ash","graveyard","crystal","echoes","erebus","threshold"],BH_CREW={ada:'#72b5c6',ian:'#d6b27c',sam:'#8dc99f',leo:'#c2d6e0',nix:'#bfa3db'},BH_DEFAULT={ada:'engine',ian:'bridge',sam:'science',leo:'medical',nix:'comms'},BH_ASSIGN={bridge:'bridge',engineering:'engine',science:'science',medical:'medical'};
const bhCrewNodes=new Map();let bhTimer;

// Ordered waypoints through the visible door openings and connecting corridors.
const BH_ROUTE_EDGES=[
 ['engine','reactor',[[165,184],[179,184],[193,184]]],
 ['reactor','quarters',[[227,137],[227,120],[227,105]]],
 ['reactor','cargo',[[227,231],[227,248],[227,264]]],
 ['reactor','shield',[[261,184],[275,184],[289,184]]],
 ['shield','medical',[[326,137],[326,120],[326,105]]],
 ['shield','science',[[326,231],[326,248],[326,264]]],
 ['shield','comms',[[359,153],[377,153],[391,153]]],
 ['shield','airlock',[[359,225],[377,225],[391,225]]],
 ['shield','bridge',[[359,184],[377,184],[464,184],[469,184],[485,184]]]
];
function bhRoute(from,to){if(from===to)return [];const q=[[from,[]]],seen=new Set([from]);while(q.length){const [id,path]=q.shift();for(const [a,b,points] of BH_ROUTE_EDGES){const n=a===id?b:b===id?a:null;if(!n||seen.has(n))continue;const next=[...path,...(a===id?points:[...points].reverse())];if(n===to)return next;seen.add(n);q.push([n,next]);}}return [];}
function bhPlayCrew(n){const points=n._deckPending;n._deckPending=null;if(!points||n.hidden||!prefs.motion||document.hidden||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;if(n._deckAnimation)n._deckAnimation.cancel();n._deckAnimation=n.animate(points.map(([a,b])=>({left:a/660*100+'%',top:b/368*100+'%'})),{duration:Math.min(2800,Math.max(500,points.length*120)),easing:'linear'});}
function bhCrewMove(n,id,x,y){const old=n.dataset.deckRoom,prev=n._deckPoint;n.dataset.deckRoom=id;n._deckPoint=[x,y];n.style.left=x/660*100+'%';n.style.top=y/368*100+'%';if(old&&old!==id&&prev){n._deckPending=[prev,...bhRoute(old,id),[x,y]];if(activeStation==='bridge')bhPlayCrew(n);}}
function bhSetup(){for(const [id,name,x,y,w,h,station] of BH_ROOMS){const b=el('button','ship-room');b.type='button';b.dataset.room=id;b.style.left=x/660*100+'%';b.style.top=y/368*100+'%';b.style.width=w/660*100+'%';b.style.height=h/368*100+'%';b.append(el('span','',name));b.addEventListener('click',()=>switchStation(station,{focus:true}));$('tacticalRooms').append(b);}$('tacticalCrewGo').addEventListener('click',()=>switchStation('crew',{focus:true}));}
function bhRender(){const p=current(s),region=isExpanse(s)?regionFor(s.location):0,bg='url("./assets/backgrounds/'+(BH_BG[region]||BH_BG[0])+'.svg")';$('tacticalScene').style.backgroundImage=bg;$('combatRadar').style.backgroundImage=bg;$('tacticalLocation').textContent=p.name.toUpperCase();$('tacticalHull').textContent='CASCO '+s.systems.hull+'%';$('bhHullDamage').dataset.damage=s.systems.hull<35?'critical':s.systems.hull<65?'heavy':s.systems.hull<90?'light':'none';const slots={};for(const c of s.crew){const id=BH_ASSIGN[c.assignment]||BH_DEFAULT[c.id],o=BH_ROOMS.find(x=>x[0]===id);if(!o)continue;const [,,x,y,w,h]=o,slot=slots[id]||0;slots[id]=slot+1;let n=bhCrewNodes.get(c.id);if(!n){n=el('span','deck-crew');n.dataset.crew=c.id;n.style.setProperty('--crew-color',BH_CREW[c.id]);n.title=c.name;n.append(el('i'),el('b','',String(s.crew.indexOf(c)+1)));$('tacticalCrew').append(n);bhCrewNodes.set(c.id,n);}n.hidden=c.health===0||!!s.field?.team.includes(c.id);bhCrewMove(n,id,x+w*(.22+.28*(slot%3)),y+h*(.40+.25*Math.floor(slot/3)));n.classList.toggle('wounded',c.health<35);n.classList.toggle('stressed',c.stress>=75);}
for(const b of $('tacticalRooms').children){const o=BH_ROOMS.find(x=>x[0]===b.dataset.room),v=o[7]?s.systems[o[7]]:null;b.classList.toggle('critical',v!==null&&v<35);b.classList.toggle('damaged',v!==null&&v<70);b.disabled=!!s.field||!!s.campaign?.battle;b.title=o[1]+(v!==null?' · '+v+'%':'');b.setAttribute('aria-label',b.title);}
const crew=$('tacticalCrewStatus');crew.replaceChildren();for(const [i,c] of s.crew.entries()){const d=el('div','tactical-crew-card'),avatar=crewPortrait(c.id),info=el('div','bh-crew-info'),name=el('strong','',String(i+1)+' · '+c.name.split(' ')[0]),role=el('small','',c.role),bar=el('meter'),stress=el('meter');d.style.setProperty('--crew-color',BH_CREW[c.id]);bar.min=stress.min=0;bar.max=stress.max=100;bar.value=c.health;stress.value=c.stress;bar.setAttribute('aria-label','Salud de '+c.name);stress.setAttribute('aria-label','Estrés de '+c.name);stress.className='bh-stress-meter';info.append(name,role,bar,stress,el('span','',c.health===0?'BAJA':c.health+'% SALUD · '+c.stress+'% ESTRÉS'));d.classList.toggle('lost',c.health===0);d.append(avatar,info);crew.append(d);}const recent=$('bhRecentLog');recent.replaceChildren(...s.log.slice(0,3).map(entry=>{const d=el('div','bh-log-item');d.append(el('small','','DÍA '+entry.day),el('span','',entry.text));return d;}));const sys=$('tacticalSystems');sys.replaceChildren();for(const [k,v] of Object.entries(s.systems)){const d=el('div','bh-system'),bar=el('div','bh-segments');bar.setAttribute('aria-hidden','true');for(let i=0;i<10;i++){const seg=el('i');seg.classList.toggle('lit',i*10<v);bar.append(seg);}d.classList.toggle('critical',v<35);d.append(el('strong','',LABEL[k]+' '+v+'%'),bar);sys.append(d);}$('tacticalReport').textContent=s.crew.filter(x=>x.health>0).length+'/5 tripulantes · '+(s.campaign?'HÉCATE '+s.campaign.chapter+'/7':'EXPLORACIÓN LIBRE');$('tacticalCrewGo').disabled=!!s.field||!!s.campaign?.battle;}
function bhCombatEffect(type,before,after,payload){if(type!=='combat'||!before.campaign?.battle)return;const radar=$('combatRadar');clearTimeout(bhTimer);radar.dataset.fx='';void radar.offsetWidth;radar.dataset.fx=payload?.id||'fire';radar.classList.toggle('player-hit',after.systems.hull<before.systems.hull);bhTimer=setTimeout(()=>{radar.dataset.fx='';radar.classList.remove('player-hit');},550);}
bhSetup();

function render(){const p=current(s);bhRender();syncAmbience();$('resupply').hidden=!supplyStation(s);$('resupply').disabled=s.gameOver||!!s.pending||!p.scanned||p.resupplyUsed||s.resources.parts<5;$('resupply').textContent=p.resupplyUsed?'RESERVA DEL PUERTO AGOTADA':'ACOPLAR Y REABASTECER · 5 REPUESTOS';renderGuide();renderLaunchpad();renderOverview();const bridgeDanger=s.systems.life<35||s.systems.hull<35;const dest=$('bridgeDestination');if(dest)dest.textContent=p.name;const sub=$('bridgeSubline');if(sub)sub.textContent=`SECTOR ${String(s.location+1).padStart(3,'0')} · DÍA ${String(s.day).padStart(3,'0')} · ${p.scanned?p.biome:'SUPERFICIE NO ESCANEADA'}`;const hull=$('bridgeHull');if(hull)hull.textContent=`${s.systems.hull}%`;const fuel=$('bridgeFuel');if(fuel)fuel.textContent=`${s.resources.fuel} UN.`;const status=$('bridgeCondition');if(status)status.textContent=s.gameOver?(s.victory?'MISIÓN CUMPLIDA':'MISIÓN TERMINADA'):bridgeDanger?'ALERTA CRÍTICA':'OPERATIVA';$('telemetry').textContent=`SECTOR ${String(s.location+1).padStart(3,'0')} · ${s.gameOver?'MISIÓN FINALIZADA':s.systems.life<35||s.systems.hull<35?'ALERTA DE INTEGRIDAD':'SISTEMAS EN LÍNEA'}`;$('clock').textContent=`DÍA ${String(s.day).padStart(3,'0')} · ${s.discoveries} MUNDOS CARTOGRAFIADOS`;document.body.classList.toggle('ship-danger',s.systems.life<35||s.systems.hull<35);renderMap();renderSurface(p);renderStories();renderEngineering();renderCampaign();$('sectorName').textContent=`${p.name} // SECTOR ${String(s.location+1).padStart(3,'0')}`;
const stats=$('resources');const previousStats=new Map([...stats.querySelectorAll('.stat')].map(item=>[item.dataset.key,Number(item.querySelector('.v')?.textContent)]));stats.replaceChildren();for(const [key,v] of [...Object.entries(s.resources),['day',s.day]]){const a=el('div','stat'),k=el('div','k',LABEL[key]||'DÍA DE MISIÓN'),val=el('div','v',String(v));a.dataset.key=key;const before=previousStats.get(key);if(Number.isFinite(before)&&before!==v&&prefs.motion){a.classList.add(v<before?'metric-drop':'metric-rise');val.classList.add('value-change');}a.append(k,val);stats.append(a);}
$('sectorDetails').replaceChildren();for(const [k,v] of [['REGIÓN',isExpanse(s)?REGIONS[regionFor(s.location)].name:'Sector clásico'],['TIPO DE MUNDO',p.scanned?p.biome:'DESCONOCIDO'],['AMENAZA',p.hazard],['RIESGO',p.scanned?`${p.risk} / 4`:'PENDIENTE'],['LECTURAS',p.scanned?(p.anomaly?'ANOMALÍA DETECTADA':'ESTABLES'):'SIN DATOS']]){const d=el('div','detail');d.append(el('strong','',k),el('span','',v));$('sectorDetails').append(d);}
const hue={'Océano subglacial':'#71b9d4','Desierto cristalino':'#d7ac6e','Mundo selvático':'#5ca882','Luna volcánica':'#e17b4d','Gigante gaseoso':'#a6a1d0','Planeta errante':'#7786a4','Ruinas orbitales':'#a8b1b8'};$('planet').dataset.biome=p.scanned?p.biome:'unknown';$('planet').style.setProperty('--planet-hue',p.scanned?hue[p.biome]||'#7993a5':'#526477');
$('systems').replaceChildren();$('systemsEngineering').replaceChildren();for(const [key,v] of Object.entries(s.systems)){const d=el('div','system'),name=el('span','',LABEL[key]),bar=el('div','bar'),fill=el('div','fill'),num=el('b','',`${v}%`),b=el('button','','REPARAR');fill.style.width=`${v}%`;if(v<35)fill.style.background='#e57c78';bar.append(fill);b.disabled=s.gameOver||!!s.pending||v>=100||s.resources.parts<8;b.addEventListener('click',()=>run('repair',{system:key}));d.append(name,bar,num,b);$('systems').append(d);const clone=d.cloneNode(true);const cloneButton=clone.querySelector('button');cloneButton.disabled=b.disabled;cloneButton.addEventListener('click',()=>run('repair',{system:key}));$('systemsEngineering').append(clone);}
$('crew').replaceChildren();for(const c of s.crew){const m=el('div','member'),avatar=crewPortrait(c.id),info=el('div');info.append(el('div','name',`${c.name} · ${c.role}`),el('div','desc',`${c.trait} · Salud ${c.health}% · Moral ${c.morale}% · Fatiga ${c.fatigue}%`));info.append(el('div','desc',CREW_PROFILES[c.id][1]));info.append(el('div','desc',`Lealtad ${c.loyalty}% · Estrés ${c.stress}% · ${crewStatus(c)}`));const actions=el('div','crew-actions');const counsel=el('button','','APOYO');counsel.disabled=s.gameOver||!!s.pending||c.health===0||s.resources.food<3;counsel.addEventListener('click',()=>run('counsel',{id:c.id}));const assign=el('select');for(const [value,label] of [['auto','Automático'],['bridge','Puente'],['engineering','Ingeniería'],['science','Ciencia'],['medical','Enfermería']]){const o=el('option','',label);o.value=value;assign.append(o);}assign.value=c.assignment;assign.disabled=s.gameOver||!!s.pending||c.health===0;assign.setAttribute('aria-label',`Asignación de ${c.name}`);assign.addEventListener('change',()=>run('assign',{id:c.id,assignment:assign.value}));actions.append(counsel,assign);info.append(actions);m.append(avatar,info);$('crew').append(m);}
$('relationships').replaceChildren();for(const key of PAIRS){const [a,b]=key.split(':'),v=s.relations[key],names=[a,b].map(id=>s.crew.find(c=>c.id===id).name.split(' ')[0]);const d=el('div','relationship'),btt=el('button','',`MEDIAR −4 🍽`);btt.disabled=s.gameOver||!!s.pending||s.resources.food<4||v===100;btt.addEventListener('click',()=>run('mediate',{ids:[a,b]}));d.append(el('span','',`${names.join(' ↔ ')} · ${v}/100`),btt);$('relationships').append(d);}$('log').replaceChildren();for(const entry of s.log){const d=el('div',`entry ${entry.kind||''}`);d.append(el('b','',`DÍA ${entry.day}`),el('span','',entry.text));$('log').append(d);}
$('endingReport').hidden=!s.gameOver||!s.victory;$('endingReport').textContent=s.victory?`${missionEnding(s).title} — ${missionEnding(s).text}`:'';
$('progress').textContent=s.campaign?`CAMPAÑA HÉCATE · ${s.campaign.chapter}/7 CAPÍTULOS`:`MUNDOS EXPLORADOS ${s.discoveries}/8 · DATOS ${s.resources.data}/95`;$('end').textContent=s.campaign?'TRANSMITIR ÚLTIMA SEÑAL':'TRANSMITIR ATLAS';
for(const [id,disable] of [['scan',p.scanned],['harvest',!p.scanned||p.harvested],['fuelRecovery',!p.scanned||p.emergencyFuelUsed||s.resources.oxygen<8||s.systems.hull<=15],['jump',travelCost(s,selected)===null||s.resources.fuel<travelFuelCost(s,selected)||s.systems.engine<20],['rest',s.resources.food<4],['end',s.campaign?s.campaign.chapter!==7:s.discoveries<8||s.resources.data<95]])$(id).disabled=s.gameOver||!!s.pending||disable;
const dialog=$('decision');if(s.pending){$('decisionTitle').textContent=s.pending.title;$('decisionBody').textContent=s.pending.body;$('options').replaceChildren();s.pending.options.forEach((o,i)=>{const b=el('button','',o.label);b.disabled=Object.entries(o.delta||{}).some(([key,value])=>value<0&&s.resources[key]<-value);b.addEventListener('click',()=>run('resolve',{index:i}));$('options').append(b);});if([...$('options').children].every(b=>b.disabled)){const emergency=el('button','','PROTOCOLO DE EMERGENCIA · Daño a la nave y pérdida de moral');emergency.addEventListener('click',()=>run('resolve',{index:-1}));$('options').append(emergency);}if(!dialog.open)dialog.showModal();}else if(dialog.open)dialog.close();bhSyncCommands();}
for(const id of ['scan','harvest','fuelRecovery','rest','end'])$(id).addEventListener('click',()=>run(id));$('jump').addEventListener('click',()=>run('jump',{target:selected}));$('storyDecision').addEventListener('click',()=>run('story'));
$('new').addEventListener('click',()=>{if(!confirm('¿Iniciar una misión nueva? La partida actual se sustituirá. Puedes exportarla antes.'))return;const seed=prompt('Semilla del universo (mismo texto = mismos sectores):',`404-${Date.now().toString(36)}`);if(seed===null)return;const expanded=confirm('¿Explorar la nueva galaxia de 72 sistemas? Aceptar: Expanse. Cancelar: universo clásico de 24 sistemas.');s=initial(seed||'404-ODYSSEY',expanded?'expanse':'classic');selected=null;save();setBanner('Nueva expedición iniciada.');render();});
$('export').addEventListener('click',()=>{const blob=new Blob([JSON.stringify(s,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=`DEEP-SPACE-404-${s.seed.replace(/[^a-z0-9_-]/gi,'_')}.json`;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);setBanner('Copia de partida preparada.');});
$('importTrigger').addEventListener('click',()=> $('import').click());
$('import').addEventListener('change',async e=>{const file=e.target.files?.[0];e.target.value='';if(!file)return;if(file.size>1024*1024){setBanner('Archivo demasiado grande (máximo 1 MB).');return;}try{const incoming=JSON.parse(await file.text()),restored=upgradeSave(incoming);if(!restored)throw Error('Formato o versión de partida no válido.');if(!confirm('¿Sustituir la partida actual por la importada? Exporta tu partida actual antes si deseas conservarla.'))return;s=restored;selected=null;if(s.field)switchStation('surface');else if(s.campaign?.battle)switchStation('bridge');save();render();setBanner('Partida importada correctamente.');}catch(err){setBanner(`Importación fallida: ${err.message}`);}});
$('eventDismiss').addEventListener('click',()=>{clearTimeout(eventTimer);$('missionEvent').hidden=true;});$('helpOpen').addEventListener('click',()=>{$('manual').showModal();});$('manualClose').addEventListener('click',()=>$('manual').close());$('guideAction').addEventListener('click',()=>spotlightTarget($('guideAction').dataset.target));document.querySelectorAll('.launch-go').forEach(button=>button.addEventListener('click',event=>{event.stopPropagation();spotlightTarget(button.dataset.target);}));document.querySelectorAll('.launch-card').forEach(card=>card.addEventListener('click',event=>{if(event.target.closest('button,select,input,a,label'))return;spotlightTarget(card.dataset.target);}));$('guideHide').addEventListener('click',()=>{$('missionGuide').hidden=true;});$('welcomeStart').addEventListener('click',()=>{if($('welcomeRemember').checked){try{localStorage.setItem(INTRO_KEY,'1');}catch{}}$('welcome').close();});$('welcomeManual').addEventListener('click',()=>{$('welcome').close();$('manual').showModal();});try{if(!localStorage.getItem(INTRO_KEY))$('welcome').showModal();}catch{};
function setupBridgeFx(){const bridge=document.querySelector('.bridge-viewport');if(!bridge)return;const reset=()=>{bridge.style.setProperty('--spot-x','72%');bridge.style.setProperty('--spot-y','34%');bridge.style.setProperty('--tilt-x','0px');bridge.style.setProperty('--tilt-y','0px');};reset();bridge.addEventListener('pointermove',event=>{if(!prefs.motion){reset();return;}const rect=bridge.getBoundingClientRect(),x=(event.clientX-rect.left)/rect.width,y=(event.clientY-rect.top)/rect.height;bridge.style.setProperty('--spot-x',`${(x*100).toFixed(1)}%`);bridge.style.setProperty('--spot-y',`${(y*100).toFixed(1)}%`);bridge.style.setProperty('--tilt-x',`${((x-.5)*18).toFixed(1)}px`);bridge.style.setProperty('--tilt-y',`${((y-.5)*14).toFixed(1)}px`);});bridge.addEventListener('pointerleave',reset);}
function setupObservers(){const reveal=[...document.querySelectorAll('.panel,.mission-guide,.launch-card,.bridge-viewport,.command-strip,.stat,.station-view')];reveal.forEach(node=>node.classList.add('reveal-item'));if('IntersectionObserver' in window){const revealObserver=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add('is-revealed');revealObserver.unobserve(entry.target);}}, {threshold:.14});reveal.forEach(node=>revealObserver.observe(node));}else reveal.forEach(node=>node.classList.add('is-revealed'));}
document.querySelectorAll('.station-tab').forEach(button=>button.addEventListener('click',()=>switchStation(button.dataset.station,{focus:true})));document.querySelectorAll('.bridge-jump-button').forEach(button=>button.addEventListener('click',()=>spotlightTarget(button.dataset.target)));setupBridgeFx();setupObservers();
function bhSyncCommands(){const locked=!!s.field||!!s.campaign?.battle||!!s.pending||s.gameOver;document.querySelectorAll('[data-command]').forEach(b=>{const source=$(b.dataset.command);b.disabled=locked||!source||source.disabled;});document.querySelectorAll('[data-station-link],#bhCrewManage,#bhJournal').forEach(b=>b.disabled=!!s.field||!!s.campaign?.battle);}
function bhSetupCommandDeck(){document.querySelectorAll('[data-command]').forEach(b=>b.addEventListener('click',()=>{if(!b.disabled)$(b.dataset.command).click();}));document.querySelectorAll('[data-station-link]').forEach(b=>b.addEventListener('click',()=>switchStation(b.dataset.stationLink,{focus:true})));$('bhCrewManage').addEventListener('click',()=>switchStation('crew',{focus:true}));$('bhJournal').addEventListener('click',()=>spotlightTarget('#journalPanel'));const b=$('bhFullscreen');b.hidden=!document.fullscreenEnabled;const sync=()=>{const active=!!document.fullscreenElement;b.setAttribute('aria-pressed',String(active));b.textContent=active?'SALIR DE PANTALLA COMPLETA':'PANTALLA COMPLETA';};b.addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{setBanner('Pantalla completa no disponible en este navegador.');}sync();});document.addEventListener('fullscreenchange',sync);sync();}
bhSetupCommandDeck();
switchStation(activeStation);
$('decision').addEventListener('cancel',event=>{if(s.pending)event.preventDefault();});render();if(invalidLocalSave)setBanner('AVISO: guardado local dañado. Se ha intentado preservar una copia de recuperación en este navegador; puedes exportar la misión actual.');

if('serviceWorker' in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
