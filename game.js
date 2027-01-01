import * as THREE from './vendor/three.module.js';
import { Game, freshSave, validateSave, PRICES, NIGHTS, nightFor, latchZone, CUSTOMERS, TRAITS, BOSSES, bossFor } from './core.js?v=0.37.0';
import {SHAPES} from './parcel-layout.js?v=0.37.0';
import {createParcelBuilder} from './parcel-build.js?v=0.37.0';
import {createDeskFeedback,createLedger,LAMP} from './desk-feedback.js?v=0.37.0';
import {createEchoGame,NOTES} from './echo-game.js?v=0.37.0';
import {addSeam,animateSeam,realMark,createBossPlank,createHeavyTurn,createTrophyStand} from './boss-box.js?v=0.37.0';
import {CATALOGUE,SHOP_KEYS,SKILLS} from './shop-catalogue.js?v=0.37.0';
import {createShopGrowth} from './shop-growth.js?v=0.37.0';
import {addChapel,animateChapel,addEyes,createChoirNotes,createLineup,createKeepsakes} from './boss-scenes.js?v=0.37.0';
import {createCustodianBook,createHourglass} from './custodian-book.js?v=0.37.0';
import {createGlove,seatGlove,readPose,POSES,GLOVES,gloveOwned} from './gloves.js?v=0.37.0';
import {createNote,createGhostHand,createGloveLine} from './lesson-scene.js?v=0.37.0';
import {loadSettings,keepSettings,step as stepSetting,slotKey,MODES} from './settings.js?v=0.37.0';
import {createSettingsBoard,createSpeedReadout,createTitle} from './settings-board.js?v=0.37.0';
import {createLetters,createSpeech} from './letters.js?v=0.37.0';
import {THANKS,SHOCK,openLetters} from './story.js?v=0.37.0';
import {today,dayLabel,shareText} from './daily.js?v=0.37.0';
import {PAGES} from './collection.js?v=0.37.0';
import {createDoorVisitor} from './door-visitor.js?v=0.37.0';
import {uvLight} from './uv-lantern.js?v=0.37.0';
import {createParcelSenses} from './parcel-senses.js?v=0.37.0';
import {mergeStatic,mergeJoints} from './static-merge.js?v=0.37.0';
import { createCustomer } from './customer.js?v=0.37.0';
import { celMaterial, boxSurfaceUV, inkEdges, inkSilhouette } from './cel.js?v=0.37.0';
import {loadCardboardImp} from './cardboard-imp.js?v=0.37.0';
import {createShopWeather} from './shop-weather.js?v=0.37.0';
import {createShopAudio} from './shop-audio.js?v=0.37.0';
import {rememberPet,recordCareMemory} from './pet-keepsakes.js?v=0.37.0';
import {createPetNaming} from './pet-naming.js?v=0.37.0';
import {createPetSocial} from './pet-social.js?v=0.37.0';
import {createPetRewards} from './pet-rewards.js?v=0.37.0';
import {createPetCard} from './pet-card.js?v=0.37.0';
import {createPetPlay,joinRewards} from './pet-play.js?v=0.37.0';
import {REWARDS,petMood} from './pet-progress.js?v=0.37.0';
import {createPetCorner} from './pet-corner.js?v=0.37.0';
import {createPetHandling} from './pet-handling.js?v=0.37.0';
import {loadOtty} from './otty.js?v=0.37.0';
import {createMimicGame} from './mimic-game.js?v=0.37.0';
import {loadMawhound} from './mawhound.js?v=0.37.0';
import {createMawhoundSigil,renderSigilAwakening} from './sigil.js?v=0.37.0';

import {createWardGame} from './ward-game.js?v=0.37.0';
import {createPowderGame} from './powder-game.js?v=0.37.0';
import {createCounterTools} from './counter-tools.js?v=0.37.0';
import {createBackRoom} from './back-room.js?v=0.37.0';
import {createOutdoorSanctuary,eveningFor} from './sanctuary-world.js?v=0.37.0';

