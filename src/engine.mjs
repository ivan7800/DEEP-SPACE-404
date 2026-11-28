export const VERSION=5;
export const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export function hashSeed(seed){let h=2166136261; for(const c of String(seed)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
export function rng(seed){let x=hashSeed(seed)||1;return ()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return(x>>>0)/4294967296;};}
const syll=['Astra','Vega','Nox','Erebus','Lyra','Khepri','Orion','Solis','Tethys','Kepler','Nyx','Helion'];
const hazards=['Nebulosa de partículas','Campo gravitacional','Tormenta de radiación','Ecos electromagnéticos','Silencio absoluto'];
const biomes=['Océano subglacial','Desierto cristalino','Mundo selvático','Luna volcánica','Gigante gaseoso','Planeta errante','Ruinas orbitales'];
export function sector(seed,index){const r=rng(`${seed}:sector:${index}`);const n=1+Math.floor(r()*999);return {id:index,name:`${syll[Math.floor(r()*syll.length)]}-${n}`,biome:biomes[Math.floor(r()*biomes.length)],hazard:hazards[Math.floor(r()*hazards.length)],risk:1+Math.floor(r()*4),richness:1+Math.floor(r()*4),anomaly:r()>.55,visited:false,scanned:false,harvested:false,incidentResolved:false,emergencyFuelUsed:false,sites:expeditionSites(seed,index)};}
export const LANDABLE=['Océano subglacial','Desierto cristalino','Mundo selvático','Luna volcánica','Planeta errante'];
const SITES=['Señal enterrada','Estructura ancestral','Biosfera desconocida','Falla de energía','Restos de expedición','Monolito silencioso'];
export function expeditionSites(seed,index){const r=rng(`${seed}:surface:${index}:v1`);return Array.from({length:2},(_,i)=>({id:i,title:SITES[Math.floor(r()*SITES.length)],difficulty:2+Math.floor(r()*5),reward:8+Math.floor(r()*12),completed:false,outcome:null}));}
export const SURFACE_ROUTES={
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
export function surfaceBrief(s,site,route='direct'){
 const p=current(s),r=Object.hasOwn(SURFACE_ROUTES,route)?SURFACE_ROUTES[route]:null;
 if(!r||!p.sites.some(x=>x.id===site)||!LANDABLE.includes(p.biome))return null;
 const terrain=TERRAIN[p.biome]||['Terreno inestable','Refugio'];
 return {...r,terrain:terrain[0],shelter:terrain[1],site:p.sites[site].title};
}
export function expeditionChance(s,team,site,approach,route='direct'){const crew=team.map(id=>s.crew.find(c=>c.id===id));const strength=crew.reduce((v,c)=>v+c.skill+(c.assignment==='science'?1:0)+(c.assignment==='engineering'?1:0)-Math.floor(c.fatigue/35)-Math.floor(c.stress/50),0);return clamp(0.52+(strength-site.difficulty*2)*.045+(approach==='cautious'?.14:-.08)-current(s).risk*.035+(Object.hasOwn(SURFACE_ROUTES,route)?SURFACE_ROUTES[route].bonus:0),.08,.95);}
export const CREW=[{id:'ada',name:'Ada Voss',role:'Ingeniera',skill:4,trait:'Meticulosa'},{id:'ian',name:'Ilan Rhee',role:'Piloto',skill:4,trait:'Impulsivo'},{id:'sam',name:'Samira Okafor',role:'Científica',skill:5,trait:'Curiosa'},{id:'leo',name:'Leo Maren',role:'Médico',skill:4,trait:'Empático'},{id:'nix',name:'Nix Calder',role:'Especialista',skill:3,trait:'Desconfiado'}];
export function initialRelations(){const pairs={};for(let i=0;i<CREW.length;i++)for(let j=i+1;j<CREW.length;j++)pairs[`${CREW[i].id}:${CREW[j].id}`]=50;return pairs;}
export const PAIRS=Object.keys(initialRelations());
export function relationship(s,a,b){const key=[a,b].sort((x,y)=>CREW.findIndex(c=>c.id===x)-CREW.findIndex(c=>c.id===y)).join(':');return s.relations[key]??50;}
function relationDelta(s,a,b,delta){const key=[a,b].sort((x,y)=>CREW.findIndex(c=>c.id===x)-CREW.findIndex(c=>c.id===y)).join(':');if(Object.hasOwn(s.relations,key))s.relations[key]=clamp(s.relations[key]+delta,0,100);}
function personal(s,id,changes){const c=s.crew.find(x=>x.id===id);if(!c)return;for(const [k,v] of Object.entries(changes))c[k]=clamp(c[k]+v,0,100);}
function history(s,msg){s.crewHistory.unshift({day:s.day,text:msg});s.crewHistory=s.crewHistory.slice(0,40);note(s,msg,'signal');}
export function crewStatus(c){return c.stress>=85?'AL BORDE':c.loyalty<=20?'DESAFECTO':c.morale<30?'DESMORALIZADO':c.fatigue>75?'EXHAUSTO':'OPERATIVO';}
// Narrative threads have persistent clues, delayed repercussions and deterministic triggers.
export const STORY_ARCS=[
 {id:'echo',title:'EL ECO DE LOS AUSENTES',intro:'Una voz humana atraviesa una frecuencia anterior al primer viaje interestelar.',clue:'La emisión contiene coordenadas y una advertencia: «no respondáis».',reveal:'La baliza lleva cientos de años repitiendo las últimas palabras de una expedición imposible.'},
 {id:'garden',title:'EL JARDÍN DE CRISTAL',intro:'Bajo la superficie palpitan estructuras que parecen cultivar recuerdos.',clue:'Las muestras reproducen fragmentos del diario de la tripulación.',reveal:'La biosfera aprende de quienes la observan y puede alterar su percepción.'},
 {id:'threshold',title:'EL UMBRAL NEGRO',intro:'Una geometría imposible aparece detrás de una estrella apagada.',clue:'Las lecturas señalan una tecnología capaz de estabilizar el salto FTL.',reveal:'Alguien selló deliberadamente esta ruta para impedir que algo la cruzase.'}
];
export function narrativeInitial(){return {arcs:Object.fromEntries(STORY_ARCS.map(a=>[a.id,{stage:0,clues:0,choice:null,resolution:null}])),delayed:[],history:[]};}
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
export const POWER_KEYS=['engine','life','scanner','shield'];
export const RESEARCH={efficiency:{name:'Reactores de alto rendimiento',cost:35},reinforcement:{name:'Blindaje adaptativo',cost:40},automation:{name:'Mantenimiento autónomo',cost:45}};
export function engineeringInitial(){return {allocation:{engine:30,life:35,scanner:20,shield:15},levels:{engine:1,life:1,scanner:1,shield:1},research:[],cascades:0};}
export function engineeringEfficiency(s,system){const eng=s.engineering;const allocation=eng.allocation[system];const level=eng.levels[system];const support=s.crew.filter(c=>c.assignment===(system==='scanner'?'science':system==='life'?'medical':'engineering')&&c.health>=20).length;
 return clamp(0.5+allocation/70+(level-1)*0.1+support*.05+(eng.research.includes('efficiency')?.10:0),.25,1.45);}
function engineeringTick(s,cost){const eng=s.engineering;const supply=engineeringEfficiency(s,'life');const wear=engineeringEfficiency(s,'engine');s.systems.engine=clamp(s.systems.engine-Math.max(0,Math.round(cost*(2.8-wear))),0,100);s.systems.life=clamp(s.systems.life-Math.max(0,Math.round(cost*(2.5-supply))),0,100);
 if(s.systems.life<35){const damage=Math.ceil((35-s.systems.life)/20)*cost;s.resources.oxygen=clamp(s.resources.oxygen-damage,0,999);if(s.systems.life<18){s.systems.hull=clamp(s.systems.hull-2*cost,0,100);eng.cascades++;note(s,'FALLO EN CASCADA: soporte vital crítico; la presión daña el casco.','danger');}}
 if(s.systems.engine<20){s.systems.hull=clamp(s.systems.hull-cost,0,100);note(s,'ALERTA: vibración del motor transmitida al casco.','danger');}
 if(eng.research.includes('automation')&&s.resources.parts>=1&&s.systems.life<75){charge(s,{parts:-1});s.systems.life=clamp(s.systems.life+3,0,100);}
}
// Authored 72-system atlas: geographic topology is fixed; minor worlds vary by seed.
export const REGIONS=[
 {name:'Frontera humana',start:0,count:11,x:16,y:77,color:'#75d8bf',description:'Últimas colonias y rutas de suministros.',biomes:['Ruinas orbitales','Océano subglacial','Desierto cristalino']},
 {name:'Mar de cenizas',start:11,count:10,x:42,y:83,color:'#e2a56b',description:'Fumarolas, minerales y estrellas jóvenes.',biomes:['Luna volcánica','Desierto cristalino','Gigante gaseoso']},
 {name:'Cementerio estelar',start:21,count:10,x:17,y:43,color:'#a7b7cb',description:'Astilleros perdidos y restos de expediciones.',biomes:['Ruinas orbitales','Planeta errante']},
 {name:'Jardín de cristal',start:31,count:10,x:43,y:48,color:'#8ed791',description:'Biosferas que conservan recuerdos.',biomes:['Mundo selvático','Océano subglacial','Desierto cristalino']},
 {name:'Nebulosa de los ecos',start:41,count:10,x:69,y:73,color:'#bd94ed',description:'Transmisiones que preceden a su emisor.',biomes:['Gigante gaseoso','Planeta errante','Mundo selvático']},
 {name:'Abismo de Erebus',start:51,count:10,x:81,y:36,color:'#78a7e3',description:'Estrellas agonizantes y gravedad anómala.',biomes:['Planeta errante','Ruinas orbitales','Luna volcánica']},
 {name:'Umbral negro',start:61,count:11,x:53,y:15,color:'#e98a9d',description:'La frontera de la cartografía humana.',biomes:['Planeta errante','Ruinas orbitales','Gigante gaseoso']}
];
export const LANDMARKS={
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
export function regionFor(id){return REGIONS.findIndex(g=>id>=g.start&&id<g.start+g.count);}
export function expanseSector(seed,id){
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
export function expanseGalaxy(seed){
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
export function isExpanse(s){return s.sectors.length===72;}
export function supplyStation(s){return isExpanse(s)&&REGIONS.some(g=>g.start===s.location);}

// Campaign is a distinct optional game mode; sandbox and legacy saves keep their original rules.
export const CAMPAIGN_CHAPTERS=[{"title":"I · La última frontera","target":0,"kind":"scan","crew":"ada","faction":"coalition","body":"Puerto Aurora recibe una transmisión de la expedición Hécate, desaparecida hace 87 años. Ada reconoce su propia firma de mantenimiento al final del mensaje. Alguien ha reparado AURORA antes de que existiera.","choices":[["Responder y compartir la señal",5,0,8],["Clasificar el mensaje y proteger la tripulación",0,5,-4],["Analizar la firma en privado",8,0,10]]},{"title":"II · Los que no regresaron","target":11,"kind":"battle","crew":"ian","faction":"guild","body":"En Ícaro una fragata minera sin tripulación exige un código de acceso. Ilan reconoce el patrón de ataque de su antiguo escuadrón. El cargamento contiene el último registro de Hécate.","choices":[["Entregar el registro a los mineros",4,0,8],["Proteger el convoy y sellar el registro",0,8,-4],["Conservar la tecnología del enemigo",8,0,12]]},{"title":"III · El jardín imposible","target":35,"kind":"eva","crew":"sam","faction":"archive","body":"Las raíces de Mnemosine conservan recuerdos de Samira que nunca escribió. Recupera una muestra mediante EVA o la expedición táctica. Si el equipo falla, existe un protocolo alternativo de análisis remoto.","choices":[["Compartir la muestra con el Archivo",8,0,7],["Destruir la muestra tras documentarla",0,8,-8],["Cultivar el tejido en contención",12,0,15]]},{"title":"IV · Las voces del vacío","target":45,"kind":"scan","crew":"leo","faction":"archive","body":"Una voz de Leo describe el colapso de AURORA con precisión. El médico confiesa que la tripulación fue elegida a partir de un registro anterior a sus nacimientos. Hécate podría ser la misma nave.","choices":[["Contar toda la verdad",8,0,9],["Informar solo al equipo médico",0,7,-6],["Contrastar el futuro con los registros",10,0,11]]},{"title":"V · La estrella muerta","target":55,"kind":"battle","crew":"nix","faction":"guild","body":"El observatorio de Erebus emite una señal de retorno, pero una nave de vigilancia guarda el núcleo. Nix admite que fue contratado para destruirlo. Es la única prueba de que Hécate regresó.","choices":[["Transmitir el núcleo a los aliados",8,0,8],["Aislar el núcleo y honrar el pacto",0,10,-8],["Integrar su información en AURORA",12,0,12]]},{"title":"VI · El horizonte negro","target":61,"kind":"scan","crew":"ada","faction":"coalition","body":"En Horizonte se abre una ventana de navegación que muestra la Tierra sin humanidad. Ada localiza una firma de AURORA idéntica a la de Hécate. Hay una salida, pero no todas las versiones del futuro pueden sobrevivir.","choices":[["Pedir ayuda a las facciones",6,0,6],["Aislar la ventana y preparar el cierre",0,10,-7],["Calibrar el motor para el cruce",10,0,10]]},{"title":"VII · Más allá del umbral","target":71,"kind":"battle","crew":"sam","faction":"archive","body":"El Umbral Negro responde con cinco voces: las de la tripulación. Una entidad protege el punto de transición. Tras neutralizarla, decide qué mundo recibirá el último mensaje de AURORA.","choices":[["Transmitir la verdad a la Tierra",8,0,6],["Sellar el umbral",0,8,-8],["Cruzar hacia el otro horizonte",12,0,15]]}];
export const CAMPAIGN_DOSSIERS=[{"intro":"La estación de Puerto Aurora se queda sin iluminación durante nueve segundos. Al volver la corriente, una cinta magnética gira en un lector desconectado. El manifiesto de Hécate consta de cinco plazas, ninguna ocupada. La última línea contiene la matrícula de nuestra nave.","speaker":"Ada Voss","line":"No es una falsificación. El error de calibración de la firma es el mío. Nadie más trabaja así.","outcomes":["La Coalición difunde la cinta. Varias colonias responden con copias idénticas de la misma señal.","Ada guarda la cinta en una caja de herramientas y pide que nadie vuelva a reproducirla.","El análisis revela una marca temporal imposible: la transmisión termina después de nuestro próximo salto."]},{"intro":"Los astilleros de Ícaro han dejado de contestar. Entre los restos de la fundición, una fragata ejecuta una secuencia de identificación sin esperar respuesta. Sus bodegas emiten una señal de emergencia de Hécate. El contacto armado no parece distinguir entre una nave civil y una invasión.","speaker":"Ilan Rhee","line":"Ese código de ataque se retiró del servicio antes de que yo ingresara. Pero lo recuerdo. Recuerdo haberlo usado.","outcomes":["El Gremio recibe el manifiesto y encuentra una ruta de convoy abandonada.","Los mineros son evacuados. El registro queda bajo custodia y el piloto evita hablar del pasado.","Un módulo intacto reconoce a Ilan como comandante de una nave que jamás pilotó."]},{"intro":"Las imágenes orbitales muestran claros que cambian de forma cuando la cámara pierde el enfoque. El tejido vegetal está reproduciendo un compartimento de AURORA, incluidas las marcas de desgaste del suelo. Una muestra viable podría demostrar que no estamos ante una simple imitación.","speaker":"Samira Okafor","line":"Hay una mesa de laboratorio ahí abajo. Es la que tenía en mi primer trabajo. Incluso conserva la quemadura del borde.","outcomes":["El Archivo recibe una muestra aislada y confirma que conserva memoria de sucesos no registrados.","La descontaminación termina sin incidentes. En el último contenedor aparece una huella de mano por dentro.","La muestra cultivada reproduce el sonido de una puerta que aún no hemos instalado."]},{"intro":"En la nebulosa, el receptor devuelve un mensaje médico completo, con constantes vitales, hora y pronóstico. La grabación pertenece a un día que todavía no hemos vivido. El identificador del paciente coincide con AURORA. Leo pide hablar con el mando sin testigos.","speaker":"Leo Maren","line":"No me eligieron por mi experiencia. Me mostraron una lista con nuestros nombres. Estaba fechada antes de mi nacimiento.","outcomes":["El equipo comparte sus recuerdos y descubre coincidencias que nadie puede explicar.","Leo archiva el diagnóstico. La tripulación percibe su silencio, pero desconoce el motivo.","Las grabaciones futuras dejan de coincidir cuando alteramos deliberadamente una rutina a bordo."]},{"intro":"El sol de Erebus ya no produce luz visible. Su observatorio conserva un núcleo de navegación que identifica a Hécate como nave retornada. Una plataforma de vigilancia sigue defendiendo la instalación. Nix conoce el protocolo de destrucción del núcleo y su código de autorización.","speaker":"Nix Calder","line":"Mi contrato decía que era basura contaminada. Ahora sé que me pagaron para borrar a cinco personas.","outcomes":["El Gremio conserva una copia del núcleo. La prueba ya no depende de una sola nave.","Nix desactiva el transmisor y conserva el núcleo en una caja blindada.","El ordenador de AURORA reconoce el núcleo como una copia de su propia memoria."]},{"intro":"La estación Horizonte presenta dos rutas en el mismo volumen de espacio. Una devuelve las coordenadas terrestres habituales; la otra no registra emisiones humanas. Las dos llevan el mismo identificador de navegación. La firma de mantenimiento de la cinta de Puerto Aurora aparece en el panel de control.","speaker":"Ada Voss","line":"No tenemos un mapa del futuro. Tenemos dos mapas del presente. Y uno de ellos no contiene nuestra casa.","outcomes":["Las facciones intercambian observaciones y mantienen abierta una ventana de comunicación.","Los sistemas se aíslan. Los registros de Horizonte quedan fuera de la red de navegación.","Ada calcula una solución de cruce, aunque no puede garantizar qué lado será el de regreso."]},{"intro":"El Umbral no aparece en los sensores ópticos. Solo se revela cuando los cinco canales biométricos se sincronizan. Al otro lado se oye el sistema de avisos de AURORA, seguido de una petición de auxilio de Hécate. El último contacto hostil bloquea la única trayectoria estable.","speaker":"Samira Okafor","line":"Si la voz que pide ayuda es la nuestra, todavía podemos decidir qué hacemos con ella. Eso es lo único que no nos ha quitado.","outcomes":["AURORA prepara el mensaje final con todas las pruebas conservadas.","El equipo registra las coordenadas y prepara el cierre irreversible.","Los cinco puestos del puente confirman el cruce. La nave conserva una última copia de sus nombres."]}];
export const CREW_PROFILES={"ada":["Ingeniera de sistemas y responsable de mantenimiento de AURORA.","Controla cada error para no tener que explicar el único que no comprende."],"ian":["Piloto de maniobras de emergencia.","Confía en sus reflejos incluso cuando reconoce trayectorias que nunca ha volado."],"sam":["Xenobióloga y especialista en memoria.","Su curiosidad es una defensa contra la posibilidad de que sus recuerdos no le pertenezcan."],"leo":["Médico de la expedición.","Protege la intimidad de la tripulación, incluso cuando el silencio empieza a perjudicarla."],"nix":["Especialista en señales y recuperación.","Conoce los contratos que sostienen la frontera y el precio de las pruebas que desaparecen."]};
export function campaignArchive(s){return s.campaign?s.campaign.choices.map((choice,i)=>({chapter:CAMPAIGN_CHAPTERS[i].title,decision:CAMPAIGN_CHAPTERS[i].choices[choice][0],aftermath:CAMPAIGN_DOSSIERS[i].outcomes[choice]})):[];}
export function crewEpilogue(s){if(!s.campaign||!s.victory)return [];return s.crew.map(c=>({name:c.name,status:c.health===0?'No sobrevivió a la expedición.':c.health<35?'Sobrevive, pero necesita recuperación médica.':c.stress>=75?'Sobrevive con secuelas psicológicas.':c.loyalty<35?'Sobrevive y decide abandonar el servicio.':'Sobrevive y conserva su puesto en AURORA.'}));}
export const FACTIONS={"coalition":{"name":"Coalición de la Frontera","description":"Colonias humanas y redes de auxilio.","ports":[0,11,61]},"guild":{"name":"Gremio de Salvamento","description":"Mineros, rescatadores y astilleros.","ports":[21,51]},"archive":{"name":"Archivo de Mnemosine","description":"Investigadores de anomalías y memoria.","ports":[31,41]}};
export const CAMPAIGN_BOSSES={"1":{"name":"Fragata Ícaro","hull":60,"shield":18,"damage":8,"pattern":["beam","charge","missile"]},"4":{"name":"Vigilante de Erebus","hull":78,"shield":24,"damage":11,"pattern":["missile","beam","charge","beam"]},"6":{"name":"Custodio del Umbral","hull":100,"shield":32,"damage":14,"pattern":["charge","beam","missile","beam"]}};
export const COMBAT_ACTIONS={laser:{name:'Láser',cost:0},ion:{name:'Pulso iónico',cost:0},missile:{name:'Misil',cost:3},guard:{name:'Escudos',cost:0},repair:{name:'Reparación',cost:5}};
export const CREW_SECRETS={ada:'La firma técnica de Hécate coincide con la suya.',ian:'Su antiguo escuadrón usaba los códigos de Ícaro.',sam:'Mnemosine conserva recuerdos que nunca vivió.',leo:'Los registros de selección anteceden a los nacimientos.',nix:'Fue contratado para destruir la prueba de Hécate.'};
function campaignInitial(){return {chapter:0,choices:[],reputation:{coalition:50,guild:50,archive:50},trades:{},battles:[],remote:false,battle:null};}
export function campaignChapter(s){return s.campaign?CAMPAIGN_CHAPTERS[s.campaign.chapter]||null:null;}
export function campaignFaction(s){return Object.keys(FACTIONS).find(k=>FACTIONS[k].ports.includes(s.location))||null;}
export function campaignReady(s){const ch=campaignChapter(s),p=current(s);if(!ch||s.location!==ch.target||!p.scanned||s.field||s.pending||s.gameOver||s.campaign.battle)return false;return ch.kind==='scan'||(ch.kind==='battle'&&s.campaign.battles.includes(s.campaign.chapter))||(ch.kind==='eva'&&(p.sites.some(x=>x.outcome==='success')||s.campaign.remote));}
export function campaignEnding(s){const c=s.campaign;if(!c||c.choices.length!==7)return null;const last=c.choices[6],study=c.choices.filter(x=>x===2).length,trust=c.choices.filter(x=>x===0).length;
 if(last===1)return {id:'seal',title:'Los guardianes del silencio',text:'AURORA sella la fractura. La Tierra no conocerá el precio de su supervivencia.'};
 if(last===2)return study>=4?{id:'become',title:'La nave que recuerda',text:'Hécate y AURORA se convierten en una sola memoria. Sus voces vuelven a llamar desde el otro lado.'}:{id:'cross',title:'Más allá del horizonte',text:'La tripulación cruza sin saber qué Tierra encontrará. Por primera vez, el futuro deja de estar escrito.'};
 return trust>=4?{id:'truth',title:'La última señal',text:'Las facciones reciben la verdad y conservan los nombres de los ausentes.'}:{id:'archive',title:'El atlas de los supervivientes',text:'La Tierra recibe una versión incompleta de la verdad. El archivo conserva las voces que no pudieron volver.'};
}
export function campaignTrade(s,id){const c=s.campaign,k=campaignFaction(s);if(!c||!k||!current(s).scanned)return null;const rep=c.reputation[k],rate=rep>=65?1:rep<30?1.5:1.2;const costs={fuel:{data:-Math.ceil(8*rate),fuel:28},supplies:{parts:-Math.ceil(5*rate),oxygen:24,food:20},maintenance:{data:-Math.ceil(10*rate)}};return Object.hasOwn(costs,id)?{delta:costs[id],faction:k,remaining:3-(c.trades[s.location]||0)}:null;}
function campaignCache(s){if(!s.campaign)return;charge(s,{fuel:3,oxygen:2,food:1,parts:1});note(s,'BALIZA HÉCATE: reserva logística recuperada (+3 FTL, +2 O₂, +1 ración, +1 repuesto).','success');}
function campaignComplete(s,index){const c=s.campaign,ch=campaignChapter(s),choice=ch.choices[index];c.choices.push(index);c.reputation[ch.faction]=clamp(c.reputation[ch.faction]+(index===0?15:index===1?5:-10),0,100);charge(s,{data:choice[1],parts:choice[2],fuel:20,oxygen:14,food:8});for(const k of ['hull','engine','life','scanner'])s.systems[k]=clamp(s.systems[k]+30,0,100);personal(s,ch.crew,{stress:choice[3],loyalty:index===0?8:index===1?4:-3,morale:index===0?6:0});s.crew.forEach(x=>{x.fatigue=clamp(x.fatigue-25,0,100);x.stress=clamp(x.stress-12,0,100);});history(s,ch.title+' · '+choice[0]+' · '+CREW_SECRETS[ch.crew]);c.chapter++;note(s,'RELEVO DE MISIÓN: reservas y sistemas restaurados.','success');}
export function combatIntel(s){const c=s.campaign,b=c?.battle,spec=CAMPAIGN_BOSSES[c?.chapter];return b&&spec?{...spec,intent:spec.pattern[b.round%spec.pattern.length],...b}:null;}
function battleTurn(s,id){const c=s.campaign,b=c.battle,z=CAMPAIGN_BOSSES[c.chapter],intent=z.pattern[b.round%z.pattern.length];let hit=0,block=0,disable=false;
 if(id==='laser')hit=17+Math.floor(engineeringEfficiency(s,'scanner')*4);else if(id==='ion'){hit=7;disable=true;b.shield=Math.max(0,b.shield-18);}else if(id==='missile')hit=31;else if(id==='guard'){block=18;b.playerShield=Math.min(35,b.playerShield+12);}else if(id==='repair'){s.systems.hull=clamp(s.systems.hull+18,0,100);block=4;}
 if(id==='missile')b.hull=Math.max(0,b.hull-hit);else{const absorbed=Math.min(b.shield,hit);b.shield-=absorbed;b.hull=Math.max(0,b.hull-(hit-absorbed));}
 b.round++;if(b.hull===0){c.battles.push(c.chapter);c.battle=null;charge(s,{parts:12,data:18,fuel:12});note(s,'CONTACTO NEUTRALIZADO: '+z.name+' · datos y repuestos recuperados.','success');ticking(s);return;}
 let incoming=intent==='charge'?0:intent==='missile'?z.damage+5:z.damage;if(disable)incoming=Math.max(0,incoming-8);incoming=Math.max(0,incoming-block);const absorb=Math.min(b.playerShield,incoming);b.playerShield-=absorb;s.systems.hull=clamp(s.systems.hull-incoming+absorb,0,100);if(intent==='charge'&&!disable)b.shield=Math.min(z.shield,b.shield+9);b.message='Maniobra '+COMBAT_ACTIONS[id].name+' · '+(incoming?'Impacto '+(incoming-absorb):'Sin daño al casco')+'.';
 if(s.systems.hull===0){s.gameOver=true;c.battle=null;note(s,'AURORA perdida durante el combate.','danger');}else if(b.round>=60){c.battle=null;note(s,'El contacto se retira temporalmente; vuelve a preparar el combate.','danger');ticking(s);}
}
function validateCampaign(s){const c=s.campaign;if(c===undefined)return true;const int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;if(!c||!isExpanse(s)||!int(c.chapter,0,7)||!Array.isArray(c.choices)||c.choices.length!==c.chapter||!c.choices.every(x=>int(x,0,2))||!c.reputation||Object.keys(c.reputation).length!==3||!Object.keys(FACTIONS).every(k=>int(c.reputation[k],0,100))||!c.trades||Array.isArray(c.trades)||!Object.entries(c.trades).every(([k,v])=>Object.values(FACTIONS).some(f=>f.ports.includes(Number(k)))&&int(v,1,3))||!Array.isArray(c.battles)||new Set(c.battles).size!==c.battles.length||!c.battles.every(x=>Object.hasOwn(CAMPAIGN_BOSSES,x)&&x<=c.chapter)||!([1,4,6].filter(x=>x<c.chapter).every(x=>c.battles.includes(x)))||typeof c.remote!=='boolean')return false;if(s.victory&&c.chapter!==7)return false;if(c.battle===null)return true;const b=c.battle,z=CAMPAIGN_BOSSES[c.chapter];return !!b&&!!z&&!s.field&&!s.pending&&!s.gameOver&&s.location===CAMPAIGN_CHAPTERS[c.chapter].target&&current(s).scanned&&!c.battles.includes(c.chapter)&&int(b.hull,1,z.hull)&&int(b.shield,0,z.shield)&&int(b.playerShield,0,35)&&int(b.round,0,59)&&typeof b.message==='string'&&b.message.length<=220;}

export function initial(seed='404-ODYSSEY',mode='classic'){const expanded=mode==='expanse'||mode==='campaign';return {schemaVersion:VERSION,seed:String(seed).slice(0,80),day:1,turn:0,location:0,resources:{fuel:72,oxygen:90,food:75,parts:30,data:0},systems:{hull:100,engine:90,life:92,scanner:88},crew:CREW.map(c=>({...c,health:100,morale:75,fatigue:8,loyalty:70,stress:15,assignment:'auto'})),relations:initialRelations(),crewHistory:[],sectors:Array.from({length:expanded?72:24},(_,i)=>({... (expanded?expanseSector(seed,i):sector(seed,i)),visited:i===0})),galaxy:expanded?expanseGalaxy(seed):galaxy(seed),log:[{day:1,text:'La nave AURORA-404 abandona el espacio cartografiado. El mando es tuyo.',kind:'signal'}],pending:null,gameOver:false,victory:false,discoveries:0,expeditionHistory:[],narrative:narrativeInitial(),engineering:engineeringInitial(),...(mode==='campaign'?{campaign:campaignInitial()}: {})};}
export const current=s=>s.sectors[s.location];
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
export function missionEnding(s){
 if(s.campaign){const ending=campaignEnding(s);if(ending)return ending;}
 const a=s.narrative.arcs, done=STORY_ARCS.every(x=>a[x.id].stage===4);
 if(!done)return {id:'atlas',title:'El atlas incompleto',text:'La humanidad recibe el mapa. Algunas señales continúan sin explicación.'};
 if(a.threshold.resolution==='study')return {id:'crossing',title:'Más allá del umbral',text:'El motor abre una ruta que no figura en ningún mapa. AURORA ya no está sola.'};
 if(a.threshold.resolution==='seal')return {id:'guardian',title:'Los guardianes del silencio',text:'El atlas conserva una ausencia deliberada. La frontera queda sellada.'};
 if(a.garden.resolution==='study')return {id:'memory',title:'El jardín recuerda',text:'El atlas contiene recuerdos de una humanidad que aún no existe.'};
 return {id:'signal',title:'La última señal',text:'Los supervivientes transmiten la verdad. Desde la Tierra llega una respuesta imposible.'};
}
// EVA: eight fixed, authored levels. Movement, collision and loot are authoritative in the engine.
export const FIELD_MAPS={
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
export const FIELD_DIRECTIONS={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
export const HORROR_MAPS={"ice":{"name":"Estación bajo el hielo","description":"Una fractura conecta la esclusa con un laboratorio sepultado.","palette":["#142c3e","#25475b","#558598","#a5d9e9","#1c697e"],"rows":["#################","#SA...#....L....#","#.##..#.######..#","#..#..#.....C#..#","##.#..#####..####","#..#......#..D.O#","#..####.#.#..####","#K......#....M..#","#..~~~..#####...#","#H....PPP.......#","#################"]},"desert":{"name":"Complejo de sílice","description":"Ruinas mineras rodeadas por dunas abrasivas y un santuario clausurado.","palette":["#30271e","#554537","#8d6a48","#d9bd80","#955b36"],"rows":["#################","#SA..#.......#O##","#.##.#.#####.#D.#","#....#....L#....#","####.####..###..#","#....C..#.......#","#.#####.#####.###","#K...H#.....#...#","#..~~~..###.PPP.#","#.....M.........#","#################"]},"forest":{"name":"Invernadero de los ausentes","description":"Raíces y túneles de mantenimiento rodean una muestra imposible.","palette":["#142f27","#25483a","#58765a","#a0ce8b","#467748"],"rows":["#################","#SA.L....#...#O##","###.###..#..##D.#","#...#....#..#...#","#.#.#.##.#..#...#","#.#.#....#..#...#","#.#.####.#..#C..#","#K#......#..##..#","#...~~~.....PPP.#","#H....M.........#","#################"]},"lava":{"name":"Fundición de ceniza","description":"Galerías de extracción junto a una cámara térmica inestable.","palette":["#30232b","#55333b","#82605b","#e9b079","#b84d38"],"rows":["#################","#SA.....#....#O.#","#.####..#.#####D#","#....#..#...C...#","####.#..####.####","#L...#..........#","#.######.###.##.#","#K......H#...#M.#","#..~~~...#.PPP..#","#...............#","#################"]},"rogue":{"name":"Santuario sin estrella","description":"Pasillos excavados en roca negra. La baliza se activa sin energía.","palette":["#202338","#383e53","#67718b","#b8bde2","#604b83"],"rows":["#################","#SA..#.....#..#O#","#.##.#.###.#.##D#","#....#.#L#.#....#","##.###.#.#.####.#","#K.....#.#......#","#.######.####.#.#","#....C.H.....#..#","#.~~~.#####..PPP#","#.....M.........#","#################"]},"station":{"name":"Estación orbital abandonada","description":"Esclusas, enfermería, sala de servidores y puente de comunicaciones.","palette":["#192b34","#354754","#667c87","#a4d5ce","#3e7882"],"rows":["#################","#SA...#..L......#","#.##..#..####...#","#.....#.....#...#","###.#######.#.###","#K..#C......#...#","#.#.#.#######.#D#","#H#...........#O#","#.####.~~~.##.###","#M.....PPP......#","#################"]},"wreck":{"name":"Pecio de la flota perdida","description":"Un carguero sin tripulación, con mamparos dañados y una bodega sellada.","palette":["#282733","#3c4050","#777687","#e2c89e","#8f634b"],"rows":["#################","#SA...#.....#..##","#.###.#.###.#.#O#","#...#...#L#...#D#","###.#####.#####.#","#K....C.........#","#.#######.####..#","#......H#....#..#","#..~~~..#.PPP#..#","#M..............#","#################"]},"gas":{"name":"Plataforma de investigación atmosférica","description":"Una plataforma suspendida sobre las capas altas del gigante gaseoso.","palette":["#282c44","#424866","#747da4","#c9c3e9","#725eaa"],"rows":["#################","#SA..#......L...#","#.##.#.######...#","#....#......#...#","####.#####..###.#","#K..C....#......#","#.#####..#.####D#","#....H#....#..#O#","#.~~~.####.#.####","#M.......PPP....#","#################"]},"cryo":{"name":"Cripta de refrigeración","description":"Cámaras criogénicas y laboratorio en cuarentena.","palette":["#142c3e","#25475b","#558598","#a5d9e9","#1c697e"],"rows":["#################","#ST.L......#.#O##","#.########.#.#D.#","#....K...#.#....#","####.###.#.####.#","#A...#...#...C..#","#.####.#####.##.#","#...M..#...#....#","#.###..#.#.~~~..#","#H.......#..PPP.#","#################"]},"refinery":{"name":"Refinería de la noche","description":"Tuberías de presión y depósitos sellados.","palette":["#30232b","#55333b","#82605b","#e9b079","#b84d38"],"rows":["#################","#S....#L.....#O##","#.##..#.####.#D.#","#..#..#.#..#....#","#..#....#..###..#","#K.######....#..#","#...C....###.#..#","#.###.##...#....#","#A....#M...~~~..#","#H..........PPP.#","#################"]},"ossuary":{"name":"Osario de los ecos","description":"Archivo mineral y cámara ritual.","palette":["#202338","#383e53","#67718b","#b8bde2","#604b83"],"rows":["#################","#ST.#......L...##","#.#.#.########..#","#.#...#....C.#..#","#.#####.####.#..#","#K....#....#.#..#","#.###.####.#.####","#A..#M.....#..DO#","#.#.####.###.####","#H....~~~...PPP.#","#################"]},"relay":{"name":"Relé de las voces futuras","description":"Antena de emergencia y servidores imposibles.","palette":["#282c44","#424866","#747da4","#c9c3e9","#725eaa"],"rows":["#################","#ST.....#....#O##","#.#####.#.##.#D.#","#...L.#.#..#....#","###.#.#.##.###..#","#K..#.#......C..#","#.###.######.##.#","#A..#....M.#....#","#.#.####.#.~~~..#","#H.......#..PPP.#","#################"]}};
export const FIELD_THREATS={"ice":{"type":"drone","name":"Centinela criogénico","code":2,"log":"El hielo responde en canal 2. Fecha de mañana.","damage":16},"desert":{"type":"drone","name":"Sonda de extracción","code":1,"log":"Canal 1. Nadie volvió de la cámara.","damage":16},"forest":{"type":"stalker","name":"Raíz ambulante","code":3,"log":"Frecuencia 3. La muestra conoce nuestros nombres.","damage":18},"lava":{"type":"drone","name":"Autómata térmico","code":2,"log":"Canal 2. Todas las siluetas parecen humanas.","damage":16},"rogue":{"type":"echo","name":"Sombra de Erebus","code":1,"log":"Canal 1. Una llamada de AURORA de hace 87 años.","damage":20},"station":{"type":"drone","name":"Unidad de cuarentena","code":3,"log":"Canal 3. No abras las puertas tras el silencio.","damage":16},"wreck":{"type":"stalker","name":"El pasajero","code":2,"log":"Canal 2. El manifiesto contiene a nuestra tripulación.","damage":18},"gas":{"type":"echo","name":"Eco atmosférico","code":1,"log":"Canal 1. El ruido responde antes de preguntar.","damage":20},"cryo":{"type":"stalker","name":"Paciente cero","code":3,"log":"Canal 3. La cámara vacía tiene pulso.","damage":18},"refinery":{"type":"drone","name":"Vigilante de presión","code":1,"log":"Canal 1. Las tuberías hablan sin aire.","damage":16},"ossuary":{"type":"echo","name":"El archivista","code":2,"log":"Canal 2. Los huesos llevan la fecha de la misión.","damage":20},"relay":{"type":"echo","name":"La transmisión","code":3,"log":"Canal 3. No respondas a tu propia voz.","damage":20}};
// Authored decorative fixtures are mounted in walls; they cannot change collision or routes.
export const FIELD_FIXTURES={"ice":[[2,2,"cryopod"],[3,2,"cryopod"],[6,3,"console"],[9,4,"coolant"],[10,4,"coolant"]],"desert":[[2,2,"drill"],[5,3,"ore"],[8,2,"drill"],[8,5,"ore"],[12,6,"console"]],"forest":[[4,3,"roots"],[5,2,"planter"],[9,3,"roots"],[12,5,"planter"],[13,7,"roots"]],"lava":[[2,2,"furnace"],[5,3,"pipes"],[8,2,"furnace"],[10,4,"pipes"],[13,6,"console"]],"rogue":[[5,2,"idol"],[7,3,"glyph"],[9,3,"idol"],[11,4,"glyph"],[8,8,"glyph"]],"station":[[2,2,"locker"],[3,2,"locker"],[6,3,"console"],[10,4,"server"],[12,6,"medbay"]],"wreck":[[2,2,"wreckage"],[3,2,"wreckage"],[8,3,"locker"],[10,3,"console"],[13,7,"wreckage"]],"gas":[[5,2,"antenna"],[8,2,"console"],[9,2,"server"],[12,3,"antenna"],[11,7,"pipes"]],"cryo":[[2,2,"cryopod"],[3,2,"cryopod"],[4,2,"cryopod"],[9,3,"console"],[11,6,"coolant"]],"refinery":[[2,2,"pipes"],[6,2,"furnace"],[8,2,"pipes"],[8,5,"console"],[6,7,"furnace"]],"ossuary":[[4,2,"idol"],[6,3,"glyph"],[8,4,"ossuary"],[11,5,"ossuary"],[13,6,"idol"]],"relay":[[2,2,"server"],[3,2,"server"],[6,3,"console"],[8,3,"antenna"],[11,7,"server"]],"cryo-lower":[[2,2,"cryopod"],[3,2,"cryopod"],[6,3,"coolant"],[8,4,"medbay"],[12,4,"console"]],"ossuary-lower":[[5,2,"idol"],[7,2,"ossuary"],[8,2,"ossuary"],[9,3,"glyph"],[13,6,"idol"]],"relay-lower":[[2,2,"server"],[3,2,"server"],[8,3,"antenna"],[6,5,"console"],[10,6,"server"]]};
export function fieldFixtures(f){if(f.layoutRevision===2)return [];return FIELD_FIXTURES[f.map+(f.horror?.deck===1?'-lower':'')]||[];}
export const FIELD_ANNEXES={"cryo":{"name":"Cripta · cámara de muestras","palette":["#142c3e","#25475b","#558598","#a5d9e9","#1c697e"],"rows":["#################","#T....#.........#","#.##..#.#######.#","#..#..#.....#...#","#..#..#####.#.#.#","#..#........#.#.#","#..######.###.#.#","#....~~~......#.#","###.###########.#","#..............X#","#################"]},"ossuary":{"name":"Osario · cámara de los nombres","palette":["#202338","#383e53","#67718b","#b8bde2","#604b83"],"rows":["#################","#T...#..........#","#.##.#.#######..#","#....#...#...#..#","####.###.#.#.#..#","#......#...#....#","#.####.#####.##.#","#.~~~#..........#","#....#######.##.#","#............#X.#","#################"]},"relay":{"name":"Relé · archivo de transmisiones","palette":["#282c44","#424866","#747da4","#c9c3e9","#725eaa"],"rows":["#################","#T......#.......#","#.#####.#.#####.#","#.....#.#.....#.#","###.#.#.#####.#.#","#...#.#.......#.#","#.###.#######.#.#","#...#.....~~~.#.#","#.#.#########.#.#","#..............X#","#################"]}};

// Authored revision 2. Omitted revision retains original active EVA geometry.
export const ROOM_MAPS={"ice":{"name":"Estación bajo el hielo","description":"Una fractura conecta la esclusa con un laboratorio sepultado.","palette":["#142c3e","#25475b","#558598","#a5d9e9","#1c697e"],"rows":["#################","#SA...#.##..#...#","#...##......D..O#","#.M...#...L.#...#","#.....#.....#####","###.#####.#######","#.....#.........#","#.....#.C....PPP#","#.K.......H.##..#","#.....#.~~~.....#","#################"]},"desert":{"name":"Complejo de sílice","description":"Ruinas mineras rodeadas por dunas abrasivas y un santuario clausurado.","palette":["#30271e","#554537","#8d6a48","#d9bd80","#955b36"],"rows":["#################","#SA..#.###..#####","#......~~...#####","#.M###.~..L.#####","#....#......#####","##.######.#######","#..###.#.##.#...#","#.K....#..H.#...#","#...........D..O#","#..C...#.PPP#...#","#################"]},"forest":{"name":"Invernadero de los ausentes","description":"Raíces y túneles de mantenimiento rodean una muestra imposible.","palette":["#142f27","#25483a","#58765a","#a0ce8b","#467748"],"rows":["#################","#SA..#####..#####","#.........L.#####","#.M....#....#####","####.###....#####","#......###.######","#..~##.#.C..#...#","#..~##.#.##.#...#","#.K~........D..O#","#....H.#.PPP#...#","#################"]},"lava":{"name":"Fundición de ceniza","description":"Galerías de extracción junto a una cámara térmica inestable.","palette":["#30232b","#55333b","#82605b","#e9b079","#b84d38"],"rows":["#################","#SA.###.##..#...#","#.....#...L.#..O#","#...........D...#","#.M...#.....#####","###.######.######","#....~~~#.......#","#..###..#.H.....#","#.K.........###.#","#......C#....PPP#","#################"]},"rogue":{"name":"Santuario sin estrella","description":"Pasillos excavados en roca negra. La baliza se activa sin energía.","palette":["#202338","#383e53","#67718b","#b8bde2","#604b83"],"rows":["#################","#SA..#.###..#####","#......~~...#####","#.M###.~..L.#####","#....#......#####","##.######.#######","#..###.#.##.#...#","#.K....#..H.#...#","#...........D..O#","#..C...#.PPP#...#","#################"]},"station":{"name":"Estación orbital abandonada","description":"Esclusas, enfermería, sala de servidores y puente de comunicaciones.","palette":["#192b34","#354754","#667c87","#a4d5ce","#3e7882"],"rows":["#################","#SA...#.##..#...#","#...##......D..O#","#.M...#...L.#...#","#.....#.....#####","###.#####.#######","#.....#.........#","#.....#.C....PPP#","#.K.......H.##..#","#.....#.~~~.....#","#################"]},"wreck":{"name":"Pecio de la flota perdida","description":"Un carguero sin tripulación, con mamparos dañados y una bodega sellada.","palette":["#282733","#3c4050","#777687","#e2c89e","#8f634b"],"rows":["#################","#SA.###.##..#...#","#.....#...L.#..O#","#...........D...#","#.M...#.....#####","###.######.######","#....~~~#.......#","#..###..#.H.....#","#.K.........###.#","#......C#....PPP#","#################"]},"gas":{"name":"Plataforma de investigación atmosférica","description":"Una plataforma suspendida sobre las capas altas del gigante gaseoso.","palette":["#282c44","#424866","#747da4","#c9c3e9","#725eaa"],"rows":["#################","#SA..#####..#####","#.........L.#####","#.M....#....#####","####.###....#####","#......###.######","#..~##.#.C..#...#","#..~##.#.##.#...#","#.K~........D..O#","#....H.#.PPP#...#","#################"]},"cryo":{"name":"Cripta de refrigeración","description":"Cámaras criogénicas y laboratorio en cuarentena.","palette":["#142c3e","#25475b","#558598","#a5d9e9","#1c697e"],"rows":["#################","#SA...#.##..#...#","#T..##......D..O#","#.M...#...L.#...#","#.....#.....#####","###.#####.#######","#.....#.........#","#.....#.C....PPP#","#.K.......H.##..#","#.....#.~~~.....#","#################"]},"refinery":{"name":"Refinería de la noche","description":"Tuberías de presión y depósitos sellados.","palette":["#30232b","#55333b","#82605b","#e9b079","#b84d38"],"rows":["#################","#SA.###.##..#...#","#.....#...L.#..O#","#...........D...#","#.M...#.....#####","###.######.######","#....~~~#.......#","#..###..#.H.....#","#.K.........###.#","#......C#....PPP#","#################"]},"ossuary":{"name":"Osario de los ecos","description":"Archivo mineral y cámara ritual.","palette":["#202338","#383e53","#67718b","#b8bde2","#604b83"],"rows":["#################","#SA..#.###..#####","#T.....~~...#####","#.M###.~..L.#####","#....#......#####","##.######.#######","#..###.#.##.#...#","#.K....#..H.#...#","#...........D..O#","#..C...#.PPP#...#","#################"]},"relay":{"name":"Relé de las voces futuras","description":"Antena de emergencia y servidores imposibles.","palette":["#282c44","#424866","#747da4","#c9c3e9","#725eaa"],"rows":["#################","#SA..#####..#####","#T........L.#####","#.M....#....#####","####.###....#####","#......###.######","#..~##.#.C..#...#","#..~##.#.##.#...#","#.K~........D..O#","#....H.#.PPP#...#","#################"]}};
export const ROOM_ANNEXES={"cryo":{"name":"Cripta · cámara de muestras","palette":["#142c3e","#25475b","#558598","#a5d9e9","#1c697e"],"rows":["#################","#T....#.##..#...#","#...##.........X#","#.....#.....#...#","#.....#.....#####","###.#####.#######","#.....#.........#","#.....#.........#","#...........##..#","#.....#.~~~.....#","#################"]},"ossuary":{"name":"Osario · cámara de los nombres","palette":["#202338","#383e53","#67718b","#b8bde2","#604b83"],"rows":["#################","#T...#.###..#####","#......~~...#####","#..###.~....#####","#....#......#####","##.######.#######","#..###.#.##.#...#","#......#....#...#","#..............X#","#......#....#...#","#################"]},"relay":{"name":"Relé · archivo de transmisiones","palette":["#282c44","#424866","#747da4","#c9c3e9","#725eaa"],"rows":["#################","#T...#####..#####","#...........#####","#......#....#####","####.###....#####","#......###.######","#..~##.#....#...#","#..~##.#.##.#...#","#..~...........X#","#......#....#...#","#################"]}};
export const ROOM_PROPS={"ice":[[4,2,2,1,"cryo"],[8,1,2,1,"lab"],[12,8,2,1,"coolant"]],"desert":[[3,3,2,1,"locker"],[3,6,3,1,"drill"],[7,1,3,1,"ore"],[9,6,2,1,"console"]],"forest":[[5,1,2,1,"planter"],[4,6,2,2,"root"],[8,1,2,1,"lab"],[9,7,2,1,"planter"]],"lava":[[4,1,2,1,"pipes"],[3,7,3,1,"furnace"],[8,1,2,1,"console"],[12,8,3,1,"furnace"]],"rogue":[[3,3,2,1,"idol"],[3,6,3,1,"altar"],[7,1,3,1,"idol"],[9,6,2,1,"glyph"]],"station":[[4,2,2,1,"locker"],[8,1,2,1,"console"],[12,8,2,1,"server"]],"wreck":[[4,1,2,1,"wreck"],[3,7,3,1,"cargo"],[8,1,2,1,"console"],[12,8,3,1,"wreck"]],"gas":[[5,1,2,1,"console"],[4,6,2,2,"pipes"],[8,1,2,1,"antenna"],[9,7,2,1,"server"]],"cryo":[[4,2,2,1,"cryo"],[8,1,2,1,"lab"],[12,8,2,1,"coolant"]],"refinery":[[4,1,2,1,"pipes"],[3,7,3,1,"furnace"],[8,1,2,1,"pump"],[12,8,3,1,"tank"]],"ossuary":[[3,3,2,1,"idol"],[3,6,3,1,"ossuary"],[7,1,3,1,"altar"],[9,6,2,1,"glyph"]],"relay":[[5,1,2,1,"server"],[4,6,2,2,"server"],[8,1,2,1,"antenna"],[9,7,2,1,"console"]],"cryo-lower":[[4,2,2,1,"cryo"],[8,1,2,1,"lab"],[12,8,2,1,"cryo"]],"ossuary-lower":[[3,3,2,1,"idol"],[3,6,3,1,"ossuary"],[7,1,3,1,"altar"],[9,6,2,1,"ossuary"]],"relay-lower":[[5,1,2,1,"server"],[4,6,2,2,"server"],[8,1,2,1,"antenna"],[9,7,2,1,"console"]]};
export const ROOM_AREAS={"ice":[[1,1,5,4,"ESCLUSA"],[1,6,5,4,"ENFERMERÍA"],[7,1,5,4,"LABORATORIO"],[7,6,9,4,"REFRIGERACIÓN"],[13,1,3,3,"CÁMARA SELLADA"]],"desert":[[1,1,4,4,"CONTROL"],[1,6,6,4,"EXCAVACIÓN"],[6,1,6,4,"PROSPECCIÓN"],[8,6,4,4,"ALMACÉN"],[13,6,3,4,"CÁMARA SELLADA"]],"forest":[[1,1,6,3,"ACCESO"],[1,5,6,5,"INVERNADERO"],[8,1,4,4,"CULTIVO"],[8,6,4,4,"RAÍZ"],[13,6,3,4,"CÁMARA SELLADA"]],"lava":[[1,1,5,4,"VENTILACIÓN"],[1,6,7,4,"CONTROL"],[7,1,5,4,"HORNO"],[9,6,7,4,"FUNDICIÓN"],[13,1,3,3,"CÁMARA SELLADA"]],"rogue":[[1,1,4,4,"VESTÍBULO"],[1,6,6,4,"NAVE RITUAL"],[6,1,6,4,"SANTUARIO"],[8,6,4,4,"ANTESALA"],[13,6,3,4,"CÁMARA SELLADA"]],"station":[[1,1,5,4,"ATRAQUE"],[1,6,5,4,"ENFERMERÍA"],[7,1,5,4,"COMUNICACIONES"],[7,6,9,4,"SERVIDORES"],[13,1,3,3,"CÁMARA SELLADA"]],"wreck":[[1,1,5,4,"CUBIERTA"],[1,6,7,4,"BODEGA"],[7,1,5,4,"PUENTE"],[9,6,7,4,"EVACUACIÓN"],[13,1,3,3,"CÁMARA SELLADA"]],"gas":[[1,1,6,3,"RECEPCIÓN"],[1,5,6,5,"CONDUCTO"],[8,1,4,4,"TRANSMISOR"],[8,6,4,4,"MANTENIMIENTO"],[13,6,3,4,"CÁMARA SELLADA"]],"cryo":[[1,1,5,4,"AISLAMIENTO"],[1,6,5,4,"SUSPENSIÓN"],[7,1,5,4,"LABORATORIO"],[7,6,9,4,"BANCO CRIO"],[13,1,3,3,"CÁMARA SELLADA"]],"refinery":[[1,1,5,4,"CONTROL"],[1,6,7,4,"BOMBEO"],[7,1,5,4,"PRESIÓN"],[9,6,7,4,"DEPÓSITOS"],[13,1,3,3,"CÁMARA SELLADA"]],"ossuary":[[1,1,4,4,"ANTECÁMARA"],[1,6,6,4,"NICHO"],[6,1,6,4,"ARCHIVO"],[8,6,4,4,"UMBRA"],[13,6,3,4,"CÁMARA SELLADA"]],"relay":[[1,1,6,3,"ENLACE"],[1,5,6,5,"TERMINALES"],[8,1,4,4,"ANTENA"],[8,6,4,4,"CANAL"],[13,6,3,4,"CÁMARA SELLADA"]],"cryo-lower":[[1,1,5,4,"TRASLADO"],[1,6,5,4,"ENFERMERÍA"],[7,1,5,4,"LABORATORIO"],[7,6,9,4,"MUESTRAS"],[13,1,3,3,"ARCHIVO"]],"ossuary-lower":[[1,1,4,4,"CRIPTA"],[1,6,6,4,"TÚMULO"],[6,1,6,4,"SANTUARIO"],[8,6,4,4,"ARCHIVO"],[13,6,3,4,"ARCHIVO"]],"relay-lower":[[1,1,6,3,"ENLACE"],[1,5,6,5,"PROCESADOR"],[8,1,4,4,"ANTENAS"],[8,6,4,4,"NÚCLEO"],[13,6,3,4,"ARCHIVO"]]};
export function fieldRoomProps(f){return f.layoutRevision===2?ROOM_PROPS[f.map+(f.horror?.deck===1?'-lower':'')]||[]:[];}
export function fieldRooms(f){return f.layoutRevision===2?ROOM_AREAS[f.map+(f.horror?.deck===1?'-lower':'')]||[]:[];}
export function fieldLayout(f){if(f.layoutRevision===2&&f.horror)return f.horror.deck===1?ROOM_ANNEXES[f.map]:ROOM_MAPS[f.map];return f.horror?.deck===1?FIELD_ANNEXES[f.map]:f.horror?HORROR_MAPS[f.map]:FIELD_MAPS[f.map];}
export function fieldHorrorMap(s,site){const id=fieldMapId(s,site);return site===1?({ice:'cryo',desert:'refinery',lava:'refinery',forest:'ossuary',rogue:'ossuary',gas:'relay'}[id]||id):id;}
const fieldDist=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
function fieldLine(f,a,b){if(a.x!==b.x&&a.y!==b.y)return false;let x=a.x,y=a.y;const dx=Math.sign(b.x-x),dy=Math.sign(b.y-y);while(x!==b.x||y!==b.y){x+=dx;y+=dy;if(!fieldCanEnter(f,x,y))return false;}return true;}
function enemyWalk(f,target){const z=f.horror.enemy,m=fieldLayout(f),q=[[z.x,z.y,null]],seen=new Set([z.x+','+z.y]);while(q.length){const [x,y,first]=q.shift();if(x===target.x&&y===target.y)return first;for(const [dx,dy] of Object.values(FIELD_DIRECTIONS)){const a=x+dx,b=y+dy,k=a+','+b;if(!seen.has(k)&&!['#','D','S','O','~'].includes(fieldTile(m,a,b))){seen.add(k);q.push([a,b,first||{x:a,y:b}]);}}}return null;}
export function fieldEnemyPosition(f){return f.horror?(f.horror.deck===1||f.horror.enemy.hp===0?null:f.horror.enemy):fieldPatrol(fieldLayout(f),f.steps);}
function fieldReveal(f){const key=f.horror.deck===1?'annexSeen':'seen',seen=new Set(f.horror[key]||[]);for(let y=0;y<11;y++)for(let x=0;x<17;x++)if(Math.abs(x-f.x)+Math.abs(y-f.y)<=4)seen.add(y*17+x);f.horror[key]=[...seen].sort((a,b)=>a-b);}
function initHorror(f){f.oxygen=140;f.horror={ammo:5,stealth:false,decoded:false,seen:[],enemy:{...fieldPatrol(fieldLayout({...f,horror:{deck:0}}),0),hp:2,alert:0,stun:0},lastLog:''};fieldReveal(f);}
function horrorTurn(f){const h=f.horror,z=h.enemy,m=fieldLayout(f),t=FIELD_THREATS[f.map];fieldReveal(f);if(h.deck===1||z.hp===0)return;if(z.stun>0){z.stun--;return;}const d=fieldDist(f,z),safe=['S','O','D'].includes(fieldTile(m,f.x,f.y));
 if(!safe&&(d<=1||!h.stealth&&(t.type==='drone'?d<=4&&fieldLine(f,z,f):t.type==='stalker'?d<=5:d<=3)))z.alert=3;else z.alert=Math.max(0,z.alert-1);
 if(!safe&&d<=1&&z.alert){f.health=Math.max(0,f.health-t.damage);f.message=t.name+' impacta contra el traje.';return;}
 const target=z.alert&&!safe?f:fieldPatrol(m,f.steps);if(target&&(t.type!=='echo'||f.steps%2===0||!z.alert)){const next=enemyWalk(f,target);if(next)Object.assign(z,next);}
}
function validHorror(f){const h=f.horror,z=h?.enemy,m=f.layoutRevision===2?ROOM_MAPS[f.map]:HORROR_MAPS[f.map],i=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;return !!h&&(h.deck===undefined||h.deck===0||h.deck===1&&Object.hasOwn(FIELD_ANNEXES,f.map))&&(h.annexSeen===undefined||Array.isArray(h.annexSeen)&&h.annexSeen.length<=187&&new Set(h.annexSeen).size===h.annexSeen.length&&h.annexSeen.every(v=>i(v,0,186)))&&(h.deck!==1||h.decoded&&Array.isArray(h.annexSeen))&&(!f.items.includes('X')||h.decoded&&Object.hasOwn(FIELD_ANNEXES,f.map))&&i(h.ammo,0,5)&&typeof h.stealth==='boolean'&&typeof h.decoded==='boolean'&&(!h.decoded||f.items.includes('L'))&&(!f.items.includes('H')||h.decoded)&&Array.isArray(h.seen)&&h.seen.length<=187&&new Set(h.seen).size===h.seen.length&&h.seen.every(v=>i(v,0,186))&&typeof h.lastLog==='string'&&h.lastLog.length<=220&&z&&i(z.x,1,15)&&i(z.y,1,9)&&i(z.hp,0,2)&&i(z.alert,0,3)&&i(z.stun,0,2)&&!['#','D','S','O','~'].includes(fieldTile(m,z.x,z.y));}
export function fieldMapId(s,site){
 const p=current(s);if(p.biome==='Ruinas orbitales')return site===0?'station':'wreck';
 if(p.biome==='Gigante gaseoso')return 'gas';
 const ids={'Océano subglacial':'ice','Desierto cristalino':'desert','Mundo selvático':'forest','Luna volcánica':'lava','Planeta errante':'rogue'};return Object.hasOwn(ids,p.biome)?ids[p.biome]:null;
}
export function fieldTile(map,x,y){return map?.rows[y]?.[x]||'#';}
export function fieldPoint(map,token){for(let y=0;y<map.rows.length;y++){const x=map.rows[y].indexOf(token);if(x>=0)return {x,y};}return null;}
export function fieldPatrol(map,step){const path=[];map.rows.forEach((row,y)=>[...row].forEach((v,x)=>{if(v==='P')path.push({x,y});}));if(path.length<2)return path[0]||null;const period=(path.length-1)*2,idx=step%period;return path[idx<path.length?idx:period-idx];}
export function fieldCanEnter(f,x,y){const tile=fieldTile(fieldLayout(f),x,y);return tile!=='#'&&(tile!=='D'||f.items.includes('K'));}
export function fieldReady(s,site,team){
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
export function validateField(s){
 if(s.field===undefined)return true;const f=s.field;if(!f||typeof f!=='object'||Array.isArray(f)||s.gameOver||s.pending)return false;
 if(f.layoutRevision!==undefined&&(f.layoutRevision!==2||!f.horror))return false;
 const p=current(s),map=Object.hasOwn(FIELD_MAPS,f.map)?FIELD_MAPS[f.map]:null;
 if(!map||!p.scanned||f.sector!==s.location||!Number.isInteger(f.site)||!p.sites[f.site]||p.sites[f.site].completed||(f.horror?fieldHorrorMap(s,f.site):fieldMapId(s,f.site))!==f.map)return false;
 if(!Array.isArray(f.team)||f.team.length!==2||new Set(f.team).size!==2||!f.team.every(id=>s.crew.some(c=>c.id===id&&c.health>=20)))return false;
 if(!Number.isInteger(f.x)||!Number.isInteger(f.y)||!Array.isArray(f.items)||f.items.length>(f.horror?8:5)||new Set(f.items).size!==f.items.length||!f.items.every(k=>(f.horror?['K','O','C','M','L','A','H','X']:['K','O','C','M','L']).includes(k))||!fieldCanEnter(f,f.x,f.y))return false;
 return (f.horror===undefined||validHorror(f))&&Number.isInteger(f.oxygen)&&f.oxygen>0&&f.oxygen<=(f.horror?140:100)&&Number.isInteger(f.health)&&f.health>0&&f.health<=100&&Number.isInteger(f.steps)&&f.steps>=0&&f.steps<=(f.horror?170:100)&&typeof f.message==='string'&&f.message.length<=220&&(!f.items.includes('O')||f.items.includes('K'));
}

export function act(state,type,payload={}){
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
export function validateSave(s){try{return validateSaveShape(s);}catch{return false;}}
function validateSaveShape(s){if(!safeShape(s)||!s||typeof s!=='object'||s.schemaVersion!==VERSION||!Array.isArray(s.sectors)||!Array.isArray(s.crew)||!s.resources||!s.systems||!Number.isInteger(s.location)||s.location<0||s.location>=s.sectors.length||s.sectors.length>10000||s.crew.length!==5||!Array.isArray(s.galaxy)||s.galaxy.length!==s.sectors.length||![24,72].includes(s.sectors.length)||!s.galaxy.every((n,i)=>n&&n.id===i&&Number.isFinite(n.x)&&Number.isFinite(n.y)&&Array.isArray(n.links)&&n.links.every(j=>Number.isInteger(j)&&j>=0&&j<s.galaxy.length&&Array.isArray(s.galaxy[j]?.links)&&s.galaxy[j].links.includes(i)))||typeof s.seed!=='string'||s.seed.length>80||!Array.isArray(s.log)||s.log.length>80)return false;if(!s.sectors.every(p=>typeof p.emergencyFuelUsed==='boolean'))return false;if(isExpanse(s)&&(!s.sectors.every(p=>typeof p.resupplyUsed==='boolean')||s.galaxy.some(n=>n.x<0||n.x>100||n.y<0||n.y>100||n.links.includes(n.id)||new Set(n.links).size!==n.links.length)))return false;if(isExpanse(s)){const seen=new Set([0]),todo=[0];while(todo.length)for(const next of s.galaxy[todo.pop()].links)if(!seen.has(next)){seen.add(next);todo.push(next);}if(seen.size!==72)return false;}if(!Array.isArray(s.expeditionHistory)||s.expeditionHistory.length>60||!s.sectors.every((p,i)=>Array.isArray(p.sites)&&p.sites.length===2&&p.sites.every((site,j)=>site&&site.id===j&&typeof site.title==='string'&&Number.isInteger(site.difficulty)&&Number.isInteger(site.reward)&&typeof site.completed==='boolean'&&[null,'success','failure'].includes(site.outcome)&&site.completed===(site.outcome!==null))))return false;if(!s.engineering||!s.engineering.allocation||!s.engineering.levels||!Array.isArray(s.engineering.research)||!Number.isInteger(s.engineering.cascades)||s.engineering.cascades<0||s.engineering.research.length>3||!s.engineering.research.every(k=>Object.hasOwn(RESEARCH,k))||new Set(s.engineering.research).size!==s.engineering.research.length||POWER_KEYS.some(k=>!Number.isInteger(s.engineering.allocation[k])||s.engineering.allocation[k]<5||s.engineering.allocation[k]>70||!Number.isInteger(s.engineering.levels[k])||s.engineering.levels[k]<1||s.engineering.levels[k]>3)||POWER_KEYS.reduce((v,k)=>v+s.engineering.allocation[k],0)!==100)return false;if(!s.narrative||!Array.isArray(s.narrative.delayed)||s.narrative.delayed.length>20||!Array.isArray(s.narrative.history)||s.narrative.history.length>48||!STORY_ARCS.every(a=>{const v=s.narrative.arcs?.[a.id];return v&&Number.isInteger(v.stage)&&v.stage>=0&&v.stage<=4&&Number.isInteger(v.clues)&&v.clues>=0&&v.clues<=3&&[null,'share','seal','study'].includes(v.choice)&&[null,'share','seal','study'].includes(v.resolution);})||!s.relations||!Array.isArray(s.crewHistory)||s.crewHistory.length>40||!PAIRS.every(k=>Number.isInteger(s.relations[k])&&s.relations[k]>=0&&s.relations[k]<=100)||!s.crew.every(c=>['auto','bridge','engineering','science','medical'].includes(c.assignment)&&['health','morale','fatigue','loyalty','stress'].every(k=>Number.isFinite(c[k])&&c[k]>=0&&c[k]<=100)))return false;return validateCampaign(s)&&validateField(s)&&[...Object.values(s.resources),...Object.values(s.systems)].every(v=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=999);}

// GALAXY v0.2: deterministic undirected network, with guaranteed connectivity.
export function galaxy(seed,count=24){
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
export function travelCost(s,target){
 const map=s.galaxy;if(!map||!Number.isInteger(target)||!map[target]||target===s.location||!map[s.location]?.links.includes(target))return null;
 const a=map[s.location],b=map[target],distance=Math.hypot(a.x-b.x,a.y-b.y);
 return Math.max(8,Math.round(7+distance*.46+(s.sectors[target]?.risk||1)*1.5));
}
export function travelFuelCost(s,target){const cost=travelCost(s,target);return cost===null?null:Math.max(1,Math.ceil(cost/(engineeringEfficiency(s,'engine')*(s.engineering.research.includes('efficiency')?1.12:1))));}
// Dijkstra on the current FTL graph. Estimates assume present engine efficiency,
// no subsequent damage, repairs, research, harvesting or emergency recovery.
export function routePlan(s, destination, origin=s.location){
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
export function routeAdvisory(s,target){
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
export function upgradeSave(saved){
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