const $ = id => document.getElementById(id);
const SAVE_BASE = 'midnight-parcel-webxr-v1',VERSION='0.37.0';
let settings=loadSettings(),SAVE=slotKey(SAVE_BASE,settings.slot);
let developerEnabled = false;
let storageNote = '', stored;
try { const raw = localStorage.getItem(SAVE); if (raw){const parsed=JSON.parse(raw);stored = validateSave(parsed);if(parsed.version<7){try{if(!localStorage.getItem(SAVE+'-backup-v'+parsed.version))localStorage.setItem(SAVE+'-backup-v'+parsed.version,raw);storageNote='Companion progress preserved · old save backed up';}catch{storageNote='Sigil progress converted in memory; browser could not write a backup.';}}} }
catch { storageNote = 'Save unavailable or damaged. A fresh session is ready; the old save is kept until you finish a shift.'; }
const game = new Game(stored || freshSave());
const ambience=createShopAudio();
let sound = false, elapsed = 0, lastUI = '', parcelId = '', heldBy = null, sanctuaryMode = false, sceneMode = ''; 
const scene = new THREE.Scene();
scene.background = new THREE.Color('#0d1a27'); scene.fog = new THREE.Fog('#0d1a27', 7, 20);
const camera = new THREE.PerspectiveCamera(48, 1, .05, 110);
camera.position.set(0, 2.05, 3.1); camera.lookAt(0, 1.35, -1.5);
const rig = new THREE.Group(); rig.add(camera); scene.add(rig);
let renderer;
try { renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); }
catch { $('error').hidden = false; $('error').textContent = 'WebGL could not start. Enable hardware acceleration or open this page in a WebGL-capable browser.'; throw Error('WebGL unavailable'); }
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6)); renderer.xr.enabled = true;
renderer.xr.setReferenceSpaceType('local-floor'); renderer.xr.setFramebufferScaleFactor(settings.picture);
renderer.outputColorSpace = THREE.SRGBColorSpace;
$('world').appendChild(renderer.domElement);
const hemi = new THREE.HemisphereLight('#7189a6', '#0a101b', .65); scene.add(hemi);
const sun = new THREE.DirectionalLight('#c8d7ed', .55); sun.position.set(-3, 4, -2); scene.add(sun);
const deskLight=new THREE.PointLight('#ffe3bd',LAMP,4,1);deskLight.position.set(0,2.62,.22); // High and even: a parcel held close stays readable.
scene.add(deskLight);
// The lantern's own light. Always present at zero, so switching it on never recompiles a shader mid-shift.
const violet=new THREE.SpotLight('#7b45ff',0,1.7,.42,.55,1);scene.add(violet,violet.target);
const room = new THREE.Group(), petRoom = new THREE.Group(); scene.add(room, petRoom); petRoom.visible = false;
const mats = new Map();
function material(color) { if (!mats.has(color)) mats.set(color, celMaterial(color)); return mats.get(color); }
const woodenColors=new Set(['#554936','#967453','#624e48','#86715a','#625644','#493f34','#9a7456','#374a48','#ad9067','#7d6e51']);
function box(parent, x,y,z, w,h,d, color, outline = false, surface = null) {
  const style=surface||(woodenColors.has(color)?'wood':'plain');
  const g = new THREE.BoxGeometry(w,h,d);if(style!=='plain')boxSurfaceUV(g,w,h,d);
  const m = new THREE.Mesh(g,style==='plain'?material(color):celMaterial(color,style)); m.position.set(x,y,z); parent.add(m);
  if (outline||style==='wood')inkEdges(m,Math.min(.010,Math.max(.0018,Math.min(w,h,d)*.085)));
  return m;
}
function ball(parent,x,y,z,r,color, sx=1,sy=1,sz=1) { const m = new THREE.Mesh(new THREE.SphereGeometry(r,12,8),material(color)); m.position.set(x,y,z); m.scale.set(sx,sy,sz); parent.add(m);if(r>=.07)inkSilhouette(m,.025); return m; }
function cylinder(parent,x,y,z,r1,r2,h,color) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,12),material(color)); m.position.set(x,y,z); parent.add(m);if(r1>=.09)inkEdges(m,.003,35); return m; }
function canvasPlane(parent,w,h,x,y,z,draw,pixels=1024) {
  const c = document.createElement('canvas'); c.width=pixels; c.height=Math.round(pixels*h/w); const ctx=c.getContext('2d'); draw(ctx,c.width,c.height);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace=THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex,transparent:true,side:THREE.DoubleSide})); mesh.position.set(x,y,z); parent.add(mesh); mesh.userData.canvas=c; return mesh;
}
function sign(parent,text,x,y,z,w=.9,h=.18,color='#d6c99e') {
  return canvasPlane(parent,w,h,x,y,z,(c,W,H)=>{c.fillStyle=color;c.font=`bold ${Math.floor(H*.46)}px Georgia`;c.textAlign='center';c.textBaseline='middle';c.fillText(text,W/2,H/2,W*.95);},512);
}
function plant(parent,x,y,z,scale=1) {
  const p=new THREE.Group();p.position.set(x,y,z);p.scale.setScalar(scale);parent.add(p);
  cylinder(p,0,.1,0,.13,.09,.2,'#8d6555');
  for(let i=0;i<5;i++) {const leaf=ball(p,Math.sin(i*2)*.1,.3+i*.03,Math.cos(i*2)*.1,.11,'#648f72',.55,1.6,.6);leaf.rotation.z=Math.sin(i*2)*.6;}
}
// A compact, low-poly set. No external textures, models, fonts, or audio.
box(room,0,-.09,-2,10,.15,12,'#24363d',true,'wood');
for(let i=-6;i<7;i++)box(room,i*.65,.005,-2,.015,.008,10,'#172930');
for(const x of [-2.63,2.63]){box(room,x,2,-4,3.74,4,.2,'#182932',true,'plaster');box(room,x,.48,-3.86,3.74,.95,.1,'#19252d',true,'wood');box(room,x,1,-3.73,3.74,.07,.13,'#554936');}
box(room,0,3.35,-4,1.52,1.3,.2,'#182932');
box(room,-4.2,2,-1,.2,4,6,'#202b35');box(room,4.2,2,-1,.2,4,6,'#182431');
for(let i=-8;i<=8;i++)if(Math.abs(i)>1.6)box(room,i*.5,.49,-3.77,.035,.92,.03,'#353c40');
// Moonlit arched-style window framed with geometric trim.
box(room,-2.45,2.25,-3.82,2,2.1,.09,'#121d33');
for(const x of [-3.49,-2.45,-1.41])box(room,x,2.25,-3.65,.065,2.25,.12,'#967453');
for(const y of [1.14,2.22,3.36])box(room,-2.45,y,-3.65,2.14,.065,.12,'#967453');
ball(room,-2.8,2.85,-3.7,.24,'#d4ddb8',1,1,.15);
const stars=new THREE.Group();room.add(stars);
for(let i=0;i<27;i++) {const x=-3.34+((i*17)%29)/29*1.8,y=1.28+((i*11)%31)/31*1.95;ball(stars,x,y,-3.69,.009,'#91b9cb');}
const weather=createShopWeather();room.add(weather.root);
// Shelves and shipping archive.
for(const x of [1.6,3.3])box(room,x,1.75,-3.45,.1,2.65,.52,'#624e48');
for(const y of [.48,1.15,1.85,2.55,3.04])box(room,2.45,y,-3.45,1.9,.09,.6,'#86715a');
for(let i=0;i<14;i++) {const x=1.86+(i%3)*.53,y=.72+Math.floor(i/3)*.69; if(y>3)continue;box(room,x,y,-3.41,.39,.34,.36,['#b98e60','#799091','#946967'][i%3],true);box(room,x,y,-3.22,.08,.34,.006,'#cdb68b');}
box(room,0,3.32,-3.80,3.62,.49,.12,'#111a23',true);
for(const y of [3.09,3.55])box(room,0,y,-3.715,3.58,.026,.024,'#9e8656');
for(const x of [-1.78,1.78])box(room,x,3.32,-3.715,.026,.47,.024,'#9e8656');
sign(room,'MIDNIGHT PARCEL SERVICE',0,3.32,-3.69,3.35,.35,'#f0d193');
for(const x of [-1.55,1.55]){cylinder(room,x,3.77,-3.8,.012,.012,.44,'#4e5148');ball(room,x,3.45,-3.65,.027,'#f0d193');}
// Working front door: the wall really has an opening, with a dark vestibule behind it.
box(room,0,1.3,-5.25,1.52,2.6,.08,'#070d17');
for(const x of [-.79,.79])box(room,x,1.34,-3.72,.13,2.68,.23,'#625644',true);
box(room,0,2.7,-3.72,1.72,.14,.23,'#625644',true);
const doorHinge=new THREE.Group();doorHinge.position.set(-.72,0,-3.78);room.add(doorHinge);
box(doorHinge,.72,1.29,0,1.44,2.58,.11,'#26373b',true,'wood');
for(const y of [.53,1.18])box(doorHinge,.72,y,.064,1.15,.47,.035,'#1b282e',true,'wood');
box(doorHinge,.72,2.01,.065,1.12,.77,.015,'#344751');
sign(doorHinge,'NIGHT DELIVERIES',.72,2.06,.08,1,.16,'#bfb38d');
ball(doorHinge,1.27,1.2,.12,.046,'#b99b62');
box(room,0,.018,-3.6,1.55,.035,.65,'#493f34');
// Original grey/violet customer, with jointed limbs and an angular sculpted face.
const figures=Object.fromEntries([...Object.keys(CUSTOMERS),'custodian'].map(kind=>[kind,createCustomer(kind)]));for(const f of Object.values(figures)){room.add(f.root);f.root.visible=false;}
let customerModel=figures.regular,customer=customerModel.root;
const carried=new THREE.Group();carried.position.set(0,.99,.36);customer.add(carried);
const customerLight=new THREE.PointLight('#c0b4ef',2.3,2.4,2);customerLight.position.set(0,1.85,-1.18);room.add(customerLight);
const waitingParcels=new THREE.Group();room.add(waitingParcels);
let shownWatch='',shownVisit=0,shownQueue=-1,doorHeard=false,lastStep=-1,greeted=false;
function stack(group,count,onDesk=false){disposeGroup(group);for(let i=0;i<count;i++){box(group,onDesk?-.94:0,(onDesk?1.17:.08)+i*.15,onDesk?-.96:0,.40,.14,.29,['#ae8a65','#82958b','#8a7171'][i],true);box(group,onDesk?-.94:0,(onDesk?1.17:.08)+i*.15,onDesk?-.808:.15,.055,.14,.006,'#b9a27b');}}
// With more than one parcel, the customer steps aside and watches the first. They notice how it goes.
const visitor=createDoorVisitor(doorHinge),speech=createSpeech();room.add(speech.root);let watch=null,thanked=0;
function watchReact(kind){if(!watch||watch.leaving)return;watch.react=kind;watch.reactAge=0;const who=watch.model.kind;if(kind==='thanks')speech.say(THANKS[who]?.[thanked++%2],watch.model,2.2);else{ambience.flinch();speech.say(SHOCK[who],watch.model,1.8);}if(kind!=='flinch')watch.done=1.3;}
function updateWatch(dt){
 const w=watch;if(!w)return;
 if(game.phase!=='shift'||game.boss||game.delivery&&figures[game.delivery.customer]===w.model&&game.delivery.id!==w.visit){if(!(game.delivery&&figures[game.delivery.customer]===w.model))w.model.root.visible=false;watch=null;return;}
 if(game.paused)return;w.age+=dt;w.reactAge+=dt;const r=w.model.root,pulse=w.react?Math.max(0,1-w.reactAge/1.0):0;if(w.done!==undefined&&!w.leaving){w.done-=dt;if(w.done<=0)w.leaving=.001;}if(w.age>34&&!w.leaving)w.leaving=.001;
 r.visible=true;const k=THREE.MathUtils.smoothstep(w.age,0,1.3);
 if(!w.leaving){r.position.set(.84*k,0,-1.8-.42*k-(w.react&&w.react!=='thanks'?.16*pulse:0));r.rotation.y=-.42*k;w.model.animate(elapsed,{walking:w.age<1.2,nod:w.react==='thanks'?Math.max(0,Math.sin(w.reactAge*9))*pulse:0,shock:w.react&&w.react!=='thanks'?pulse:0});return;}
 w.leaving+=dt;const t=w.leaving/2.3,a=THREE.MathUtils.smoothstep(t,0,.35),b=THREE.MathUtils.clamp((t-.25)/.75,0,1);if(!w.opened&&!game.delivery){w.opened=true;ambience.door(true);}r.position.set(.84*(1-a),0,-2.22-2.4*b);r.rotation.y=-.42+(Math.PI+.42)*a;w.model.animate(elapsed,{walking:true});if(!game.delivery)doorHinge.rotation.y=-1.45*Math.min(1,t*4,Math.max(0,(1.12-t)*8));
 const s=Math.floor(w.leaving*2.4);if(s!==w.step){w.step=s;ambience.footstep([r.position.x,0,r.position.z],s%2);}if(t>=1.1){r.visible=false;watch=null;if(!game.delivery){doorHinge.rotation.y=0;ambience.door(false);}}
}
function animateDelivery(){
  const d=game.delivery,kind=d&&figures[d.customer]?d.customer:'regular';
  if(d&&figures[kind]!==customerModel){customer.visible=false;customerModel=figures[kind];customer=customerModel.root;customer.add(carried);}
  customer.visible=game.phase==='shift'&&!!d;
  if(!d){const b=game.phase==='shift'?game.boss:null,t=b?.state==='coming'?b.elapsed:0;doorHinge.rotation.y=t>2.9?-1.2*Math.min(1,(t-2.9)/1.1):b?.state==='fight'?doorHinge.rotation.y*.9:game.bossResult==='escaped'&&b?-1.45:0;carried.visible=false;}
  else{
    const visitKey=`${game.save.shift}:${d.id}`;
    if(shownVisit!==visitKey){shownVisit=visitKey;doorHeard=false;greeted=false;stack(carried,d.count);}
    const t=d.elapsed,walkIn=THREE.MathUtils.clamp((t-.65)/2,0,1),walkOut=THREE.MathUtils.clamp((t-4.1)/2.2,0,1);
    const walkingNow=(t>.65&&t<2.65)||(t>4.1&&t<6.3);if(t>2.75&&!greeted){greeted=true;ambience.greet(kind,[0,1.5,-1.8]);speech.say(d.line,customerModel,3.2);}if(!doorHeard){doorHeard=true;ambience.door(true);}if(t>7&&doorHeard!=='shut'){doorHeard='shut';ambience.door(false);}if(walkingNow&&!game.paused){const s=Math.floor(t*2.4);if(s!==lastStep){lastStep=s;ambience.footstep([0,0,customer.position.z],s%2);}}
    doorHinge.rotation.y=-1.45*Math.min(1,t/.65,Math.max(0,(7.2-t)/.8));
    customer.position.set(0,0,t<4.1?THREE.MathUtils.lerp(-4.55,-1.8,walkIn):THREE.MathUtils.lerp(-1.8,-4.55,walkOut));
    customer.rotation.y=t<3.7?0:Math.PI*THREE.MathUtils.clamp((t-3.7)/.4,0,1);
    const walking=(t>.65&&t<2.65)||(t>4.1&&t<6.3),handoff=Math.max(0,1-Math.abs(t-3)/.35);
    customerModel.animate(t,{walking,carrying:!d.arrived,handoff});
    carried.visible=!d.arrived;carried.position.z=.36+handoff*.19;
    if(d.count>1&&t>=3.7&&!game.endless){if(watch?.visit!==d.id&&t<5&&shownWatch!==visitKey){if(watch)watch.model.root.visible=false;shownWatch=visitKey;watch={model:customerModel,visit:d.id,age:0,reactAge:9};}doorHinge.rotation.y=-1.45*Math.max(0,Math.min(1,(5.2-t)/.9));if(t>5.2&&doorHeard===true){doorHeard='shut';ambience.door(false);}if(watch?.visit!==d.id)customer.visible=false;}
  }
  const count=game.phase==='shift'?(game.batchRemaining||0):0;
  if(shownQueue!==count){shownQueue=count;stack(waitingParcels,count,true);}
}
// Counter, inspection pad, incoming/outgoing trays.
box(room,0,.48,-.7,3.5,.96,1.42,'#374a48',true);
box(room,0,.99,-.7,3.72,.13,1.6,'#c3a17a',true,'wood');
box(room,0,1.067,-.5,.95,.009,.76,'#263b43');
for(const x of [-.48,.48])box(room,x,1.08,-.5,.013,.009,.77,'#c7b17a');
for(const z of [-.88,-.12])box(room,0,1.08,z,.97,.009,.013,'#c7b17a');
sign(room,'INSPECT  •  TEST  •  PROTECT',0,.99,.104,1.7,.15,'#3a2620');
box(room,-.94,1.08,-.96,.53,.04,.42,'#293a3a',true);
plant(room,-3.3,0,-2.8,2.2);
for(const x of [-1.12,1.12]) {cylinder(room,x,2.7,-1.9,.22,.33,.23,'#826c48');cylinder(room,x,3.35,-1.9,.015,.015,1.1,'#252631');ball(room,x,2.56,-1.9,.14,'#e8c787',1,.25,1);}
// Between shifts: a quiet back room and a separate outdoor sanctuary.
const backRoom=createBackRoom({onPortal:enterSanctuary,onSleep:sleepAndStart});scene.add(backRoom.root);
sign(backRoom.root,'TOUCH TO VISIT SANCTUARY',.27,1.52,-.58,1.05,.12,'#d8b1ff');
sign(backRoom.root,'REST · BEGIN NEXT SHIFT',1.08,.90,.95,1.05,.13);
const ledger=createLedger();backRoom.root.add(ledger.root);
const custodianBook=createCustodianBook({onTurn:()=>ambience.page()}),hourglass=createHourglass({onStart:endlessNight});const gloveLine=createGloveLine({onPick:pickGlove,onLesson:replayLesson});backRoom.root.add(custodianBook.root,hourglass.root,gloveLine.root);
sign(hourglass.root,'ENDLESS NIGHT',0,1.26,0,.46,.075,'#d8b1ff');
const letters=createLetters({onOpen:()=>{if(letters.show(game.save)){ambience.letter();sync(true);}},onRead:n=>{if(n>(game.save.letters||0)){game.save.letters=n;save();}ambience.page();},onClose:()=>{letters.hide();ambience.page();sync(true);}});backRoom.root.add(letters.root,letters.sheet);
const postcard=canvasPlane(backRoom.root,.24,.16,-1.27,1.33,-.06,(c,W,H)=>{c.fillStyle='#bfe0e6';c.fillRect(0,0,W,H);c.fillStyle='#3f8aa0';c.fillRect(0,H*.55,W,H*.45);c.fillStyle='#f6e3a8';c.beginPath();c.arc(W*.76,H*.28,H*.13,0,7);c.fill();c.fillStyle='#f2efe2';for(const [x,h] of [[.10,.28],[.22,.20],[.34,.33]]){c.fillRect(W*x,H*(.56-h),W*.10,H*h);}c.fillStyle='#9c3f3c';for(const [x,h] of [[.10,.28],[.22,.20],[.34,.33]]){c.beginPath();c.moveTo(W*(x-.01),H*(.56-h));c.lineTo(W*(x+.05),H*(.46-h));c.lineTo(W*(x+.11),H*(.56-h));c.fill();}c.fillStyle='#fff';c.font=`italic bold ${H*.13}px Georgia`;c.textAlign='center';c.fillText('Arrived safely',W/2,H*.86);},512);postcard.rotation.y=1.18;
const settingsPlate=canvasPlane(backRoom.root,.36,.105,-.25,.72,-.70,(c,W,H)=>{c.fillStyle='#4a3a2c';c.fillRect(0,0,W,H);c.strokeStyle='#c9a45f';c.lineWidth=14;c.strokeRect(7,7,W-14,H-14);c.fillStyle='#f0d193';c.font=`bold ${H*.5}px Georgia`;c.textAlign='center';c.textBaseline='middle';c.fillText('SETTINGS',W/2,H/2);},512);settingsPlate.userData.run=()=>openSettings();
const dailyBoard=canvasPlane(backRoom.root,.78,.26,-.12,2.36,-1.55,()=>{},900);let dailyShown='';
function paintDaily(){const day=today(),d=game.save.daily,open=game.dailyOpen,key=day+'|'+d.day+'|'+d.best+'|'+open;if(key===dailyShown)return;dailyShown=key;const k=dailyBoard.userData.canvas,c=k.getContext('2d'),W=k.width,H=k.height;c.fillStyle='#3b2347';c.fillRect(0,0,W,H);c.strokeStyle='#c9a45f';c.lineWidth=12;c.strokeRect(8,8,W-16,H-16);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#f6e3a8';c.font=`bold ${H*.25}px Georgia`;c.fillText('TONIGHT’S CHALLENGE',W/2,H*.36,W*.9);c.fillStyle=open?'#d8b1ff':'#8d84a6';c.font=`${H*.16}px Georgia`;c.fillText(!open?'Opens from shift 5':d.day===day?`${dayLabel(day)}  ·  your best: ${d.best}`:`${dayLabel(day)}  ·  the same parcels for everyone`,W/2,H*.69,W*.9);dailyBoard.material.map.needsUpdate=true;}
function dailyNight(){if(!['backroom','summary'].includes(game.phase))return;if(!game.dailyOpen){game.message='Tonight’s challenge opens from shift 5.';return;}save();ambience.sleep();game.startDaily(today());tone();}
dailyBoard.userData.run=dailyNight;
function endlessNight(){if(!['backroom','summary'].includes(game.phase))return;if(!game.endlessOpen){game.message='The sand will not fall yet. The endless night opens after your first boss night, from shift 6.';return;}save();ambience.sleep();game.startEndless();tone();}
const outdoorSanctuary=createOutdoorSanctuary(goBackRoom);petRoom.add(outdoorSanctuary.root);
const garden=outdoorSanctuary.garden;
sign(petRoom,'RETURN TO YOUR ROOM',-2,2.95,-2.4,1.5,.16,'#ead8ff');
const trophies=createTrophyStand();trophies.root.position.set(-1.78,0,-.50);trophies.root.rotation.y=1.0;petRoom.add(trophies.root);sign(trophies.root,'KEEPSAKES',0,.66,.172,.3,.045,'#f0d193');
const keepsakes=createKeepsakes();keepsakes.choir.position.set(-.22,.275,.02);keepsakes.unsent.position.set(.20,.275,.02);trophies.root.add(keepsakes.choir,keepsakes.unsent);
const petsGroup=new THREE.Group();petsGroup.position.set(0,.04,-1.3);petRoom.add(petsGroup);
let sanctuaryView='home',careNotice='',careInvitation=null,albumIndex=0;
let mawhoundTricks=false,mawhoundRoot=null,mawhoundController=null,mawhoundStatus='idle',petBadgeLevel=null;
const petBadge=canvasPlane(petRoom,1.35,.18,0,.23,-.70,()=>{},512);
const companions=new Map(),sigils={otty:createMawhoundSigil('ink'),imp:createMawhoundSigil(true),mawhound:createMawhoundSigil()};
for(const item of Object.values(sigils)){petsGroup.add(item.root);item.root.visible=false;}
let sigil=sigils[game.pet.id],revealTime=-1;
function updatePetBadge(){const label=game.petAwakened&&game.pet.awakeningSeen?game.pet.name.toUpperCase()+' · LEVEL '+game.petLevel:game.pet.name.toUpperCase()+' SIGIL · '+game.sigilPieces+'/5';if(petBadgeLevel===label)return;petBadgeLevel=label;const c=petBadge.userData.canvas,ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height);ctx.fillStyle='#e4d3a6';ctx.font='bold '+c.height*.44+'px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,c.width/2,c.height/2,c.width*.95);petBadge.material.map.needsUpdate=true;}
async function ensureMawhound(){
 const pet=game.pet;if(!game.petAwakened||['loading','ready'].includes(companions.get(pet.id)?.status))return;
 const entry={status:'loading',controller:null};companions.set(pet.id,entry);mawhoundStatus='loading';sync(true);
 try{const loaded=await (pet.id==='imp'?loadCardboardImp():pet.id==='otty'?loadOtty():loadMawhound());entry.controller=loaded;entry.status='ready';loaded.setRoamBounds({minX:-.8,maxX:.7,minZ:-1.5,maxZ:.2});loaded.setAutonomous(pet.awakeningSeen);loaded.root.visible=false;petsGroup.add(loaded.root);}
 catch(error){entry.status='error';console.error(pet.name+' model load failed:',error);}
 rebuildPets();sync(true);
}
function rebuildPets(){
 for(const item of Object.values(sigils))item.root.visible=false;sigil=sigils[game.pet.id];sigil.root.visible=true;
 for(const [id,entry] of companions)if(entry.controller)entry.controller.root.visible=id===game.pet.id&&game.pet.awakeningSeen;
 const entry=companions.get(game.pet.id);mawhoundStatus=entry?.status||'idle';mawhoundController=entry?.controller||null;mawhoundRoot=mawhoundController?.root||null;
 garden.visible=game.save.garden;{const t=game.save.trophies;trophies.nesting.visible=t.nesting;keepsakes.choir.visible=t.choir;keepsakes.unsent.visible=t.unsent;trophies.root.visible=t.nesting||t.choir||t.unsent;}updatePetBadge();sigil.setPieces(game.sigilPieces);sigil.setAwakened(game.petAwakened&&game.pet.awakeningSeen);if(game.petAwakened&&mawhoundStatus==='idle')ensureMawhound();
}
function selectCompanion(id){careInvitation=null;albumIndex=0;petSocial.cancel();petRewards.cancel();sanctuaryView='pet';petCorner.cancel();petHandling.cancel();if(!game.selectPet(id))return;revealTime=-1;mawhoundTricks=false;rebuildPets();petSocial.requestGreeting();save();}
const petFeedbackTimes=new Map();
function petFeedback(kind,owner){const now=performance.now(),key=kind+':'+(owner?.userData?.feedbackId??'mouse');if(now-(petFeedbackTimes.get(key)||-1000)<(kind==='stroke'?220:65))return;petFeedbackTimes.set(key,now);ambience.interaction(kind);const profiles={lift:[.12,65],land:[.17,65],bite:[.10,35],stroke:[.06,25],bubble:[.09,30],punch:[.22,55]};const p=profiles[kind];if(p&&owner?.userData?.source){try{const pad=owner.userData.source.gamepad,actuator=pad?.hapticActuators?.[0];if(actuator)Promise.resolve(actuator.pulse(...p)).catch(()=>{});else if(pad?.vibrationActuator)Promise.resolve(pad.vibrationActuator.playEffect('dual-rumble',{duration:p[1],strongMagnitude:p[0],weakMagnitude:p[0]})).catch(()=>{});}catch{}}}
const petHandling=createPetHandling({onFeedback:petFeedback,parent:petsGroup,getPet:()=>mawhoundController,canGrab:()=>game.phase==='sanctuary'&&game.petAwakened&&game.pet.awakeningSeen&&!petCorner.busy&&!petRewards.busy});
const petCorner=createPetCorner({getPet:()=>mawhoundController,canCare:()=>game.phase==='sanctuary'&&game.petAwakened&&game.pet.awakeningSeen&&!!mawhoundController&&!petHandling.busy&&!petRewards.busy,onCare:applyCare,onMessage:careMessage,onSound:()=>ambience.pet(),onFeedback:petFeedback});petsGroup.add(petCorner.root);
const petToys={getPet:()=>mawhoundController,getRecord:()=>game.pet,getLevel:()=>game.petLevel,canUse:()=>game.phase==='sanctuary'&&game.petAwakened&&game.pet.awakeningSeen&&!!mawhoundController&&!petHandling.busy&&!petCorner.busy,onCare:applyCare,onMessage:careMessage,onSave:save,onSound:()=>ambience.pet(),onFeedback:petFeedback};
const petPlay=createPetPlay({...petToys,onHowl:()=>ambience.petHowl()});petsGroup.add(petPlay.root);
const ottyRewards=createPetRewards({getPet:()=>mawhoundController,getRecord:()=>game.pet,getLevel:()=>game.petLevel,canUse:()=>game.phase==='sanctuary'&&game.petAwakened&&game.pet.awakeningSeen&&!!mawhoundController&&!petHandling.busy&&!petCorner.busy,onCare:applyCare,onMessage:careMessage,onSave:save,onSound:()=>ambience.pet(),onFeedback:petFeedback,onArtwork:keepPainting});petsGroup.add(ottyRewards.root);const petRewards=joinRewards(ottyRewards,petPlay);
const petSocial=createPetSocial({parent:petsGroup,getPet:()=>mawhoundController,getRecord:()=>game.pet,isReady:()=>game.phase==='sanctuary'&&game.petAwakened&&game.pet.awakeningSeen&&!!mawhoundController,isBusy:()=>petHandling.busy||petCorner.busy||petRewards.busy||sanctuaryView==='rename'||sanctuaryView==='tricks',getCamera:()=>camera,onMessage:careMessage,onGreeting:()=>{ambience.pet();rememberPet(game.pet,'greeting','Our first hello',game.save.shift);save();},onInvitation:(kind,point)=>{careInvitation=kind;petCorner.invite(kind,point);},onCarryToy:point=>petCorner.carryToy(point)});
const petCard=createPetCard($('pet-card'));petRoom.add(petCard.root);
const petNaming=createPetNaming({form:$('pet-name-form'),onSave:name=>{game.pet.nickname=name;game.pet.name=name;sanctuaryView='pet';save();updatePetBadge();game.message=name+' — that sounds like home.';sync(true);},onCancel:()=>{sanctuaryView='pet';sync(true);},onSound:()=>ambience.feedback(true)});petRoom.add(petNaming.root);
function namePet(){petSocial.cancel();petRewards.cancel();petCorner.cancel();petHandling.cancel();petNaming.open(game.pet.name);sanctuaryView='rename';sync(true);}
function keepPainting(){const pet=game.pet;pet.paintings??=[];pet.paintings.push({image:pet.artwork,shift:game.save.shift});pet.paintings=pet.paintings.slice(-4);rememberPet(pet,'painting','First ink picture',game.save.shift);}

petBadge.userData.run=()=>{sanctuaryView='pet';sync(true);};
function careMessage(message){game.message=message+(careNotice?' '+careNotice:'');careNotice='';sync(true);}
function applyCare(n){recordCareMemory(game.pet,n,game.save.shift);if(game.care(0,n))careNotice='Bonus sigil fragment earned!';sigil.setPieces(game.sigilPieces);updatePetBadge();save();sync(true);}
function careSelect(kind){petSocial.cancel();petRewards.cancel();petHandling.cancel();petCorner.select(kind);}

// The first night: the note, the ghost hand and what it shows.
const note=createNote({onRead:()=>invoke(()=>game.readNote())}),ghost=createGhostHand();scene.add(note.root,ghost.root);let lessonTool=null,turned=0;
const v3=(x,y,z)=>new THREE.Vector3(x,y,z),TOOL_FOR={curse:'curse',monster:'monster',demon:'demon',chibi:'chibi',stamp:'stamp',wrong:'monster'};
function demonstration(){
 const s=game.step,p=game.puzzle,box=parcel.position;if(!s)return null;
 if(s.key==='note')return [{at:v3(.25,1.45,.10),pose:'rest'},{at:v3(-.06,1.17,-.27),pose:'rest',t:1.2},{at:v3(-.06,1.17,-.27),pose:'fist',t:.5},{at:v3(-.06,1.42,-.22),pose:'fist',t:.9}];
 if(!game.parcel)return null;
 if(p?.type==='curse'){const i=p.recipe.findIndex((n,k)=>n>p.mixed[k]),h=powderGame.homes[Math.max(0,i)];return [{at:v3(h.x+.12,h.y+.25,.12),pose:'rest'},{at:v3(h.x,h.y+.12,.02),pose:'rest',t:.9},{at:v3(h.x,h.y+.12,.02),pose:'fist',t:.4},{at:v3(box.x,box.y+.26,box.z+.20),pose:'fist',t:1.2,arc:.10},{at:v3(box.x,box.y+.26,box.z+.20),pose:'flat',t:.5}];}
 if(p?.type==='monster')return [{at:v3(.20,1.55,.10),pose:'flat'},{at:v3(-.10,1.56,-.20),pose:'flat',t:1},{at:v3(-.10,1.56,-.20),pose:'fist',t:.35},{at:v3(-.10,1.56,-.20),pose:'fist',t:.5}];
 if(p?.type==='demon'){const o=wardGame.root.position,q=wardGame.outline,path=[];for(let i=0;i<=14;i++){const k=q[Math.min(q.length-1,Math.round(i/14*(q.length-1)))];path.push({at:v3(o.x+k.x+.035,o.y+k.y,o.z+k.z+.14),pose:'point',t:i?.20:0,turn:[.05,.0,0]});}return [{at:path[0].at.clone().add(v3(.1,0,.15)),pose:'point'},{...path[0],t:.8},{...path[0],t:.3},...path.slice(1)];}
 if(p?.type==='chibi'){if(!echoGame.listening)return null;const path=[{at:v3(.1,1.5,.25),pose:'point'}];for(const i of p.sequence.slice(p.step)){const x=-.12+(i-1)*.36+.035,y=1.5+(i===1?-.1:0);path.push({at:v3(x,y,.16),pose:'point',t:.5,turn:[.05,0,0]},{at:v3(x,y,.08),pose:'point',t:.18,turn:[.05,0,0]},{at:v3(x,y,.16),pose:'point',t:.18,turn:[.05,0,0]});}return path;}
 if(s.expect==='turn')return [{at:v3(.30,1.5,-.05),pose:'rest'},{at:v3(box.x+.27,1.50,box.z+.10),pose:'hold',t:.9,turn:[0,.9,0]},{at:v3(box.x+.27,1.50,box.z+.10),pose:'wrap',t:.3,turn:[0,.9,0]},{at:v3(box.x+.05,1.52,box.z+.30),pose:'wrap',t:.8,turn:[0,.1,0]},{at:v3(box.x-.25,1.54,box.z+.12),pose:'wrap',t:.8,turn:[0,-.8,0]}];
 const target=toolsOnCounter.targets.find(t=>t.userData.toolKey===TOOL_FOR[s.expect]);if(!target)return null;const at=target.getWorldPosition(v3());at.y+=.10;at.z+=.06;const out=[{at:at.clone().add(v3(.06,.18,.18)),pose:'rest'},{at,pose:'rest',t:.9},{at,pose:'wrap',t:.35}];out.push({at:v3(box.x+.05,box.y+.02,box.z+.30),pose:'wrap',t:1.1,arc:.12},{at:v3(box.x+.04,box.y+.02,box.z+.24),pose:'wrap',t:.3});return out;
}
function teach(dt){
 note.sync(game,renderer.xr.isPresenting);note.update(dt,elapsed);lessonTool=null;const s=game.step;if(!s){if(ghost.showing)ghost.stop();return;}
 if(!game.puzzle&&game.parcel&&TOOL_FOR[s.expect]&&s.expect!=='wrong')lessonTool=toolsOnCounter.targets.find(t=>t.userData.toolKey===TOOL_FOR[s.expect])||null;
 if(s.expect==='turn'&&(heldBy||drag)){turned+=Math.min(.5,handlingStep);if(turned>3.4){turned=0;invoke(()=>game.lessonTurned());}}
 const busy=game.paused||s.key==='end'||game.lesson.wait>0||toolsOnCounter.busy||!!heldBy&&s.expect==='turn'||!!drag||controllers.some(c=>toolsOnCounter.holding(c))||!!wardGame.owner||!!powderGame.owner||powderGame.busy||mimicGame.busy;
 if(ghost.wants(s.key+(game.puzzle?.type||''),dt,busy)){const path=demonstration();if(path){ghost.play(path);ambience.ghost();}}ghost.update(dt);
}
let gloveArmed='',gloveArmedUntil=0;
function pickGlove(key){
 const g=GLOVES[key];if(!g||!['backroom','summary'].includes(game.phase))return;gloveLine.swing(key);
 if(!gloveOwned(game.save,key)){if(!g.price){game.message=`${g.name}: ${g.how}`;ambience.feedback(false);return;}if(game.save.money<g.price){game.message=`${g.name} cost ${g.price} coins. You have ${game.save.money}.`;ambience.feedback(false);return;}if(gloveArmed!==key||performance.now()>gloveArmedUntil){gloveArmed=key;gloveArmedUntil=performance.now()+6000;game.message=`${g.name}, ${g.price} coins. Touch them again to buy.`;ambience.feedback(true);return;}game.save.money-=g.price;game.save.gloves.push(key);ambience.register();}
 if(Object.keys(GLOVES).every(k=>gloveOwned(game.save,k)))game.deed('gloves');
 gloveArmed='';game.save.glove=key;game.message=`You are wearing: ${g.name}.`;ambience.glove();save();
}
function replayLesson(){if(game.startLesson()){turned=0;ambience.page();}}
// Settings: one board for every room. Opening it during a shift pauses the clock.
const settingsBoard=createSettingsBoard({onStep:changeSetting,onClose:closeSettings});scene.add(settingsBoard.root);const speedReadout=createSpeedReadout(camera);
const titleSign=createTitle(VERSION);titleSign.scale.multiplyScalar(.9);titleSign.position.x-=.06;titleSign.position.y-=.10;room.add(titleSign);let settingsPaused=false;
function bookLabels(){return [1,2,3].map(n=>{if(n===settings.slot)return `shift ${game.save.shift}, ${game.save.money} coins`;try{const s=JSON.parse(localStorage.getItem(slotKey(SAVE_BASE,n)));return s?`shift ${s.shift}, ${s.money} coins`:'empty';}catch{return 'empty';}});}
function openSettings(){if(settingsBoard.open)return;if(game.phase==='shift'){settingsPaused=game.paused;game.paused=true;powderGame.cancel();wardGame.cancel();}heavy.clear();if(heldBy)resetParcel();ambience.page();settingsBoard.show(settings,bookLabels());sync(true);}
function closeSettings(){if(!settingsBoard.open)return;settingsBoard.hide();if(game.phase==='shift')game.paused=settingsPaused;ambience.page();sync(true);}
function changeSetting(key,by){
 if(key==='slot'&&(game.phase==='shift'||game.realSave)){game.message='Finish or close the shift before changing books.';ambience.feedback(false);return;}
 const before=settings;settings=stepSetting(settings,key,by);if(key==='slot'){save();keepSettings(settings);SAVE=slotKey(SAVE_BASE,settings.slot);loadBook();}
 applySettings(before);keepSettings(settings);ambience.feedback(true);if(key==='buzz')buzz(.6,120);if(key==='mode')game.message=`${MODES[settings.mode].name} nights from the next shift on. ${MODES[settings.mode].note}`;if(key==='picture'&&renderer.xr.isPresenting)game.message='The picture changes the next time you enter VR.';settingsBoard.refresh(settings,bookLabels());
}
function applySettings(before=null){
 ambience.setLevels(settings.music/10,settings.effects/10);game.nextMode=settings.mode;const left=settings.hand==='left';toolsOnCounter.mirror(left);growth.mirror(left);shopStatus.position.x=left?1.31:-1.31;
 if(before&&renderer.xr.isPresenting)rig.position.y+=(settings.height-before.height)*.05;if(!renderer.xr.isPresenting)renderer.xr.setFramebufferScaleFactor(settings.picture);
}
// Swap in another save book, or a restored backup.
function loadBook(raw=null){let next=null;try{const text=raw??localStorage.getItem(SAVE);if(text)next=validateSave(JSON.parse(text));}catch{if(raw!==null)return false;}
 petSocial.cancel();petRewards.cancel();petCorner.cancel();petHandling.cancel();powderGame.cancel();wardGame.cancel();toolsOnCounter.cancel();resetParcel();careInvitation=null;albumIndex=0;sanctuaryView='home';revealTime=-1;mawhoundTricks=false;const fresh=new Game(next||freshSave());Object.assign(game,fresh,{nextMode:settings.mode});game.lesson=null;stored=next;rebuildPets();sync(true);return true;}
function downloadBackup(){save();const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(game.save)],{type:'application/json'}));a.download=`midnight-parcel-book${settings.slot}-shift${game.save.shift}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);}
async function restoreBackup(file){if(!file)return;if(game.phase==='shift'){game.message='Close the shift before loading a backup.';sync(true);return;}const text=await file.text();if(loadBook(text)){save();game.message='Backup loaded. Welcome back.';}else game.message='That file is not a Midnight Parcel backup. Nothing was changed.';sync(true);}
$('settings').onclick=()=>settingsBoard.open?closeSettings():openSettings();$('backup').onclick=downloadBackup;$('restore').onclick=()=>$('restore-file').click();$('restore-file').onchange=e=>{restoreBackup(e.target.files[0]);e.target.value='';};
let resetUntil=0;
const resetButton=canvasPlane(scene,.65,.22,-3.15,1.18,.15,()=>{},512);
function paintReset(){const c=resetButton.userData.canvas,ctx=c.getContext('2d');ctx.fillStyle='#301c24';ctx.fillRect(0,0,c.width,c.height);ctx.strokeStyle='#bb8a79';ctx.lineWidth=8;ctx.strokeRect(4,4,c.width-8,c.height-8);ctx.fillStyle='#f4dcc3';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 36px Georgia';ctx.fillText(resetUntil?'CONFIRM RESET':'RESET PROGRESS',c.width/2,c.height/2,c.width*.94);resetButton.material.map.needsUpdate=true;$('reset-progress').textContent=resetUntil?'Confirm reset — all progress':'Reset progress';}
function resetProgress(){if(performance.now()>resetUntil){resetUntil=performance.now()+6000;paintReset();return;}petSocial.cancel();petRewards.cancel();careInvitation=null;albumIndex=0;sanctuaryView='home';petCorner.cancel();petHandling.cancel();powderGame.cancel();wardGame.cancel();toolsOnCounter.cancel();resetParcel();Object.assign(game,new Game(freshSave()),{nextMode:settings.mode});stored=null;revealTime=-1;mawhoundTricks=false;for(const entry of companions.values())if(entry.controller){entry.controller.setAutonomous(false);entry.controller.root.position.set(0,0,0);entry.controller.setRoamBounds({minX:-.8,maxX:.7,minZ:-1.5,maxZ:.2});}resetUntil=0;paintReset();rebuildPets();save();sync(true);}
resetButton.userData.run=resetProgress;$('reset-progress').onclick=resetProgress;paintReset();
// Parcel meshes and decals are rebuilt only when a parcel changes.
const parcel = new THREE.Group();scene.add(parcel);
const heavy=createHeavyTurn(parcel),palms=new Set(),boxSize=()=>game.parcel?.size||1;
const powderGame=createPowderGame({parcel,onPouring:()=>ambience.pour(),onPour:index=>invoke(()=>tone(game.pourPowder(index)))});scene.add(powderGame.root);
const wardGame=createWardGame({parcel,onTrace:p=>ambience.trace(p),onComplete:puzzle=>invoke(()=>{ambience.ward();game.completeWard(puzzle);})});scene.add(wardGame.root);
const mimicGame=createMimicGame({parcel,size:boxSize,zone:()=>game.latch,onWake:()=>ambience.wake(),onLatch:()=>invoke(()=>act(0)),onError:message=>{game.message=message;sync(true);}});scene.add(mimicGame.root);
const echoGame=createEchoGame({onNote:i=>ambience.echo(i),onPick:i=>invoke(()=>act(i))});scene.add(echoGame.root);
const parcelHome=new THREE.Vector3(-.12,1.51,-.48);
function disposeGroup(group) {
  for(const child of [...group.children]) {group.remove(child);child.traverse(o=>{if(!o.userData.sharedGeometry)o.geometry?.dispose();if(o.material&&!o.material.userData.shared){if(!o.material.map?.userData.shared)o.material.map?.dispose();o.material.dispose();}});}
}
function resetParcel() { if(heldBy)heldBy=null;scene.attach(parcel);parcel.position.copy(parcelHome);parcel.rotation.set(.08,-.28,0);if(['curse','demon','monster'].includes(game.puzzle?.type))parcel.rotation.set(0,0,0);parcel.scale.setScalar(boxSize());heavy.clear();palms.clear(); }
// Letting go in VR sends the parcel home but keeps the side you were looking at.
const keptTurn=new THREE.Quaternion();
function dropParcel(){parcel.getWorldQuaternion(keptTurn);resetParcel();if(!game.puzzle)parcel.quaternion.copy(keptTurn);}
let parcelBuilder=null,builtParcel=null;
function buildParcel() {
  disposeGroup(parcel);resetParcel();parcel.userData.visual=null;
  const p=game.parcel;builtParcel=p;if(!p||!parcelBuilder||p.lineup){parcel.visible=false;return;}parcel.visible=true;
  dress(p);
}
function dress(p){const visual=parcelBuilder.build(p);if(p.seam)addSeam(visual,p);if(p.windows)addChapel(visual,p);if(p.boss&&game.boss?.kind==='unsent'&&p.bossStage===2)addEyes(visual,p);parcel.userData.visual=visual;parcel.add(visual);}
// The marks have moved: redraw the box without letting go of it.
function redress(){const old=parcel.userData.visual;if(!old||!game.parcel)return;const holder=new THREE.Group();parcel.remove(old);holder.add(old);disposeGroup(holder);dress(game.parcel);}
// All essential controls also exist as in-world targets for WebXR.
createParcelBuilder().then(builder=>{parcelBuilder=builder;paintLookalikes();if(game.parcel)buildParcel();}).catch(error=>{console.error('Parcel art could not be drawn:',error);$('error').hidden=false;$('error').textContent='Parcels could not be drawn. Refresh the page and check that every file was uploaded.';});
// Hanging card with real marks beside their harmless lookalikes.
const lookalikes=canvasPlane(room,.60,.72,-1.72,1.92,-1.15,()=>{},900);lookalikes.rotation.y=.72;
for(const x of [-.24,.24]){const cord=cylinder(room,-1.72+x*.75,2.88,-1.15-x*.66,.004,.004,1.2,'#4e5148');cord.name='cord';}
function paintLookalikes(){for(const canvas of [lookalikes.userData.canvas,$('lookalikes')]){if(!canvas)continue;parcelBuilder.drawCard(canvas.getContext('2d'),canvas.width,canvas.height);}lookalikes.material.map.needsUpdate=true;}
const deskFeedback=createDeskFeedback({parcel,lamp:deskLight,scene});room.add(deskFeedback.root);
const senses=createParcelSenses({parcel,onGrowl:()=>{ambience.growl('parcel',.07,1.3,56);if(heldBy)buzz(.18,420,heldBy);},onFrost:()=>{ambience.frost();if(heldBy)buzz(.06,260,heldBy);},onPulse:()=>{ambience.pulse(heldBy?1:.55);if(heldBy){buzz(.34,60,heldBy);setTimeout(()=>{if(heldBy)buzz(.20,50,heldBy);},210);}}});scene.add(senses.root);
function buzz(strength,duration,only=null){strength*=settings.buzz/2;if(strength<=0)return;for(const c of controllers)if(!only||c===only)try{Promise.resolve(c.userData.source?.gamepad?.hapticActuators?.[0]?.pulse(strength,duration)).catch(()=>{});}catch{}}
game.onEvent=(kind,d)=>{
 if(kind==='noteTaken'){ambience.page();ambience.lampOn();turned=0;}
 if(kind==='lessonStep'){turned=0;if(game.step?.key==='end'){knocks=0;setTimeout(()=>{if(game.step?.key==='end')ambience.bossKnock(0);},1500);setTimeout(()=>{if(game.step?.key==='end')ambience.bossKnock(1);},2600);}}
 if(kind==='lessonOver'){ambience.page();save();}
 if(kind==='bossComing'){toolsOnCounter.cancel();powderGame.cancel();wardGame.cancel();drag=null;ambience.hush(7);ambience.setTension(1);knocks=0;}
 if(kind==='bossArrived'){ambience.bossLand();deskFeedback.dip(1.4);buzz(1,260);crawlWait=9;}
 if(kind==='voice'){ambience.voiceMoves();deskFeedback.dip(.4);}
 if(kind==='changed'){redress();ambience.morph();deskFeedback.scatter();deskFeedback.announce('IT CHANGED','#d9b8ff',70);buzz(.45,220);}
 if(kind==='shuffled'){ambience.shuffle();deskFeedback.dip(.6);buzz(.3,180);}
 if(kind==='crawl'){redress();ambience.skitter();deskFeedback.dip(.5);buzz(.22,160);}
 if(kind==='bossOpen'){deskFeedback.scatter();ambience.bossOpen(d.stage===2);deskFeedback.announce(d.text,'#d9b8ff',58);buzz(.8,260);}
 if(kind==='bossWon'){deskFeedback.scatter();deskFeedback.paid(d.coins,0,true);ambience.bossWon();buzz(.5,320);save();}
 if(kind==='bossLost'){deskFeedback.scatter();deskFeedback.dip(1.6);ambience.bossLost();deskFeedback.announce('IT GOT AWAY','#ff9183',66);buzz(1,380);}
 if(kind==='relit'){ambience.relit();deskFeedback.announce('RELIT','#ffd98f');buzz(.15,120);}
 if(kind==='howled'){redress();ambience.petHowl();deskFeedback.dip(.4);buzz(.3,260);}
 if(kind==='tea'){ambience.tea();deskFeedback.announce('TEA TIME','#ffd98f',76);}
 if(kind==='spared'){ambience.spared();deskFeedback.upset();deskFeedback.announce('NOT TONIGHT','#ffb469',70);buzz(.6,200);}
 if(kind==='half'){ambience.half();buzz(.5,220);deskFeedback.announce('ONE LEFT','#d9b8ff',72);}
 if(kind==='upset'){deskFeedback.upset();ambience.upset(d.patience===1);if(d.jostled)ambience.shatter();buzz(.6,140);}
 if(kind==='burst'){deskFeedback.burst(d.coins,d.text);ambience.burst();buzz(1,320);}
 if(kind==='slipped'){deskFeedback.paid(d.coins,0,false,d.text);ambience.slipped();buzz(.5,200);}
 if(kind==='arrived')ambience.drop();
 if(kind==='solved'||kind==='half')watchReact('thanks');if(kind==='burst'||kind==='slipped')watchReact('shock');if(kind==='upset')watchReact('flinch');
 if(kind==='visitor'){visitor.start();ambience.visitor();if(!watch)customer.visible=false;buzz(.5,160);setTimeout(()=>buzz(.3,90),900);}
 if(kind==='deed'){const e=PAGES.find(p=>p.key==='deeds').entries.find(q=>q[0]===d.id);setTimeout(()=>{ambience.deed();if(room.visible)deskFeedback.announce('DEED: '+e[1].toUpperCase(),'#f6cf76',58);else{game.message=`Deed written in the book: ${e[1]}.`;sync(true);}},1500);}
 if(kind==='ending'){deskFeedback.scatter();deskFeedback.paid(d.coins,0,true);ambience.ending(d.kind);deskFeedback.announce(d.kind==='sent'?'GOODBYE, MARA':'WELCOME HOME','#ffe3a8',62);buzz(.4,500);save();}
 if(kind==='goal'){ambience.goal();buzz(.3,160);}
 if(kind==='sniffed'){ambience.sniffed(d.trouble);deskFeedback.announce(d.trouble?'TROUBLE!':'ORDINARY',d.trouble?'#ff9183':'#a8e6ad');buzz(.15,90);}
 if((kind==='solved'||kind==='slipped')&&deskFeedback.depart(body=>{const holder=new THREE.Group();holder.add(body);disposeGroup(holder);}))ambience.away();
 if(kind==='solved'){deskFeedback.paid(d.coins,d.streak,true,d.text);ambience.paid(d.streak);buzz(.25,60);}
};
// Distance from a tool's tip to the parcel's own box, however the parcel is turned.
const pressPoint=new THREE.Vector3();
function pressDistance(world){if(!game.parcel||!parcel.visible)return Infinity;const S=SHAPES[game.parcel.shape],p=parcel.worldToLocal(pressPoint.copy(world)),xs=S.points.map(q=>q[0]),ys=S.points.map(q=>q[1]);
 return Math.hypot(Math.max(Math.min(...xs)-p.x,0,p.x-Math.max(...xs)),Math.max(Math.min(...ys)-p.y,0,p.y-Math.max(...ys)),Math.max(Math.abs(p.z)-S.depth/2,0))*parcel.scale.x;}
// Where the floating lantern should shine: along the mouse, or along the last pointer used.
const lanternSpot=new THREE.Vector3(),lanternPlane=new THREE.Plane(new THREE.Vector3(0,0,1),0);let pointerSource=null;
function lanternAim(){if(renderer.xr.isPresenting){if(!pointerSource)return null;controllerRay(pointerSource);}else ray.setFromCamera(pointer,camera);const hit=ray.intersectObject(parcel,true)[0];if(hit)return lanternSpot.copy(hit.point);lanternPlane.constant=-(parcel.position.z+.15);return ray.ray.intersectPlane(lanternPlane,lanternSpot);}
// A small slip on the desk names the parcel's special rule.
const slip=canvasPlane(room,.31,.075,-.275,1.112,-.20,()=>{},640);slip.rotation.x=-.5;let slipText='';
function drawSlip(){
 const p=game.parcel,t=game.phase==='shift'&&p?TRAITS[p.trait]:null;slip.visible=!!t&&game.puzzle?.type!=='curse';if(!t)return;
 const text=p.trait==='express'?(p.expressLeft>0?'EXPRESS  '+formatTime(p.expressLeft):'EXPRESS  MISSED'):p.trait==='double'?`DOUBLE TROUBLE  ${p.cleared?1:2} LEFT`:'FRAGILE  ·  SLOW HANDS';if(text===slipText)return;slipText=text;
 const c=slip.userData.canvas,x=c.getContext('2d'),late=p.trait==='express'&&p.expressLeft<=10;x.fillStyle={express:late?'#7a2f2a':'#7b4d2f',fragile:'#2f5557',double:'#43306b'}[p.trait];x.fillRect(0,0,c.width,c.height);x.strokeStyle='#e0c58d';x.lineWidth=8;x.strokeRect(6,6,c.width-12,c.height-12);x.fillStyle='#f8ead0';x.font=`bold ${c.height*.42}px Georgia,serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(text,c.width/2,c.height*.53,c.width*.92);slip.material.map.needsUpdate=true;
}
// The boss: what it is doing, who is holding it, and when its marks crawl.
const plank=createBossPlank();plank.root.position.set(-.12,2.02,-.50);room.add(plank.root);
const choirNotes=createChoirNotes(parcel);scene.add(choirNotes.root);
const lineup=createLineup({onPick:i=>invoke(()=>{if(!game.paused)game.pick(i);}),onGrowl:at=>ambience.breath(at),onRustle:at=>ambience.rustleAt(at)});room.add(lineup.root);
const VERSE=[0,2,4,3,1,2,0,1];let singWait=1,verse=0,sung=0;const sidePoint=new THREE.Vector3(),sideOut=new THREE.Vector3();
// The Choir sings from one side. It is loudest, and buzzes strongest, when that side faces you.
function choirSings(dt,b,p){
 sung=Math.max(0,sung-dt*1.6);animateChapel(parcel.userData.visual,elapsed,sung);choirNotes.update(dt);if(game.puzzle){b.facing=false;return;}
 camera.getWorldPosition(eyeAt);choirNotes.place(p.voice,p,sidePoint,sideOut);const toEye=markAt.copy(eyeAt).sub(sidePoint).normalize(),facing=sideOut.dot(toEye);b.facing=facing>.66;
 if(b.rest>1.5)return;singWait-=dt;if(singWait>0)return;singWait=p.sour?.62:.95;const sour=!!p.sour&&verse%2===1,side=sour?p.sour:p.voice;choirNotes.place(side,p,sidePoint,sideOut);const near=sideOut.dot(toEye.copy(eyeAt).sub(sidePoint).normalize()),level=.35+.65*Math.max(0,near);
 ambience.sing(sidePoint.toArray(),VERSE[(p.sour?verse>>1:verse)%8],sour,level);choirNotes.emit(side,p,sour);if(!sour){sung=1;if(heldBy)buzz(.05+.40*Math.max(0,near),70,heldBy);}verse++;
}
let knocks=0,crawlWait=9,strain=0,groan=0,holdKey=false,holdUntil=0;const markAt=new THREE.Vector3(),markFacing=new THREE.Vector3(),eyeAt=new THREE.Vector3();
function bossMood(dt){
 const b=game.phase==='shift'?game.boss:null,p=game.parcel;plank.root.visible=!!b&&b.state==='fight'&&!(b.stage>0&&b.rest>1.8);if(!b){deskFeedback.setRattle(0);choirNotes.clear();return;}
 if(b.state==='coming'){for(const [i,t] of [.5,1.35,2.2].entries())if(knocks===i&&b.elapsed>=t){knocks++;ambience.bossKnock(i);deskFeedback.dip(.5);buzz(.35,120);}return;}
 const fighting=b.state==='fight'&&!!p;b.held=fighting&&!!game.bossStage.hold&&(!!heldBy||!!drag||palms.size>0||holdKey||performance.now()<holdUntil);
 deskFeedback.setRattle(fighting&&!game.paused?b.rage:0);if(!fighting){choirNotes.clear();return;}
 if(b.kind==='choir')choirSings(game.paused?0:dt,b,p);else choirNotes.clear();if(!game.paused)lineup.update(dt,b.rage);{const e=b.kind==='unsent'&&parcel.userData.visual?.userData.eyes;if(e){e.visible=b.rage>.25&&!game.puzzle;e.scale.y=Math.min(1,b.rage*1.4)*(Math.sin(elapsed*.9)>.97?.1:1);}}
 animateSeam(parcel.userData.visual,elapsed,dt,game.bossStage.hold?Math.max(.15,b.rage):.12+.6*b.rage);
 const S=SHAPES[p.shape],top=p.lineup?.27:Math.max(...S.points.map(q=>q[1]))*p.size+(p.windows?.12:0);plank.root.position.y=parcelHome.y+Math.max(top,.24)+.15;
 const turning=p.heavy&&renderer.xr.isPresenting&&!game.puzzle&&heavy.count<2;
 plank.show(p.choice?'STAMP: SEND HER ON  ·  BELL: CALL HER HOME':b.kind==='choir'?(game.puzzle?'SING IT BACK':b.facing?'IT IS FACING YOU':'FIND THE VOICE'):b.kind==='unsent'?(p.lineup?'ONE OF THEM IS BREATHING':b.stage===0?'IT IS ABOUT TO CHANGE':game.puzzle?'KEEP GOING':'FIND ITS HIDDEN MARK'):b.stage===0?(turning?'GRIP IT WITH BOTH HANDS':'SOMETHING IS STIRRING'):b.stage===1?(b.held?'HELD DOWN':renderer.xr.isPresenting?'HOLD IT DOWN!':'HOLD IT DOWN!  (H)'):'IT HATES THE LANTERN',b.rage,b.held);
 if(game.paused)return;
 const moved=heavy.update();groan-=dt;if(moved>.004&&groan<=0){groan=.42;ambience.groan(moved*20);for(const c of controllers)if(heavy.holding(c))buzz(.16,60,c);}
 strain-=dt;const hold=game.bossStage.hold;if(strain<=0&&b.rest<=0&&b.kind!=='choir'&&(hold?!b.held:!game.puzzle)){strain=hold?1.5-.8*b.rage:7-4*b.rage;ambience.strain(b.rage);if(hold)buzz(.10+.35*b.rage,80);}
 if(p.heavy&&!game.puzzle&&b.rest<=0&&!toolsOnCounter.busy){crawlWait-=dt;if(crawlWait<=0){const m=realMark(parcel.userData.visual,p);if(m){parcel.updateWorldMatrix(true,false);markAt.copy(m.point).applyMatrix4(parcel.matrixWorld);markFacing.copy(m.normal).transformDirection(parcel.matrixWorld);camera.getWorldPosition(eyeAt);
  if(markFacing.dot(eyeAt.sub(markAt).normalize())<-.05&&game.crawl())crawlWait=9+p.crawl*2.5;else crawlWait=.5;}}}
}
window.addEventListener('keydown',e=>{if(e.code==='KeyH'&&!e.target.closest?.('input,textarea,select'))holdKey=true;});window.addEventListener('keyup',e=>{if(e.code==='KeyH')holdKey=false;});window.addEventListener('blur',()=>{holdKey=false;});
function pushDown(){holdUntil=performance.now()+1600;ambience.groan(1);}
// Roughness of handling: speed of the hand and of the turn, smoothed so one bad tracking frame is forgiven.
let handlingStep=0;const lastSpot=new THREE.Vector3(),thisSpot=new THREE.Vector3(),turnBefore=new THREE.Quaternion(),turnNow=new THREE.Quaternion();let dragTurn=0,rough=0,roughRest=0,heldFor=0,creakWait=0;
function feelHandling(dt){
 parcel.getWorldPosition(thisSpot);parcel.getWorldQuaternion(turnNow);const moving=!!(heldBy||drag),p=game.parcel;heldFor=moving?heldFor+dt:0;roughRest=Math.max(0,roughRest-dt);creakWait=Math.max(0,creakWait-dt);
 if(p?.trait==='fragile'&&moving&&heldFor>.4&&!game.puzzle&&!game.paused&&dt>0){const now=Math.max(thisSpot.distanceTo(lastSpot)/dt/1.9,(heldBy?turnBefore.angleTo(turnNow):dragTurn)/dt/9);rough+=(Math.min(now,2)-rough)*Math.min(1,dt*9);
  if(rough>(game.save.mat?1.35:1)&&roughRest<=0){roughRest=1.6;rough=0;invoke(()=>game.jostle());}else if(rough>(game.save.mat?.8:.6)&&creakWait<=0&&roughRest<=0){creakWait=.16;ambience.creakFragile(rough);if(heldBy)buzz(.15+rough*.2,35,heldBy);}
 }else rough=0;
 handlingStep=heldBy?turnBefore.angleTo(turnNow):dragTurn;dragTurn=0;lastSpot.copy(thisSpot);turnBefore.copy(turnNow);
}
let closeArmed=0;
// Physical counter controls; the sanctuary gets a separate wooden noticeboard.
const toolsOnCounter=createCounterTools({
 canActivate:key=>['recenter','sound'].includes(key)||(game.phase==='shift'&&(key==='pause'||key==='close'||(!game.paused&&(key==='lantern'?game.hasLantern:key==='tea'?game.save.tea&&!game.teaUsed&&!game.boss:key==='helper'?game.helperMax>0&&!!game.parcel:!!game.parcel&&!(game.parcel.lineup&&key!=='lantern'))&&!game.puzzle))),
 isPaused:()=>game.paused,
 pressDistance,
 labelScale:()=>game.lesson?.0001:renderer.xr.isPresenting?.45:1,
 hasHelper:()=>game.phase==='shift'&&game.helperMax>0,
 helperLeft:()=>game.helperLeft||0,
 hasGlobe:()=>game.save.globe,
 hasTea:()=>game.phase==='shift'&&game.save.tea,teaReady:()=>game.phase==='shift'&&game.save.tea&&!game.teaUsed,wideLantern:()=>game.save.lens,
 helperNote:()=>`CALL ${game.pet.name.toUpperCase()}|${SKILLS[game.pet.id].note}`,
 hasLantern:()=>game.phase==='shift'&&game.hasLantern,
 aimPoint:lanternAim,
 soundOn:()=>sound,
 stampTarget:()=>{if(!game.parcel)return null;resetParcel();parcel.updateWorldMatrix(true,true);const bounds=new THREE.Box3().setFromObject(parcel),center=bounds.getCenter(new THREE.Vector3());return [center.x,bounds.max.y+.008,center.z];},
 onActivate:(key,owner,on)=>invoke(()=>{if(key==='lantern'){ambience.lantern(on);return;}if(key==='helper'){game.callCompanion();return;}if(key==='tea'){game.tea();return;}if(owner)pulse(owner);if(['pause','close','recenter'].includes(key))ambience.lever();else if(key!=='sound')ambience.tool(key);if(key==='pause')togglePause();else if(key==='close'){if(performance.now()<closeArmed)game.close();else{closeArmed=performance.now()+5000;game.message='Pull the lever once more to close early. Your earnings are kept.';}}else if(key==='recenter')recenter();else if(key==='sound')cycleSound();else if(key==='stamp')game.ship();else test(key);})
});room.add(toolsOnCounter.root);
let mouseTool=null;
const vrUI=new THREE.Group();petRoom.add(vrUI);
const actionBoard=new THREE.Group();actionBoard.position.set(1.25,1.55,-.85);vrUI.add(actionBoard);
box(actionBoard,0,-.03,-.045,1.05,1.57,.09,'#967453',true,'wood');
box(actionBoard,0,-.03,.01,.94,1.45,.02,'#493f34',true,'wood');
for(const x of [-.41,.41])box(actionBoard,x,-1.02,-.08,.085,1.1,.09,'#625644',true,'wood');
sign(actionBoard,'SANCTUARY NOTICEBOARD',0,.67,.04,.93,.13);
const shopStatus=new THREE.Group();shopStatus.scale.setScalar(.86);shopStatus.position.set(-1.31,1.11,-.40);shopStatus.rotation.x=-.95;room.add(shopStatus);
box(shopStatus,0,0,-.025,1.08,.46,.05,'#625644',true,'wood');
const statusCanvas=document.createElement('canvas');statusCanvas.width=1024;statusCanvas.height=384;
const statusTexture=new THREE.CanvasTexture(statusCanvas);statusTexture.colorSpace=THREE.SRGBColorSpace;
const statusMaterial=new THREE.MeshBasicMaterial({map:statusTexture});
const statusMesh=new THREE.Mesh(new THREE.PlaneGeometry(.94,.35),statusMaterial);statusMesh.position.set(0,.41,.045);actionBoard.add(statusMesh);
const counterStatus=new THREE.Mesh(new THREE.PlaneGeometry(1,.38),statusMaterial);counterStatus.position.z=.005;shopStatus.add(counterStatus);
// Temporary parchment controls retain the existing treatment sequences until their redesign.
const shopControls=new THREE.Group();shopControls.position.set(1.05,1.86,-.78);shopControls.rotation.x=-.12;room.add(shopControls);
const contextPaper=box(shopControls,0,-.025,-.008,.91,.43,.018,'#b8a27e',true);
const guideTexture=new THREE.TextureLoader().load('./assets/night-desk-guide.jpg');guideTexture.colorSpace=THREE.SRGBColorSpace;
// The physical shop window's lower-right pane, visible in both desktop and VR.
const windowPoster=new THREE.Mesh(new THREE.PlaneGeometry(.682,1.023),new THREE.MeshBasicMaterial({map:guideTexture,color:'#c7c4bb'}));windowPoster.position.set(-1.841,1.7315,-3.59);room.add(windowPoster);
for(const x of [-2.142,-1.54])box(room,x,2.213,-3.578,.075,.055,.003,'#ac9d74');
windowPoster.userData.run=()=>{if(renderer.xr.isPresenting)game.message='Spiral: powder. Three tears: bait. Eye with a pupil: ward. Four toes: bell. No real mark: stamp it.';else showGuide();};
lookalikes.userData.run=windowPoster.userData.run;
const buttonsGroup=new THREE.Group();actionBoard.add(buttonsGroup);let worldTargets=[], options=[];
function buildButtons() {
  disposeGroup(buttonsGroup);worldTargets=[resetButton];shopControls.visible=false;
  if(settingsBoard.open){worldTargets=[...settingsBoard.targets];return;}
  if(letters.open&&backRoom.root.visible){worldTargets=[...letters.targets];return;}
  if(['summary','backroom'].includes(game.phase)){worldTargets.push(...backRoom.targets,...custodianBook.targets,...hourglass.targets,...gloveLine.targets,settingsPlate,letters.envelope,dailyBoard);return;}
  const sanctuary=game.phase==='sanctuary';
  if(!sanctuary)worldTargets.push(...toolsOnCounter.targets.filter(t=>!game.puzzle&&game.phase==='shift'||['pause','close','recenter','sound'].includes(t.userData.toolKey)));
  if(game.puzzle?.type==='monster'&&!game.paused)worldTargets.push(...mimicGame.targets);
  if(game.puzzle?.type==='chibi'&&!game.paused)worldTargets.push(...echoGame.targets);if(game.parcel?.lineup&&!game.paused)worldTargets.unshift(...lineup.targets);
  const vrOptions=game.puzzle?.type==='monster'&&!game.paused?[]:sanctuary?[...options]:game.phase==='lobby'||game.paused||game.puzzle?[...options]:game.lesson?options.slice(-1):[];
  if(sanctuary)vrOptions.push({label:'Recenter view',run:recenter});
  (sanctuary?actionBoard:shopControls).add(buttonsGroup);shopControls.visible=!sanctuary&&vrOptions.length>0;
  const step=Math.min(.12,(sanctuary ? .86 : .36)/Math.max(1,vrOptions.length)), top=(sanctuary ? .18 : .15)-step/2;
  vrOptions.forEach((item,i)=>{
    const btn=canvasPlane(buttonsGroup,.77,step*.88,0,top-i*step,.028,(c,W,H)=>{c.fillStyle=sanctuary?'#3b2b45':item.primary?'#ddc48d':'#66503b';c.beginPath();c.roundRect(0,0,W,H,sanctuary?H*.20:0);c.fill();c.fillStyle=item.primary?'#1b2c34':'#ecedd9';c.font=`bold ${H*.42}px Arial`;c.textAlign='center';c.textBaseline='middle';c.fillText(item.label,W/2,H/2,W*.95);},512);
    btn.userData.run=item.label==='How to play'?()=>{game.message='Grip a parcel to turn it. Grip a tool with your other hand and press it to the parcel. Wrong tools snuff a candle; at zero it bursts. The hanging card shows real marks and lookalikes.';}:item.run;const run=btn.userData.run;btn.userData.run=()=>{if(sanctuary){actionBoard.scale.setScalar(.97);ambience.feedback(true);}run();};worldTargets.push(btn);
  });
  if(game.phase==='sanctuary')worldTargets.push(...outdoorSanctuary.targets,...petCorner.targets,petBadge,...(sanctuaryView==='rename'?petNaming.targets:[]));else worldTargets.push(windowPoster,lookalikes);if(game.lesson?.step===0)worldTargets.unshift(...note.targets);
}
function writeStatus() {
  const c=statusCanvas.getContext('2d'),shift=game.phase==='shift',late=shift&&game.time<=30;c.fillStyle='#2a302d';c.fillRect(0,0,1024,384);c.fillStyle=late?'#ff9c86':'#d9c48e';c.font='bold 48px Georgia';
  if(game.lesson)c.fillText('THE FIRST NIGHT',30,65);else if(shift){c.fillText(`${formatTime(game.time)}`,30,65);c.fillStyle='#d9c48e';c.fillText(`${game.wallet} COINS`,220,65,300);c.fillStyle=game.earned<0?'#ff9c86':'#a8e6ad';c.fillText(`${game.earned<0?'−':'+'}${Math.abs(game.earned)}`,540,65,170);c.fillStyle=game.streak>1?'#a8e6ad':'#7f8f86';c.fillText(game.streak>1?`STREAK ×${game.streak}`:game.daily?`${game.score} PTS`:game.endless?`${game.correct} DONE`:`SHIFT ${game.save.shift}`,690,65,310);}
  else c.fillText(game.phase==='sanctuary'?'POCKET SANCTUARY':`SHIFT ${game.save.shift}  /  ${game.save.money} COINS`,30,65);
  c.fillStyle='#d3e5df';c.font='34px Arial';const words=(game.paused?'PAUSED. Touch the pause lever to resume.':game.message).split(' ');let line='',y=125;
  for(const word of words){if(c.measureText(line+word).width>950){c.fillText(line,30,y);y+=45;line='';}line+=word+' ';}c.fillText(line,30,y);
  if(game.puzzle){c.fillStyle='#e9ca83';c.font='bold 33px Arial';c.fillText(game.puzzle.type==='demon'?`TRACE THE ${(game.puzzle.shape||'ward').toUpperCase()}`:game.puzzle.type==='curse'?`POWDER ${game.puzzle.step} / ${game.puzzle.doses} DOSES`:game.puzzle.type==='chibi'?`NOTE ${game.puzzle.step+1} / ${game.puzzle.sequence.length}`:`LATCH ${game.puzzle.step+1} / 3`,30,310);}
  if(game.phase==='sanctuary'&&(!game.petAwakened||!game.pet.awakeningSeen)){c.fillStyle='#e9ca83';c.font='28px Arial';c.fillText(`${game.pet.name.toUpperCase()} SIGIL · ${game.sigilPieces} / 5 FRAGMENTS`,30,300);c.fillText('Rescue paw-marked parcels to restore the sigil.',30,343);}
  if(game.phase==='sanctuary'&&game.petAwakened&&game.pet.awakeningSeen){const pet=game.pet;c.fillStyle='#e9ca83';c.font='28px Arial';c.fillText(`${game.pet.name} · LEVEL ${game.petLevel} · SIGIL ${game.sigilPieces}/5`,30,300);c.fillText(petMood(pet),30,343);}
  if(shift&&game.teaLeft>0){c.fillStyle='#ffd98f';c.font='bold 29px Arial';c.fillText(`THE CLOCK IS WAITING  ·  ${Math.ceil(game.teaLeft)}`,30,350,960);}else if(shift&&game.goal&&!game.puzzle){c.fillStyle=game.goalDone?'#a8e6ad':'#a9b7ae';c.font='29px Arial';c.fillText(game.goalDone?'GOAL DONE  ·  '+game.goal.text:`GOAL  ·  ${game.goal.text}  ${game.goalProgress}/${game.goal.need}`,30,350,960);}
  if(game.puzzle?.type==='monster') {c.fillStyle='#3c5961';c.fillRect(250,290,650,35);c.fillStyle='#82a16a';{const z=game.latch;c.fillRect(250+650*z.from,290,650*(z.to-z.from),35);}c.fillStyle='#fff5d9';c.fillRect(250+timing()*650,280,8,55);}
  statusTexture.needsUpdate=true;
}
function formatTime(n){const seconds=Math.ceil(n);return `${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`;}
let needlePhase=0;
function timing(){return .5+Math.sin(needlePhase)*.47;}
function tone(ok=true) {ambience.feedback(ok);}

function save() {for(const pet of game.save.pets){if(pet.awakeningSeen)rememberPet(pet,'awakening','The day you came home',game.save.shift);for(let level=2;level<=Math.min(5,Math.floor(pet.sigilFragments/5));level++)rememberPet(pet,'level-'+level,'Reached level '+level,game.save.shift);}try{localStorage.setItem(SAVE,JSON.stringify(game.realSave||game.save));storageNote='Saved on this device · progress saved between shifts';}catch{storageNote='Browser storage is blocked. Progress will last for this session only.';}}
function developerStatus(text){const node=$('developer-status');if(node)node.textContent=text;}
function developerCancelActivity(){petSocial.cancel();petRewards.cancel();petCorner.cancel();petHandling.cancel();powderGame.cancel();wardGame.cancel();mimicGame.sync(null);echoGame.sync(null);toolsOnCounter.cancel();careInvitation=null;}
function developerRefresh(message){rebuildPets();save();developerStatus(message);sync(true);}
function developerOpenSanctuary(){developerCancelActivity();game.phase='sanctuary';game.paused=false;game.parcel=null;game.puzzle=null;game.delivery=null;game.batchRemaining=0;sanctuaryView='home';developerRefresh('Sanctuary opened.');petSocial.requestGreeting();}
function developerStartShift(){developerCancelActivity();if(game.phase==='shift')return developerStatus('Already in a shift.');game.start();developerRefresh('Shift started.');}
function developerEndShift(){developerCancelActivity();if(game.phase!=='shift')return developerStatus('No active shift to end.');game.close();developerRefresh('Shift ended and saved.');}
function developerSetScene(scene){developerCancelActivity();if(scene==='lobby'){game.phase='lobby';game.paused=false;game.parcel=null;game.puzzle=null;game.delivery=null;game.batchRemaining=0;developerRefresh('Lobby opened.');return;}if(scene==='backroom'){game.phase='backroom';game.paused=false;game.parcel=null;game.puzzle=null;game.delivery=null;game.batchRemaining=0;developerRefresh('Back room opened.');return;}if(scene==='shift-scene'){if(game.phase!=='shift')game.start();developerRefresh('Shop opened.');return;}if(scene==='sanctuary')developerOpenSanctuary();}
function developerType(){return $('developer-package-type')?.value||'random';}
function developerEnsureShift(){if(game.phase!=='shift')game.start();return game.phase==='shift';}
function developerSpawn(){if(!developerEnsureShift())return developerStatus('Could not start a shift.');const type=developerType();game.devParcelType=type;game.parcel=game.createParcel();if(type!=='random')game.parcel.type=type;game.parcel.confirmed=false;game.puzzle=null;game.delivery=null;game.batchRemaining=0;parcelId='';developerRefresh('Spawned a '+(type==='random'?'random':type)+' parcel.');}
function developerApplyStream(){game.devParcelType=developerType();game.devBatchSize=Number($('developer-batch-size')?.value||0);developerStatus(game.devParcelType==='random'?'Future parcels are random.':'Future parcels are '+game.devParcelType+' parcels.');if(game.phase==='shift'&&game.parcel&&game.devParcelType!=='random'){game.parcel={...game.parcel,type:game.devParcelType,confirmed:false};game.puzzle=null;parcelId='';sync(true);}}
function developerOpenPuzzle(){const type=developerType();if(type==='random'||type==='safe')return developerStatus('Choose a non-safe package type first.');if(!game.parcel||game.phase!=='shift'||game.parcel.type!==type)developerSpawn();if(game.parcel?.type!==type)game.parcel={...game.parcel,type};game.puzzle=null;test(type);developerStatus(type+' mini-game opened.');}
function developerNextParcel(){if(game.phase!=='shift')return developerStatus('Start a shift first.');game.next();if(!game.parcel){game.delivery=null;developerSpawn();return;}parcelId='';developerStatus('Moved to the next parcel.');sync(true);}
function developerSelectPet(){const id=$('developer-pet')?.value;if(id==='mawhound')game.save.mawhoundRewardUnlocked=true;if(!game.selectPet(id))return developerStatus('Select pets from the lobby, back room, or sanctuary.');revealTime=-1;rebuildPets();developerRefresh('Selected '+game.pet.name+'.');}
function developerAction(action){
 if(!developerEnabled)return;
 const pet=game.pet;
 if(['lobby','shift-scene','backroom','sanctuary'].includes(action)){developerSetScene(action);return;}
 if(action==='apply-stream'){developerApplyStream();return;}
 if(action==='spawn'){developerSpawn();return;}
 if(action==='puzzle'){developerOpenPuzzle();return;}
 if(action==='next'){developerNextParcel();return;}
 if(action==='pause'){if(game.phase==='shift'){game.paused=!game.paused;resetParcel();developerRefresh(game.paused?'Shift paused.':'Shift resumed.');}else developerStatus('Pause is only available during a shift.');return;}
 if(action==='time'){if(game.phase==='shift'){game.time=Math.min(game.shiftLength,game.time+60);developerRefresh('Added 60 seconds.');}else developerStatus('Start a shift first.');return;}
 if(action==='first-night'){if(game.phase==='shift')return developerStatus('End the shift first.');if(game.phase==='sanctuary')game.phase='backroom';game.startLesson();developerRefresh('The first night.');return;}
 if(action==='daily'){if(game.phase==='shift')return developerStatus('End the shift first.');if(game.save.shift<5)game.save.shift=5;game.startDaily(today());developerRefresh('Challenge started.');return;}
 if(action==='visitor'){if(game.phase!=='shift')return developerStatus('Start a shift first.');game.visited=true;game.visitorLeft=4.6;game.emit('visitor');return;}
 if(action==='endless'){if(game.phase==='shift')return developerStatus('End the shift first.');if(game.save.shift<6)game.save.shift=6;game.startEndless();developerRefresh('Endless night started.');return;}
 if(action.startsWith('boss-')){if(action==='boss-last')game.save.ending='';if(game.save.shift<5)game.save.shift=5;if(game.phase!=='shift')game.start();toolsOnCounter.cancel();game.startBoss(action.slice(5));developerRefresh(BOSSES[game.boss.kind].name+' is at the door.');return;}
 if(action==='shift-1'||action==='shift-10'){game.save.shift=action==='shift-1'?1:10;developerRefresh('Shift set to '+game.save.shift+'.');return;}
 if(action==='select-pet'){developerSelectPet();return;}
 if(action==='unlock-pets'){game.save.mawhoundRewardUnlocked=true;developerRefresh('All pet models unlocked.');return;}
 if(action==='needs'){pet.needs=[100,100,100,100,100];developerRefresh(pet.name+' needs filled.');return;}
 if(action==='upgrades'){for(const k of SHOP_KEYS)game.save[k]=true;developerRefresh('All sanctuary comforts unlocked.');return;}
 if(action==='fragment'){pet.sigilFragments++;pet.level=game.petLevel;developerRefresh('Added one sigil fragment.');return;}
 if(action==='sigil'){pet.sigilFragments+=5;pet.level=game.petLevel;developerRefresh('Added five sigil fragments.');return;}
 if(action==='coins'){game.save.money+=100;developerRefresh('Added 100 coins.');return;}
 if(action==='shift'){game.save.shift=10;developerRefresh('Shift set to 10.');return;}
 if(action==='awaken'){pet.sigilFragments=Math.max(5,pet.sigilFragments);pet.level=game.petLevel;pet.awakeningSeen=true;developerRefresh(pet.name+' awakened.');return;}
 if(action==='level'){pet.sigilFragments=Math.max(5,(game.petLevel+1)*5);pet.level=game.petLevel;pet.awakeningSeen=true;developerRefresh(pet.name+' advanced to level '+pet.level+'.');return;}
 if(action==='mawhound'){game.save.mawhoundRewardUnlocked=true;developerRefresh('Mawhound unlocked for testing.');return;}
 if(action==='sanctuary'){developerOpenSanctuary();return;}
 if(action==='start'){developerStartShift();return;}
 if(action==='close')developerEndShift();
}
function installDeveloperMode(){const panel=$('developer-panel'),mark=document.querySelector('.mark');if(!panel||!mark)return;let clicks=0,last=0;mark.title='';mark.addEventListener('click',event=>{event.preventDefault();const now=performance.now();clicks=now-last<1200?clicks+1:1;last=now;if(clicks<5)return;clicks=0;developerEnabled=true;panel.hidden=false;document.body.classList.add('developer-enabled');developerStatus('Developer mode enabled.');});panel.querySelectorAll('[data-dev]').forEach(button=>button.addEventListener('click',()=>developerAction(button.dataset.dev)));$('developer-close')?.addEventListener('click',()=>{panel.hidden=true;});}
function invoke(fn){const previous=game.phase;fn();if(game.phase==='summary'&&previous==='shift')save();sync(true);}
function start(){game.start();tone();}
function closeShift(){if(!toolsOnCounter.busy)invoke(()=>game.close());}
function togglePause(){if(settingsBoard.open){closeSettings();return;}if(game.phase==='shift'&&!toolsOnCounter.busy){game.paused=!game.paused;resetParcel();sync(true);}}
function test(type){const ok=game.test(type);if(ok){resetParcel();drag=null;ambience.clue();}}
function act(i){
 const p=game.puzzle;if(toolsOnCounter.busy||(p?.type==='monster'&&!mimicGame.ready)||(p?.type==='chibi'&&!echoGame.listening))return;
 if(p?.type==='chibi'){echoGame.flash(i);const ok=game.act(i,true);if(!ok&&game.puzzle===p){tone(false);echoGame.replay();}buzz(ok?.3:.6,ok?40:130);return;}
 const value=timing(),z=game.latch,ok=game.act(i,value>=z.from&&value<=z.to,Math.abs(value-(z.from+z.to)/2)<(z.to-z.from)*.15);
 ambience.latch(ok);if(ok&&/^Perfect/.test(game.message))ambience.perfect();buzz(ok?.35:.6,ok?45:130);
}
function dressMeadow(kind){const e=outdoorSanctuary.setEvening(kind);ambience.setEvening(kind);scene.background.set(e.sky);scene.fog.color.copy(scene.background);hemi.color.set(e.hemi);hemi.groundColor.set(e.ground);hemi.intensity=e.light;sun.color.set(e.sun);sun.intensity=e.power;sun.position.set(...e.from);}
function goBackRoom(){petSocial.cancel();petRewards.cancel();petCorner.cancel();petHandling.cancel();game.backRoom();mawhoundTricks=false;ambience.page();}
function sleepAndStart(){if(!['backroom','summary'].includes(game.phase))return;save();ambience.sleep();start();}
function enterSanctuary(){careInvitation=null;sanctuaryView='home';game.sanctuary();rebuildPets();petSocial.requestGreeting();ambience.portal();}
function care(n){ambience.pet();game.care(0,n);mawhoundController?.react(n);save();tone();}
const holdOption=o=>game.boss?.state==='fight'&&game.bossStage.hold?[o('Hold it down',pushDown,'Or keep H pressed',true)]:[];
function menu() {
  const o=(label,run,detail='',primary=false)=>({label,run,detail,primary});
  if(game.phase==='lobby'&&!game.save.lesson)return [o('Begin your first night',replayLesson,'A note is waiting. Nothing can go wrong.',true),o('Skip it and open the shop',()=>{game.save.lesson='skipped';start();},'For those who have done this before.'),o('Settings',openSettings),o('How to play',()=>showGuide())];
  if(game.phase==='lobby')return [o(stored?'Continue · open shift':'Open the shop',start,'A five-minute shift at the midnight counter.',true),o('Go to back room',goBackRoom,game.petAwakened?`${game.pet.name} · level ${game.petLevel}`:`Restore the sigil · ${game.sigilPieces}/5`),o('Settings',openSettings),o('How to play',()=>showGuide())];
  if(['summary','backroom'].includes(game.phase))return [o('Touch portal bottle',enterSanctuary,'Visit your companion in the outdoor sanctuary.',true),o('Sleep in bed',sleepAndStart,nightFor(game.save.shift)?`Next: ${NIGHTS[nightFor(game.save.shift)].name.toLowerCase()}. ${NIGHTS[nightFor(game.save.shift)].note}${bossFor(game.save.shift)?' Something heavy comes last.':''}`:bossFor(game.save.shift)?'Next: something heavy comes last.':'Call it a night and begin the next shift.'),o(game.endlessOpen?'Endless night':'Endless night · from shift 6',endlessNight,game.endlessOpen?(game.save.endlessBest?`Your longest: ${game.save.endlessBest} parcels`:'No closing time. See how long you last.'):'Opens after your first boss night.'),o(game.dailyOpen?'Tonight’s challenge':'Tonight’s challenge · from shift 5',dailyNight,game.save.daily.day===today()?`Your best today: ${game.save.daily.best}`:'The same parcels for everyone, one score'),...(game.results?.daily&&game.phase==='summary'?[o('Copy my result',()=>{navigator.clipboard?.writeText(shareText(game.results)).then(()=>{game.message='Copied. Paste it anywhere.';sync(true);}).catch(()=>{});},'To share with friends')]:[]),o(`Turn the page · ${custodianBook.title}`,()=>custodianBook.turn(1),'The custodian’s book'),o(`Gloves · ${GLOVES[game.save.glove].name}`,()=>{const mine=Object.keys(GLOVES).filter(k=>gloveOwned(game.save,k));pickGlove(mine[(mine.indexOf(game.save.glove)+1)%mine.length]);},'Worn in VR. More hang above the bed.'),...(openLetters(game.save).length?[o(letters.unread(game.save)?'Read the new letter':'Read Mara’s letters',()=>letters.open?letters.hide():letters.show(game.save)&&ambience.letter(),`${openLetters(game.save).length} so far`,letters.unread(game.save)>0)]:[]),o('The first night, again',replayLesson,'The custodian’s note')];
  if(game.phase==='sanctuary') {
    const tab=(label,view)=>o(label,()=>{sanctuaryView=view;ambience.feedback(true);});
    if(sanctuaryView==='closed')return [tab('Open pet menu','home')];
    const ready=game.petAwakened&&game.pet.awakeningSeen&&mawhoundStatus==='ready';
    let rows=[tab('‹ Back','home')];
    if(sanctuaryView==='care'){
      if(ready)rows.push(o('◌ Treats',()=>careSelect('food')),o('Brush',()=>careSelect('brush')),o('Rest',()=>careSelect('rest')),o('○ Fetch',()=>careSelect('ball')),o('Pet / scratch',()=>careSelect('pet')),o('Move pet',()=>careSelect('move')),...(game.pet.id==='otty'?[o('Swim',()=>careSelect('swim'))]:[]));
      else rows.push(tab('Restore the sigil','reward'));
    }else if(sanctuaryView==='reward'){
      for(const reward of REWARDS[game.pet.id]||[]){const unlocked=game.petLevel>=reward.level&&ready;rows.push(o((unlocked?'✦ ':'Level '+reward.level+' · ')+reward.title,()=>{if(!unlocked){game.message=reward.description+' Restore the sigil to reach level '+reward.level+'.';return;}petCorner.cancel();petHandling.cancel();petRewards.focus(reward.key);},unlocked?'Ready to enjoy':reward.description));}
    }else if(sanctuaryView==='pet'){
      rows.push(...game.availablePets.filter(p=>p.id!==game.pet.id).map(p=>o('Visit '+p.name,()=>selectCompanion(p.id))));if(ready)rows.push(tab('Tricks','tricks'));rows.push(o('Give a name',namePet),tab('Keepsake album','album'),...[]);if(mawhoundStatus==='error')rows.push(o('Retry model',()=>ensureMawhound()));
    }else if(sanctuaryView==='album'){
      const count=game.pet.paintings?.length||0;if(count>1)rows.push(o('Previous picture',()=>{albumIndex=(albumIndex+count-1)%count;}),o('Next picture',()=>{albumIndex=(albumIndex+1)%count;}));
    }else if(sanctuaryView==='rename'){rows.push(o('Cancel naming',()=>{sanctuaryView='pet';}));
    }else if(sanctuaryView==='tricks'){
      const names=game.pet.id==='imp'?['Agree gesture','Walking','Running','Boxing practice','Play dead']:game.pet.id==='otty'?['Idle breathing','Walking','Four-leg stand','Boxing','Upside-down swim']:['Idle breathing','Walking','Rear-leg stand','Play bow','Happy greeting'];
      rows.push(...names.map(name=>o(name,()=>{petSocial.cancel();petRewards.cancel();petCorner.cancel();petHandling.cancel();mawhoundController?.play(name);})));
    }else if(sanctuaryView==='shop'){
const owned=SHOP_KEYS.filter(k=>game.save[k]).length;rows=[tab('‹ Back','home'),...[['Tools for the desk','shop-tools','tools'],['Decorations','shop-decor','decor'],['Big works','shop-works','works']].map(([label,view,group])=>{const left=SHOP_KEYS.filter(k=>CATALOGUE[k].group===group&&!game.save[k]).length;return {...tab(left?`${label} · ${left} to buy`:`${label} · complete`,view),detail:{tools:'They change how a shift plays.',decor:'Every three things the shop owns earn a star.',works:'Large, lasting improvements. They need stars.'}[group]};})];if(careNotice==='')game.message=`Your shop has ${game.stars} of 5 stars and ${owned} of ${SHOP_KEYS.length} improvements. Each star is a 1-coin tip on every clean parcel.`;
    }else if(sanctuaryView.startsWith('shop-')){
      rows=[tab('‹ Back','shop')];for(const k of SHOP_KEYS.filter(k=>CATALOGUE[k].group===sanctuaryView.slice(5)&&!game.save[k]).sort((a,b)=>PRICES[a]-PRICES[b]).slice(0,5)){const item=CATALOGUE[k],locked=game.stars<(item.stars||0);rows.push(o(locked?`${item.name} · needs ${item.stars} star${item.stars===1?'':'s'}`:`${item.name} · ${item.price} coins`,()=>{if(game.buy(k)){ambience.register();if(k==='garden')rebuildPets();save();}},item.note));}
    }else{rows=[tab('Care','care'),tab('Your pet','pet'),tab('Grow the shop','shop'),tab('Next reward','reward'),o('Settings',openSettings),o('Return through portal',goBackRoom)];if(careInvitation&&ready)rows.unshift(o(careInvitation==='rest'?'A quiet rest together':'Play a little',()=>{const kind=careInvitation;careInvitation=null;careSelect(kind==='rest'?'rest':'ball');sanctuaryView='care';},'An invitation, whenever you feel like it.'),o('Just visiting',()=>{careInvitation=null;game.message='Stay as long as you like. There is nothing you need to do.';}));}
    rows.push(tab('Close menu','closed'));return rows;
  }
  if(game.lesson&&!game.paused){const skip=o(game.lesson.again?'Leave the first night':'Skip the first night',()=>{resetParcel();game.close();},'');if(!game.puzzle)return [...(game.parcel&&game.step.expect!=='turn'?[o('Stamp',()=>toolsOnCounter.activate('stamp')),o('Curse powder',()=>toolsOnCounter.activate('curse')),o('Monster bait',()=>toolsOnCounter.activate('monster')),o('Demon ward',()=>toolsOnCounter.activate('demon')),o('Sigil bell',()=>toolsOnCounter.activate('chibi'))]:[]),skip];}
  if(game.paused)return [o('Resume shift',togglePause,'The clock is stopped.',true),o('Settings',openSettings)];
  if(!game.parcel)return [];
  if(game.puzzle?.type==='demon')return [...holdOption(o),o('Restart spell',()=>wardGame.cancel(),'Hold mouse button or VR trigger and trace from the gold light.')];
  if(game.puzzle?.type==='curse')return [...holdOption(o),o('Clear powder mix',()=>{if(!powderGame.busy&&!powderGame.owner)game.resetPowder();},'Hold a colored powder and release it over the parcel.')];
  if(game.puzzle){const type=game.puzzle.type;const labels=type==='chibi'?NOTES.map(n=>n.name+' note'):type==='monster'?['Close latch']:['Seal I','Seal II','Seal III'];return labels.map((l,i)=>o(l,()=>act(i),'',i===0));}
  if(game.parcel.lineup)return [...['The left one','The middle one','The right one'].map((l,i)=>o(l,()=>game.pick(i),i?'':'Two are only parcels',false)),...(game.helperMax?[o(`${game.skill.title}: ${game.pet.name}`,()=>toolsOnCounter.activate('helper'),`${game.helperLeft} left.`)]:[])];
  if(game.parcel.choice)return [o('Stamp it',()=>toolsOnCounter.activate('stamp'),'Mara goes on to where she should have been sent.',true),o('Ring the bell',()=>toolsOnCounter.activate('chibi'),'Mara comes home.')];
  return [...holdOption(o),...(game.parcel.boss?[]:[o('Approve & ship',()=>toolsOnCounter.activate('stamp'),'No real mark',true)]),o('Curse powder',()=>toolsOnCounter.activate('curse'),'One unbroken spiral'),o('Monster bait',()=>toolsOnCounter.activate('monster'),'Exactly three tears'),o('Demon ward',()=>toolsOnCounter.activate('demon'),'An eye with a pupil'),o('Sigil bell',()=>toolsOnCounter.activate('chibi'),'A paw with four toes'),...(game.hasLantern?[o('UV lantern',()=>toolsOnCounter.activate('lantern'),'Aim with the mouse · L')]:[]),...(game.helperMax?[o(`${game.skill.title}: ${game.pet.name}`,()=>toolsOnCounter.activate('helper'),`${game.skill.note} ${game.helperLeft} left.`)]:[]),...(game.save.tea&&!game.teaUsed&&!game.boss?[o('Tea kettle',()=>toolsOnCounter.activate('tea'),'The clock waits 20 seconds')]:[])];
}
function sync(force=false) {
  game.ensurePuzzle();
  if(parcelId!==game.parcel?.id||builtParcel!==game.parcel){parcelId=game.parcel?.id;buildParcel();if(game.parcel){ambience.rustle();deskFeedback.arrive();setTimeout(()=>ambience.land(),230);}}
  lineup.sync(game.phase==='shift'&&!!parcelBuilder?game.parcel:null,s=>parcelBuilder.build(s),disposeGroup);
  deskFeedback.setCalm(game.parcel?.patience??0,game.maxPatience,game.phase==='shift'&&!!game.parcel&&!game.puzzle&&(!game.lesson||game.step.key==='mistake'));ledger.show(game.phase==='summary'?game.results:null);
  echoGame.sync(game.puzzle?.type==='chibi'?game.puzzle:null);mimicGame.sync(game.puzzle?.type==='monster'?game.puzzle:null);
  powderGame.sync(game.puzzle?.type==='curse'?game.puzzle:null,game.parcel?SHAPES[game.parcel.shape]:null);wardGame.sync(game.puzzle?.type==='demon'?game.puzzle:null,game.parcel?SHAPES[game.parcel.shape].depth*boxSize():0);if(game.paused){powderGame.cancel();wardGame.cancel();}
  const isSanctuary=game.phase==='sanctuary';
  const isBackRoom=['summary','backroom'].includes(game.phase),mode=isSanctuary?'sanctuary':isBackRoom?'backroom':'shop';
  if(sceneMode!==mode){
    petSocial.cancel();petRewards.cancel();petCorner.cancel();petHandling.cancel();
    ambience.setMode(mode);toolsOnCounter.cancel();deskFeedback.clear();mouseTool=null;sceneMode=mode;sanctuaryMode=isSanctuary;room.visible=mode==='shop';petRoom.visible=isSanctuary;backRoom.root.visible=isBackRoom;vrUI.visible=!isBackRoom;
    scene.background.set(isSanctuary?'#80afd3':isBackRoom?'#0b1013':'#0d1a27');scene.fog.color.copy(scene.background);scene.fog.near=isSanctuary?25:7;scene.fog.far=isSanctuary?85:20;
    hemi.color.set(isSanctuary?'#e3efff':isBackRoom?'#b59a8c':'#737ba6');hemi.groundColor.set(isSanctuary?'#647c49':isBackRoom?'#0a101b':'#100d23');hemi.intensity=isSanctuary?2.4:isBackRoom ? 1.0 : .65;
    sun.intensity=isBackRoom ? .3 : .55;sun.color.set('#c8d7ed');sun.position.set(-3,4,-2);if(isSanctuary)dressMeadow(eveningFor(game.save.shift));deskLight.intensity=mode==='shop'?LAMP:0;if(isSanctuary)rebuildPets();
  }
  document.body.classList.toggle('playing',game.phase!=='lobby');document.body.classList.toggle('sanctuary',isSanctuary);document.body.classList.toggle('pet-menu-closed',isSanctuary&&sanctuaryView==='closed');petCard.update(game.pet,isSanctuary?sanctuaryView:'closed',game.save.shift,albumIndex);petNaming.setVisible(isSanctuary&&sanctuaryView==='rename');actionBoard.visible=isSanctuary&&sanctuaryView!=='closed';
  $('phase').textContent=isSanctuary?'THE POCKET SANCTUARY':isBackRoom?'THE BACK ROOM':'THE NIGHT SHIFT';
  $('shift').textContent=game.daily?'★':game.endless&&game.phase==='shift'?'∞':String(game.save.shift-(game.phase==='summary'&&!game.results?.endless&&!game.results?.daily?1:0)).padStart(2,'0');$('timer').textContent=game.phase==='shift'&&!game.lesson?formatTime(game.time):'—';$('timer').classList.toggle('late',game.phase==='shift'&&game.time<=30);$('money').textContent=game.wallet;$('streak').textContent=game.phase==='shift'?(game.streak>1?'×'+game.streak:'—'):game.save.bestStreak>1?'×'+game.save.bestStreak:'—';
  $('message').textContent=game.paused?'The clock is stopped. Take your time.':game.lesson&&game.note.say?`${game.message===game.note.say||game.puzzle?game.note.say:game.message} ${renderer.xr.isPresenting?game.note.vr:game.note.pc}`:game.message;
  $('title').textContent=game.phase==='lobby'?'Welcome, custodian.':isBackRoom?(game.phase==='summary'&&game.results?game.results.title+'.':'The night is yours.'):isSanctuary?(game.petAwakened&&game.pet.awakeningSeen?`${game.pet.name} · Level ${game.petLevel}`:`${game.pet.name} sigil · ${game.sigilPieces}/5`):game.paused?'A moment of quiet.':game.puzzle?({curse:'Unwind the curse.',monster:'Steady your hands.',demon:'Reverse the ward.',chibi:'A fragment is calling.'}[game.puzzle.type]):game.lesson?'The first night.':game.parcel?.choice?'The last box.':game.parcel?.boss?`${BOSSES[game.boss.kind].name} · ${game.parcel.bossStage+1} of 3`:game.parcel?`${SHAPES[game.parcel.shape].name} #${game.parcel.id}`:game.boss?(game.boss.state==='coming'?'Nobody is at the door.':game.bossResult==='won'?'Quiet, at last.':'It got away.'):'Customer arriving…';
  $('hint').textContent=isSanctuary?(!game.petAwakened?'Five fragments restore the sigil. Paw opportunities follow a 2 / 2 / 1 shift rhythm.':!game.pet.awakeningSeen&&mawhoundStatus==='ready'?'The sigil is becoming '+game.pet.name+'…':mawhoundStatus==='loading'?'Loading '+game.pet.name+'…':mawhoundStatus==='error'?game.pet.name+' could not load. Use Retry companion model.':`Grip to lift pets or care props. Trigger strokes your pet. Mouse: choose Pet / scratch or Move pet, then hold-drag. ${game.pet.name} is ${petSocial.label||mawhoundController?.behaviorLabel||'watching you'}. Sigil: ${game.sigilPieces}/5 toward the next level.`):isBackRoom?'Touch the purple bottle to visit the sanctuary. Touch the bed to sleep and begin your next shift.':game.puzzle?.type==='demon'?'Parcel locked · hold mouse / VR trigger to trace the spell':game.puzzle?.type==='monster'?'Parcel transformed · click the latch below its mouth while the needle is green':game.puzzle?.type==='curse'?'Parcel locked · hold a powder with mouse/grip · release over the parcel to pour':'Drag the parcel to turn it, scroll to zoom. A wrong tool snuffs a candle; at zero it bursts.';
  $('save-status').textContent=storageNote||'Saves between shifts · stored on this device';
  const key=JSON.stringify([settingsBoard.open,letters.open,game.save.daily?.best,game.save.letters,game.save.ending,game.boss?.state,game.lesson?.step,game.save.lesson,game.save.glove,game.save.gloves.length,careInvitation,albumIndex,game.pet.name,sanctuaryView,game.pet.careMask,game.pet.careVisits,game.pet.careKnown,game.pet.id,game.phase,game.paused,game.parcel?.id,game.puzzle?.type,game.puzzle?.step,mawhoundStatus,mawhoundTricks,game.sigilPieces,game.petLevel,game.pet.awakeningSeen,SHOP_KEYS.map(k=>+game.save[k]).join(''),game.save.money,game.teaUsed,game.helperLeft,game.goalDone,game.correct,game.parcel?.patience,game.streak]);
  if(force||key!==lastUI){lastUI=key;options=menu();$('actions').replaceChildren();
    for(const item of options){const b=document.createElement('button');if(item.primary)b.className='primary';b.textContent=item.label;if(item.detail){const small=document.createElement('small');small.textContent=item.detail;b.appendChild(small);}b.onclick=()=>invoke(item.run);$('actions').appendChild(b);}
    $('utilities').replaceChildren();
    if(game.phase==='shift'){for(const [label,fn] of [[game.paused?'Resume':'Pause',togglePause],['Close early',closeShift],['Reset parcel',resetParcel]]){const b=document.createElement('button');b.textContent=label;b.onclick=()=>invoke(fn);$('utilities').appendChild(b);}}
    $('puzzle-progress').replaceChildren();
    if(game.puzzle){const p=document.createElement('div');p.textContent=game.puzzle.type==='demon'?`Trace the ${game.puzzle.shape} · hold mouse / VR trigger · start at the gold light`:game.puzzle.type==='curse'?`Match the splat · ${game.puzzle.step}/${game.puzzle.doses} doses · hold, move, release`:game.puzzle.type==='chibi'?`Note ${game.puzzle.step+1} of ${game.puzzle.sequence.length} · repeat the tune`:`Latch ${game.puzzle.step+1} of 3 · stop the needle in the green`;$('puzzle-progress').appendChild(p);if(game.puzzle.type==='monster'){const meter=document.createElement('div');meter.className='timing';const needle=document.createElement('div');needle.className='needle';meter.appendChild(needle);$('puzzle-progress').appendChild(meter);}}
    if(game.phase==='shift'&&game.parcel&&!game.puzzle){const p=document.createElement('div');p.className='calm';p.title=TRAITS[game.parcel.trait]?.hint||'';p.setAttribute('aria-label',`Calm ${game.parcel.patience} of ${game.maxPatience}`);p.textContent='CALM  '+'●'.repeat(game.parcel.patience)+'○'.repeat(game.maxPatience-game.parcel.patience);if(game.parcel.patience===1)p.classList.add('last');$('puzzle-progress').appendChild(p);}
    if(game.phase==='shift'&&TRAITS[game.parcel?.trait]){const p=document.createElement('div');p.className='trait '+game.parcel.trait;p.textContent=TRAITS[game.parcel.trait].label+': '+TRAITS[game.parcel.trait].hint;$('puzzle-progress').appendChild(p);}
    if(game.phase==='shift'&&game.goal&&!game.puzzle){const p=document.createElement('div');p.className='goal';p.textContent=game.goalDone?'✓ Goal done: '+game.goal.text:`Goal: ${game.goal.text} · ${game.goalProgress}/${game.goal.need}`;$('puzzle-progress').appendChild(p);}
    if(game.phase==='summary'&&game.results){const r=game.results,table=document.createElement('dl');table.className='ledger';for(const [k,v] of r.daily?[['Points',`${r.score}${r.record?' · best ever!':''}`],['Best today',r.best],['Parcels',r.correct],['Lost',r.wrong],['Best streak',`×${r.bestStreak}`]]:r.endless?[['Parcels',r.correct],['Your longest',`${r.best}${r.record?' · record!':''}`],['Lost',r.wrong],['Best streak',`×${r.bestStreak}`],['Tonight',`+${r.earned} coins`]]:[['Handled',r.correct],['Clean',r.clean],['Lost',r.bursts?`${r.wrong} (${r.bursts} burst)`:r.wrong],['Best streak',`×${r.bestStreak}${r.record?' · record!':''}`],['Streak bonus',`+${r.bonus}`],...(r.goal?[['Goal',r.goalDone?'done · +15':'not tonight']]:[]),...(r.boss?[[r.bossName.replace('The ',''),r.boss==='won'?'beaten':'escaped']]:[]),['Tonight',`${r.earned<0?'−':'+'}${Math.abs(r.earned)} coins`]]){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=k;dd.textContent=v;table.append(dt,dd);}$('puzzle-progress').appendChild(table);}
    {const p=document.createElement('div');p.textContent=`${game.pet.name} sigil: ${game.sigilPieces} / 5 · ${game.petAwakened?'restore to gain a level':'restore to awaken'}${game.phase==='shift'?' · saves at shift end':''}`;$('puzzle-progress').appendChild(p);}
    buildButtons();
  }
  writeStatus();
}
// Mouse/touch inspection and pointing.
const ray=new THREE.Raycaster(), pointer=new THREE.Vector2();let drag=null;
function pointerRay(e){const r=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(pointer,camera);}
renderer.domElement.addEventListener('pointerdown',e=>{if(renderer.xr.isPresenting)return;pointerRay(e);if(settingsBoard.open){const hit=ray.intersectObjects(worldTargets)[0];if(hit)invoke(hit.object.userData.run);return;}if(petRewards.begin('mouse',ray)){renderer.domElement.setPointerCapture(e.pointerId);drag=null;return;}if(petCorner.begin('mouse',ray)){renderer.domElement.setPointerCapture(e.pointerId);drag=null;return;}if(petCorner.mode!=='pet'&&petHandling.grab('mouse',ray)){renderer.domElement.setPointerCapture(e.pointerId);drag=null;return;}if(wardGame.active&&!game.paused&&wardGame.begin('mouse',ray)){renderer.domElement.setPointerCapture(e.pointerId);drag=null;return;}if(powderGame.active&&!game.paused&&powderGame.grab('mouse',ray)){renderer.domElement.setPointerCapture(e.pointerId);drag=null;return;}const hit=ray.intersectObjects(worldTargets)[0];if(hit){invoke(hit.object.userData.run);return;}
  if(game.phase==='shift'&&!game.paused&&!game.puzzle&&!toolsOnCounter.busy){ambience.rustle();drag={x:e.clientX,y:e.clientY};renderer.domElement.setPointerCapture(e.pointerId);}
});
renderer.domElement.addEventListener('pointerleave',()=>{mouseTool=null;});
renderer.domElement.addEventListener('pointermove',e=>{if(!renderer.xr.isPresenting){pointerRay(e);if(petRewards.owner==='mouse'){petRewards.move('mouse',ray);return;}if(petCorner.owner==='mouse'){petCorner.move('mouse',ray);return;}if(petHandling.owner==='mouse'){petHandling.moveMouse(ray);return;}if(wardGame.owner==='mouse'){wardGame.move('mouse',ray);return;}if(powderGame.owner==='mouse'){powderGame.moveMouse(ray);return;}mouseTool=ray.intersectObjects(worldTargets)[0]?.object||null;renderer.domElement.style.cursor=mouseTool?'pointer':'default';}if(drag&&!heldBy&&!game.puzzle&&!toolsOnCounter.busy){const pull=game.parcel?.heavy?.0065:.011;dragTurn+=Math.hypot(e.clientX-drag.x,e.clientY-drag.y)*.011;parcel.rotateOnWorldAxis(new THREE.Vector3(0,1,0),(e.clientX-drag.x)*pull);parcel.rotateOnWorldAxis(new THREE.Vector3(1,0,0),(e.clientY-drag.y)*pull);drag={x:e.clientX,y:e.clientY};}});
renderer.domElement.addEventListener('pointerup',e=>{pointerRay(e);petRewards.move('mouse',ray);petRewards.release('mouse');petCorner.move('mouse',ray);petCorner.release('mouse');petHandling.moveMouse(ray);petHandling.release('mouse');wardGame.move('mouse',ray);wardGame.end('mouse');powderGame.release('mouse',!game.paused&&ray.intersectObject(parcel,true).length>0);drag=null;});renderer.domElement.addEventListener('pointercancel',()=>{petSocial.cancel();petRewards.cancel();petCorner.cancel();petHandling.release('mouse');powderGame.cancel();wardGame.cancel();drag=null;});
renderer.domElement.addEventListener('wheel',e=>{if(game.phase==='shift'&&game.parcel&&!game.parcel.boss&&!game.puzzle&&!renderer.xr.isPresenting&&!toolsOnCounter.busy){e.preventDefault();parcel.scale.setScalar(THREE.MathUtils.clamp(parcel.scale.x-e.deltaY*.001,.8,1.65));}},{passive:false});
window.addEventListener('keydown',e=>{if($('guide').open||e.target.tagName==='BUTTON'||e.target.closest?.('input,textarea,select'))return;if(e.code==='Space'){e.preventDefault();togglePause();}if(e.code==='KeyL')toolsOnCounter.activate('lantern');if(game.phase==='shift'&&!game.paused&&!game.puzzle&&!toolsOnCounter.busy){const k=e.key;if(k.startsWith('Arrow'))e.preventDefault();if(k==='ArrowLeft')parcel.rotateOnWorldAxis(new THREE.Vector3(0,1,0),-.2);if(k==='ArrowRight')parcel.rotateOnWorldAxis(new THREE.Vector3(0,1,0),.2);if(k==='ArrowUp')parcel.rotateOnWorldAxis(new THREE.Vector3(1,0,0),-.2);if(k==='ArrowDown')parcel.rotateOnWorldAxis(new THREE.Vector3(1,0,0),.2);if(k.toLowerCase()==='r')resetParcel();}});
let guideWasPaused=false;
function showGuide(){powderGame.cancel();wardGame.cancel();guideWasPaused=game.paused;if(game.phase==='shift')game.paused=true;$('guide').showModal();sync(true);}
$('help').onclick=showGuide;$('close-guide').onclick=()=>$('guide').close();$('guide').addEventListener('close',()=>{if(game.phase==='shift')game.paused=guideWasPaused;sync(true);});
const SOUND='midnight-parcel-sound';
const SOUND_LABELS={full:'Sound + music',effects:'Sound only',off:'Sound off'};
async function setSound(next,remember=true){const style=await ambience.setStyle(next),button=$('sound');sound=style!=='off';button.textContent=SOUND_LABELS[style];button.setAttribute('aria-pressed',String(sound));if(remember)try{localStorage.setItem(SOUND,style);}catch{}if(sound)ambience.feedback(true);return style;}
// Older saves stored on/off.
function soundWanted(){try{const v=localStorage.getItem(SOUND);return v==='off'||v==='effects'?v:'full';}catch{return 'full';}}
function cycleSound(){setSound({full:'effects',effects:'off',off:'full'}[ambience.style]).then(style=>{game.message='Wireless: '+SOUND_LABELS[style].toLowerCase()+'.';sync(true);});}
$('sound').onclick=cycleSound;
// Two controller rays, either-hand grip pickup, tracking-loss recovery.
const tempMat=new THREE.Matrix4(), direction=new THREE.Vector3(), pos=new THREE.Vector3();const controllers=[];
function controllerRay(c){c.updateWorldMatrix(true,false);tempMat.extractRotation(c.matrixWorld);ray.ray.origin.setFromMatrixPosition(c.matrixWorld);ray.ray.direction.set(0,0,-1).applyMatrix4(tempMat);}
function pulse(controller){if(settings.buzz)try{controller.userData.source?.gamepad?.hapticActuators?.[0]?.pulse(.125*settings.buzz,60);}catch{}}
// During a boss treatment one hand can lean on the box while the other works.
function palmDown(c,grip){if(game.phase!=='shift'||game.boss?.state!=='fight'||!game.bossStage.hold||!game.puzzle||game.paused||powderGame.owner===c)return false;grip.getWorldPosition(pos);if(pressDistance(pos)>.14){const hit=ray.intersectObject(parcel,true)[0],tin=powderGame.active&&ray.intersectObjects(powderGame.targets,false)[0];if(!hit||tin&&tin.distance<hit.distance)return false;}palms.add(c);return true;}
// Gloves follow the fingers on the controller. The fingertip is what touches things.
function moveHands(dt){for(const c of controllers){const g=c.userData.glove,src=c.userData.source;if(!g)continue;g.root.visible=!!src;if(!src)continue;g.wear(game.save.glove);seatGlove(g,c.userData.grip,c);const palm=palms.has(c),tool=toolsOnCounter.holding(c)||powderGame.owner===c;g.pose(readPose(src,{palm:palm||heavy.holding(c),holding:heldBy===c?'box':tool?'tool':''},c.userData.fingers),dt);if(palm&&game.boss)g.root.position.x+=Math.sin(elapsed*61)*.004*game.boss.rage;g.tip(c.userData.tip);}}
for(let i=0;i<2;i++){
  const c=renderer.xr.getController(i),grip=renderer.xr.getControllerGrip(i);rig.add(c,grip);controllers.push(c);c.userData.grip=grip;c.userData.feedbackId=i;
  const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3(0,0,-1)]),new THREE.LineBasicMaterial({color:'#dfc88b',transparent:true,opacity:.8}));line.scale.z=3;c.add(line);c.userData.line=line;
  c.userData.fingers=[];c.userData.tip=new THREE.Vector3();
  c.addEventListener('connected',e=>{c.userData.source=e.data;const left=e.data.handedness==='left'||e.data.handedness!=='right'&&i===0;if(c.userData.glove?.left!==left){c.userData.glove?.root.removeFromParent();c.userData.glove=createGlove(left,game.save.glove);grip.add(c.userData.glove.root);}});
  c.addEventListener('disconnected',()=>{palms.delete(c);heavy.release(c);if(petRewards.owner===c){petSocial.cancel();petRewards.cancel();}if(petCorner.owner===c)petCorner.cancel();petHandling.release(c);if(wardGame.owner===c)wardGame.cancel();toolsOnCounter.release(c);if(powderGame.owner===c)powderGame.cancel();if(heldBy===c)resetParcel();c.userData.source=null;});
  c.addEventListener('selectstart',()=>{pointerSource=c;controllerRay(c);if(!settingsBoard.open&&petCorner.begin(c,ray,null,true)){pulse(c);return;}if(!settingsBoard.open&&wardGame.active&&!game.paused&&wardGame.begin(c,ray)){pulse(c);return;}const hit=ray.intersectObjects(worldTargets)[0];if(hit){invoke(hit.object.userData.run);pulse(c);}});
  c.addEventListener('selectend',()=>{petCorner.release(c);controllerRay(c);wardGame.move(c,ray);wardGame.end(c);});
  c.addEventListener('squeezestart',()=>{controllerRay(c);if(settingsBoard.open){const hit=ray.intersectObjects(worldTargets)[0];if(hit){invoke(hit.object.userData.run);pulse(c);}return;}if(petRewards.begin(c,ray,grip)){pulse(c);return;}if(petCorner.begin(c,ray,grip)){pulse(c);return;}if(petHandling.grab(c,ray,grip)){pulse(c);return;}if(palmDown(c,grip)){buzz(.5,90,c);return;}if(powderGame.active&&!game.paused){controllerRay(c);grip.getWorldPosition(pos);if(powderGame.grab(c,ray,pos))pulse(c);return;}if(room.visible&&note.root.visible){grip.getWorldPosition(pos);if(note.near(pos)||note.waiting&&ray.intersectObjects(note.targets)[0]){note.grab(grip);pulse(c);return;}}if(!room.visible||game.puzzle&&game.boss&&game.puzzle.type!=='monster')return;grip.getWorldPosition(pos);if(game.puzzle?.type==='monster'&&!game.paused){if(mimicGame.ready&&(pos.distanceTo(mimicGame.root.position)<.46||ray.intersectObjects(mimicGame.targets)[0])){invoke(()=>act(0));pulse(c);}return;}const canHold=game.phase==='shift'&&!game.paused&&!game.puzzle&&!toolsOnCounter.busy&&parcel.visible&&heldBy!==c,aimed=canHold?ray.intersectObject(parcel,true)[0]:null;
   // Whatever is nearer along the ray wins, so a parcel in front of a tool is never skipped.
   let took=false;invoke(()=>{took=toolsOnCounter.grab(c,ray,pos,grip,aimed?.distance);});if(took){pulse(c);if(toolsOnCounter.holding(c))ambience.grip();return;}
   if(canHold&&(aimed||pressDistance(pos)<.16)){if(game.parcel.heavy){heavy.grab(c,grip);ambience.groan(1);pulse(c);return;}ambience.rustle();heldBy=c;grip.attach(parcel);parcel.position.set(0,.04,-.17);pulse(c);}});
  c.addEventListener('squeezeend',()=>{note.release(grip);palms.delete(c);heavy.release(c);petRewards.release(c);petCorner.release(c);petHandling.release(c);if(powderGame.owner===c){if(game.paused)powderGame.cancel();else powderGame.release(c);return;}if(toolsOnCounter.release(c))return;if(heldBy===c)dropParcel();});
}
// Close enough to reach the parcel, the tools and the bottle without walking.
const STAND=.45;
function recenter(){if(toolsOnCounter.busy)return;petSocial.cancel();petRewards.cancel();petCorner.cancel();petHandling.cancel();powderGame.cancel();wardGame.cancel();if(!renderer.xr.isPresenting){game.message='Recenter is available while wearing a VR headset.';return;}const head=camera;head.getWorldPosition(pos);head.getWorldDirection(direction);rig.worldToLocal(pos);const yaw=Math.atan2(-direction.x,-direction.z);rig.rotation.y-=yaw;pos.applyQuaternion(rig.quaternion);rig.position.set(-pos.x,1.65+settings.height*.05-pos.y,STAND-pos.z);rig.updateMatrixWorld(true);resetParcel();}
const vr=$('vr');
async function checkVR(){if(!isSecureContext){vr.textContent='VR needs HTTPS';return;}if(!navigator.xr){vr.textContent='VR needs a headset';return;}try{const supported=await navigator.xr.isSessionSupported('immersive-vr');vr.disabled=!supported;vr.textContent=supported?'Enter VR':'VR not available';}catch{vr.textContent='VR unavailable';}}
// Keep the headset smooth: ask for a rate the shop can hold, and if it still stutters, soften the picture for next time.
let pace=null;
function steadySpeed(session){pace={session,frames:0,start:0,slow:0,wait:8000};try{const rates=[...(session.supportedFrameRates||[])].filter(r=>r<=(settings.picture<1?90:72));if(rates.length)session.updateTargetFrameRate?.(Math.max(...rates))?.catch?.(()=>{});}catch{}}
function keepPace(ms){if(!pace||!renderer.xr.isPresenting)return;if(pace.session.visibilityState&&pace.session.visibilityState!=='visible'){pace.start=0;return;}if(!pace.start){pace.start=ms+pace.wait;pace.frames=0;pace.wait=0;return;}if(ms<pace.start)return;pace.frames++;const span=ms-pace.start;if(span<5000)return;const rate=pace.frames/span*1000,aim=pace.session.frameRate||72;pace.slow=rate<aim*.8?pace.slow+1:0;pace.start=ms;pace.frames=0;
 if(pace.slow>=3){pace=null;if(settings.picture>.8){settings.picture=settings.picture>1?1:.8;keepSettings(settings);if(game.phase!=='shift')game.message='The picture will be a little softer next time you enter VR, to keep it smooth. You can change this in Settings.';}}}
vr.onclick=async()=>{try{const current=renderer.xr.getSession();if(current){await current.end();return;}if(!sound&&soundWanted()!=='off')setSound(soundWanted(),false);const session=await navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor']});await renderer.xr.setSession(session);vr.textContent='Exit VR';rig.position.set(0,settings.height*.05,STAND);rig.rotation.set(0,0,0);steadySpeed(session);session.addEventListener('visibilitychange',()=>{ambience.mute(session.visibilityState!=='visible'||document.hidden);if(session.visibilityState!=='visible'&&game.phase==='shift'){game.paused=true;resetParcel();sync(true);}});}catch(e){$('error').hidden=false;$('error').textContent='Could not enter VR: '+e.message;}};
renderer.xr.addEventListener('sessionend',()=>{ambience.mute(document.hidden);petSocial.cancel();petRewards.cancel();petCorner.cancel();petHandling.cancel();powderGame.cancel();wardGame.cancel();rig.position.set(0,0,0);rig.rotation.set(0,0,0);camera.position.set(0,2.05,3.1);camera.lookAt(0,1.35,-1.5);resetParcel();if(game.phase==='shift')game.paused=true;vr.textContent='Enter VR';sync(true);resize();});
window.addEventListener('blur',()=>{petSocial.cancel();petRewards.cancel();petCorner.cancel();petHandling.cancel();});
document.addEventListener('visibilitychange',()=>{ambience.mute(document.hidden);if(document.hidden){petSocial.cancel();petRewards.cancel();petCorner.cancel();petHandling.cancel();}if(document.hidden&&game.phase==='shift'){game.paused=true;resetParcel();sync(true);}});
// Everything below never moves, so it is combined once. This is most of the headset's work saved.
const mara=figures.custodian;delete figures.custodian;backRoom.root.add(mara.root);mara.root.position.set(.02,0,-2.35);mara.root.rotation.y=0;let backRoomAge=0;
const mergedCounts=[mergeStatic(room,{skip:[doorHinge,...Object.values(figures).map(f=>f.root),waitingParcels,shopStatus,shopControls,toolsOnCounter.root,deskFeedback.root,weather.root,plank.root,titleSign,speech.root]}),mergeStatic(doorHinge,{skip:[visitor.root]}),mergeStatic(shopStatus),mergeStatic(backRoom.root,{skip:[...backRoom.targets,...backRoom.moving,mara.root,ledger.root,custodianBook.root,hourglass.root,gloveLine.root,settingsPlate,letters.root,letters.sheet,postcard,dailyBoard]}),mergeStatic(ledger.root)];
for(const f of [...Object.values(figures),mara])mergeJoints(f.root,{glow:.035});
function resize(){const r=$('world').getBoundingClientRect();camera.aspect=r.width/r.height;camera.updateProjectionMatrix();renderer.setSize(r.width,r.height);}
window.addEventListener('resize',resize);resize();checkVR();sync(true);installDeveloperMode();
// Ears follow the headset; parcels rustle as fast as they are turned; music follows the danger.
const ear=new THREE.Vector3(),facing=new THREE.Vector3(),skyward=new THREE.Vector3(),headTurn=new THREE.Quaternion(),lastTurn=new THREE.Quaternion(),thisTurn=new THREE.Quaternion();
function hear(dt){
 const head=camera;head.getWorldPosition(ear);head.getWorldQuaternion(headTurn);ambience.listen(ear,facing.set(0,0,-1).applyQuaternion(headTurn),skyward.set(0,1,0).applyQuaternion(headTurn));
 parcel.getWorldQuaternion(thisTurn);if((heldBy||drag)&&dt>0)ambience.turn(lastTurn.angleTo(thisTurn)/Math.max(dt,.008));lastTurn.copy(thisTurn);
 const p=game.parcel,lost=p?1-(p.patience-1)/Math.max(1,game.maxPatience-1):0;ambience.setTension(game.phase!=='shift'?0:Math.max(lost,game.puzzle?.type==='monster'?.8:0,game.boss?(game.boss.state==='over'?0:.72+.28*game.boss.rage):0,game.time<=30?.7:0));
}
ambience.onThunder=()=>{if(room.visible)weather.flash?.();};
// Special nights: the room itself changes, slowly.
const fairy=new THREE.Group();room.add(fairy);
{const colors=['#ffcf8a','#ffb38a','#f6e3a8','#d8b6ff'],wire=[];for(let i=0;i<=40;i++){const f=i/40;wire.push(new THREE.Vector3(1.30+f*1.9,2.78-.16*Math.abs(Math.sin(f*Math.PI*3)),-3.02+f*.55));}
 const cord=new THREE.Line(new THREE.BufferGeometry().setFromPoints(wire),new THREE.LineBasicMaterial({color:'#1f2a2a'}));cord.raycast=()=>{};fairy.add(cord);
 const bulbs=new THREE.InstancedMesh(new THREE.SphereGeometry(.026,8,6),new THREE.MeshBasicMaterial(),20),m=new THREE.Matrix4();bulbs.raycast=()=>{};for(let i=0;i<20;i++){m.makeTranslation(...wire[i*2+1].clone().add(new THREE.Vector3(0,-.035,0)).toArray());bulbs.setMatrixAt(i,m);bulbs.setColorAt(i,new THREE.Color(colors[i%4]));}fairy.add(bulbs);fairy.userData.bulbs=bulbs;}
const growth=createShopGrowth();room.add(growth.root);applySettings();
let hadPower=1,howl=12;const moonTint=new THREE.Color('#8fa6e8'),plainTint=new THREE.Color('#737ba6');
function nightMood(dt){
 if(!room.visible)return;fairy.visible=game.save.lights&&game.power>0;growth.show(game.save,game.stars);growth.update(elapsed,0,game.power);ambience.gramophone(game.save.gramophone);
 if(game.power!==hadPower){hadPower=game.power;if(game.phase==='shift'){if(!game.lesson&&!game.visitorLeft&&(!game.boss||game.boss.state==='fight'))ambience.blackout(!hadPower);if(!game.boss&&!game.lesson&&!game.visited)game.message=hadPower?'The lights are back.':'The power is out! '+(game.hasLantern?'The lantern still works.':'Your eyes will adjust.');lastUI='';}}
 const moon=game.phase==='shift'&&game.night==='moon',dark=game.power?1:.62,step=Math.min(1,dt*1.5);hemi.intensity+=(.65*dark*(moon?1.25:1)-hemi.intensity)*step;hemi.color.lerp(moon?moonTint:plainTint,step);
 if(moon&&!game.paused){howl-=dt;if(howl<=0){howl=28+Math.random()*30;ambience.howl();}}
}
let previous=0,uiClock=0,warmed=false,rung=false;
renderer.setAnimationLoop(ms=>{
  const dt=previous?Math.min((ms-previous)/1000,1):0;previous=ms;keepPace(ms);
  if(!game.paused)elapsed+=dt;
  if(resetUntil&&performance.now()>resetUntil){resetUntil=0;paintReset();}petHandling.update(dt);
  const before=game.phase;if(!toolsOnCounter.busy&&!mimicGame.busy&&!echoGame.busy)game.tick(dt);if(before==='shift'&&game.phase==='summary'){save();sync(true);}
  uiClock+=dt;if(uiClock>.2){uiClock=0;sync();}
  if(game.puzzle?.type==='monster'){const needle=document.querySelector('.needle');if(needle){needle.style.left=`${timing()*100}%`;const z=game.latch,a=z.from*100,b=z.to*100;needle.parentElement.style.background=`linear-gradient(to right,#243942 ${a}%,#79966a ${a}%,#79966a ${b}%,#243942 ${b}%)`;}writeStatus();}
  if(parcelBuilder&&!warmed&&(game.phase!=='shift'||game.delivery))warmed=!parcelBuilder.warm(renderer);
  if(deskFeedback.update(Math.min(dt,.05),{active:game.phase==='shift'&&!!game.parcel&&!game.puzzle,paused:game.paused||!room.visible,power:game.power})){ambience.heartbeat();if(heldBy)buzz(.28,70,heldBy);}
  senses.update(Math.min(dt,.05),{spec:game.parcel,active:game.phase==='shift'&&!game.paused&&!game.puzzle&&!toolsOnCounter.busy});
  nightMood(dt);drawSlip();feelHandling(dt);bossMood(Math.min(dt,.05));
  {const lit=toolsOnCounter.lit,level=lit.on&&room.visible?1:0;uvLight.power.value+=(level-uvLight.power.value)*Math.min(1,dt*10);uvLight.time.value+=dt;violet.intensity=uvLight.power.value*2.6;uvLight.wide.value=game.save.lens?1:0;violet.angle=game.save.lens?.60:.42;if(lit.on){uvLight.lantern.value.copy(lit.position);uvLight.aim.value.copy(lit.direction);violet.position.copy(lit.position);violet.target.position.copy(lit.position).add(lit.direction);violet.target.updateMatrixWorld();}}
  if(game.phase==='shift'&&!game.paused&&game.time<=30&&!rung){rung=true;ambience.bell();}if(game.phase!=='shift'||game.time>31)rung=false;
  hear(dt);ambience.update(dt,{late:game.phase==='shift'&&game.time<=30,paused:game.paused||document.hidden,hasPet:game.petAwakened&&game.pet.awakeningSeen});if(room.visible&&!document.hidden&&!game.paused)weather.update(dt);
  animateDelivery();updateWatch(Math.min(dt,.1));speech.update(dt,camera.getWorldPosition(eyeAt));if(!game.paused)visitor.update(Math.min(dt,.1));
  if(backRoom.root.visible){backRoom.update(elapsed);custodianBook.show(game.save.book,parcelBuilder);custodianBook.update(dt);hourglass.update(elapsed,game.endlessOpen);gloveLine.update(dt,elapsed,game.save,performance.now()<gloveArmedUntil?gloveArmed:'');letters.update(elapsed,game.save);paintDaily();postcard.visible=game.save.ending==='sent';mara.root.visible=game.save.ending==='home';if(mara.root.visible)mara.animate(elapsed,{wave:Math.max(0,1-backRoomAge/3.5)});backRoomAge+=dt;}else backRoomAge=0;
  if(sanctuaryMode){outdoorSanctuary.update(elapsed);petCorner.update(Math.min(dt,.05));petRewards.update(Math.min(dt,.05));petSocial.update(Math.min(dt,.05));}
  if(sanctuaryMode){
    const step=Math.min(dt,.05);
    if(game.petAwakened&&!game.pet.awakeningSeen&&mawhoundStatus==='ready'){
      if(revealTime<0){revealTime=0;mawhoundRoot.visible=true;mawhoundController.setAutonomous(false);mawhoundController.play('Happy greeting');}
      revealTime+=step;const revealDone=renderSigilAwakening(sigil,mawhoundController,elapsed,revealTime);
      if(revealDone){game.pet.awakeningSeen=true;sigil.root.visible=true;sigil.setAwakened(true);sigil.setPieces(game.sigilPieces);sigil.update(elapsed);mawhoundRoot.scale.setScalar(1);mawhoundController.setAutonomous(true);petSocial.requestGreeting();game.message=game.pet.name+' has awakened. Your companion is home.';save();updatePetBadge();sync(true);}
    }else sigil.update(elapsed);
    if(game.petAwakened)mawhoundController?.update(step,{camera:camera,needs:game.pet.needs});
  }
  moveHands(Math.min(dt,.05));teach(Math.min(dt,.05));
  const toolHover=renderer.xr.isPresenting?[]:[mouseTool];if(lessonTool)toolHover.push(lessonTool);
  if(renderer.xr.isPresenting){for(const c of controllers){
    if(c.userData.source){powderGame.moveGrip(c,c.userData.grip);c.userData.grip.getWorldPosition(pos);if(sanctuaryMode&&!petHandling.busy)petCorner.touch(pos,c);pos.copy(c.userData.tip);const target=settingsBoard.open?settingsBoard.touch(pos):backRoom.root.visible?letters.open?letters.touch(pos):(letters.touch(pos)||backRoom.touch(pos)||custodianBook.touch(pos)||hourglass.touch(pos)||gloveLine.touch(pos)):sanctuaryMode?outdoorSanctuary.touch(pos):room.visible?(echoGame.touch(pos)||(game.paused?null:lineup.touch(pos))||toolsOnCounter.touch(pos)):null;const close=!!target||room.visible&&pressDistance(pos)<.12;if(target)toolHover.push(target);if(target&&target!==c.userData.lastTouch){if(target.userData.toolKey){if(!toolsOnCounter.holding(c))buzz(.08,20,c);}else{invoke(target.userData.run);pulse(c);}}c.userData.lastTouch=target;}
    controllerRay(c);if(sanctuaryMode){petRewards.move(c,ray);petCorner.move(c,ray);}if(!game.paused)wardGame.move(c,ray);const hit=ray.intersectObjects(worldTargets)[0];if(hit)toolHover.push(hit.object);c.userData.line.visible=heldBy!==c&&!palms.has(c)&&!heavy.holding(c)&&!toolsOnCounter.holding(c);{const beam=c.userData.line.material;beam.opacity+=((close?0:hit?.9:.38)-beam.opacity)*Math.min(1,dt*12);}c.userData.line.scale.z=hit?hit.distance:2.5;c.userData.line.material.color.set(hit?'#a8e6ad':'#dfc88b');}}
  if(!game.paused){needlePhase+=Math.min(dt,.05)*(game.puzzle?.type==='monster'?game.latch:latchZone(0,game.save.shift)).speed;echoGame.update(Math.min(dt,.05));mimicGame.update(Math.min(dt,.05),timing());powderGame.update(Math.min(dt,.05));wardGame.update(Math.min(dt,.05));}
  actionBoard.scale.lerp(new THREE.Vector3(1,1,1),1-Math.exp(-dt*12));settingsBoard.hovering(toolHover);toolsOnCounter.setHover(toolHover);speedReadout.update(dt,settings.speed,renderer.info.render);titleSign.visible=game.phase==='lobby'&&!settingsBoard.open;ambience.setTheme(game.phase==='lobby'||letters.open);toolsOnCounter.update(Math.min(dt,.05));
  renderer.render(scene,camera);
});
window.addEventListener('error',e=>{if(e.message){$('error').hidden=false;$('error').textContent='Something went wrong: '+e.message;}});



