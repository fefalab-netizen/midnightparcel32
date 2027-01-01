import {cleanPetName} from './pet-keepsakes.js?v=0.37.0';
import {createPowderRecipe,POWDERS} from './powder-rules.js?v=0.37.0';
import {CATALOGUE,PRICES,SHOP_KEYS,BENCH_TIP,TEA_SECONDS,starsFor,SKILLS} from './shop-catalogue.js?v=0.37.0';
import {LESSON,lessonParcel} from './first-night.js?v=0.37.0';
import {GLOVE_KEYS} from './glove-list.js?v=0.37.0';
import {DAILY,dayLabel} from './daily.js?v=0.37.0';
import {ASIDES,asideFor} from './story.js?v=0.37.0';
import {freshBook,validBook,meet,settle,PAGE_PAY} from './collection.js?v=0.37.0';
import {SHAPES,makeDecks,styleFits,decoyStage,LANTERN_SHIFT,SENSE_SHIFT} from './parcel-layout.js?v=0.37.0';
export const TYPES = ['safe', 'curse', 'monster', 'demon', 'chibi'];
export const DELIVERY_TIME=3.2, VISIT_TIME=7.2;
// Ordinary categories retain their relative weights; paw parcels use the shift schedule below.
export function parcelType(roll){return roll<43/96?'safe':roll<64/96?'curse':roll<82/96?'monster':'demon';}
export const CLUES = { safe: 'Ordinary postage. Lookalike marks are harmless.', curse: 'A postmark with one unbroken spiral. Separate rings are harmless.', monster: 'Tape torn by exactly three claws. Two or four are harmless.', demon: 'An inspector stamp whose eye has a pupil. An empty eye is harmless.', chibi: 'A muddy paw with four toes. Three toes are harmless.' };
export const NAMES={safe:'an ordinary parcel',curse:'a curse',monster:'a monster',demon:'a demon',chibi:'a sigil fragment'};
// Every wrong tool costs one point of calm and part of the fee. At zero the parcel bursts.
export const PATIENCE=3, BASE_PAY=10, PIP_COST=4, PENALTY=15, STREAK_STEP=2, STREAK_CAP=10, HIDDEN_BONUS=4;
export const payFor=lost=>Math.max(0,BASE_PAY-PIP_COST*lost);
export const streakBonus=streak=>Math.min(STREAK_CAP,Math.max(0,streak-1)*STREAK_STEP);
export {PRICES,CATALOGUE,starsFor,SKILLS};
export const SHIFT_LENGTH=300;
// The endless night: a short clock that every parcel tops up, a little less each time.
export const ENDLESS={time:100,cap:150,gain:31,least:9,fade:2,slip:15,pay:4,boss:15,bossPay:20,bossTime:45,level:6};
// Every other shift from the fifth is a special night.
export const NIGHTS={
 moon:{name:'Full moon',note:'Monsters are restless, and each one pays 5 extra coins.'},
 blackout:{name:'Blackout',note:'The power will fail twice, and hidden ink is everywhere, at double pay. Keep the lantern close.'},
 rush:{name:'Holiday rush',note:'Every customer brings three parcels, and streak bonuses are half as big again.'}
};
export const nightFor=shift=>shift<5||shift%2===0?null:['moon','blackout','rush'][((shift-5)/2)%3];
// Who walks in tells you what is coming. Each kind is introduced on its own shift.
export const CUSTOMERS={
 regular:{name:'A customer',from:1,lines:['“Evening.”','“Just these, please.”','“Mind the corners.”','“Cold out there tonight.”']},
 hurried:{name:'The hurried one',from:3,trait:'express',lines:['“Quick, quick! It can’t wait!”','“The train leaves any minute!”','“Is it done? Is it done yet?”']},
 collector:{name:'The collector',from:6,trait:'fragile',lines:['“Gently. Older than both of us.”','“Slow hands, if you would.”','“One crack and I shall know.”']},
 hooded:{name:'The hooded one',from:8,trait:'double',lines:['“…two… voices… inside…”','“…it is not alone in there…”','“…you will need both hands…”']},
 small:{name:'The small one',from:4,lines:['“It’s from my gran. I think.”','“I carried it all by myself!”','“Do you live here?”']}
};
export const TRAITS={express:{label:'EXPRESS',pay:8,seconds:38,hint:'Finish it in time, with no mistakes, for 8 extra coins.'},fragile:{label:'FRAGILE',pay:6,hint:'Turn it slowly. Rough handling snuffs a candle.'},double:{label:'DOUBLE TROUBLE',pay:8,hint:'Two real marks. Treat both, in any order.'}};
// Every fifth shift ends with a boss. The shop clock stops while it is on the desk.
export const BOSS_TIME=90,BOSS_ARRIVE=5.2,BOSS_PAY=60;
export const BOSS_ORDER=['nesting','choir','unsent'];
export const bossFor=shift=>shift>0&&shift%5===0?BOSS_ORDER[(shift/5-1)%3]:null;
// fuse: seconds of stirring before something bad happens. hold: it only stirs while nobody holds it. dark: the lamp dies.
export const BOSSES={
 nesting:{name:'The Nesting Box',opens:['','ANOTHER INSIDE','ONE MORE INSIDE'],won:'The last box is empty, and quiet.',stages:[
  {size:1.5,style:'crate',tint:'#dfcfdc',fuse:34,sense:'growl',say:'Too big for one hand. Turn it with both, and watch the marks: they crawl when they are out of sight.'},
  {size:1.12,style:'leather',tint:'#d9b6c8',fuse:9,hold:true,sense:'pulse',say:'Another box, and it is angry. Keep a hand on it, even while you treat it.'},
  {size:.84,style:'card',tint:'#dccbe4',fuse:30,dark:true,sense:'frost',say:'The smallest box. It hates the light. Find its mark with the lantern.'}]},
 choir:{name:'The Choir',opens:['','SECOND VERSE','LAST VERSE'],won:'The last note fades, and nobody is singing.',stages:[
  {size:1.25,fuse:55,say:'Every mark on it is false. It is singing: turn the singing side towards you, then ring the bell.'},
  {size:1.25,fuse:48,wander:17,say:'The voice moves now. Follow it, face it, and ring the bell.'},
  {size:1.25,fuse:48,wander:19,dark:true,say:'Two voices in the dark. One is sour and sad. Ring the bell for the sweet one.'}]},
 unsent:{name:'The Thing That Wasn’t Sent',opens:['','WHICH ONE IS IT?','IT SHOWS ITSELF'],won:'It folds itself flat, like something that was never sent.',stages:[
  {size:1,fuse:21,say:'It is copying your other parcels. Find its mark and treat it before it changes again.'},
  {size:1,fuse:16,say:'It is hiding among copies. Two are only parcels. One is breathing. Touch it.'},
  {size:1.15,fuse:28,dark:true,say:'No more hiding. Find its hidden mark. It will change in your hands, so keep treating it.'}]}
};
// The last parcel, from shift 20, until it has been opened. Its last box is not a fight.
export const LAST_SHIFT=20;
BOSSES.last={name:'The Last Parcel',opens:['','SOMEBODY IS KNOCKING FROM INSIDE','LISTEN'],won:'The string comes loose by itself.',stages:[
 {size:1.45,style:'crate',tint:'#d8d2dc',fuse:34,sense:'pulse',say:'Three knocks, from inside. It is the parcel from the high shelf. Turn it with both hands.'},
 {size:1.12,style:'leather',tint:'#cfc0b0',fuse:9,hold:true,sense:'pulse',say:'It wants to open too soon. Hold it steady while you work.'},
 {size:.9,style:'card',tint:'#fff3da',fuse:1e9,say:'There is nothing to cure. Somebody small is humming. Stamp it, and Mara goes on to where she should have been sent. Ring the bell, and she comes home.'}]};
export const ENDING_PAY=150;
export const NESTING=BOSSES.nesting;
// One small optional goal a night, from shift 2. Missing it costs nothing.
export const GOAL_PAY=15;
const GOALS=[
 {text:'Handle 6 parcels with no mistakes',need:6,read:g=>g.clean},
 {text:'Reach a clean streak of 5',need:5,read:g=>g.bestStreak},
 {text:'Rescue a sigil fragment',need:1,read:g=>g.fragmentsEarned},
 {text:'Treat 5 troubled parcels',need:5,read:g=>g.treated},
 {text:'Find 2 real marks in hidden ink',need:2,read:g=>g.hiddenFound,from:4},
 {text:'Get a perfect treatment',need:1,read:g=>g.perfects}
];
export function goalFor(shift){if(shift<2)return null;const open=GOALS.filter(g=>shift>=(g.from||2));return open[(shift*5+1)%open.length];}
// New ward outlines join the first three from shift 4.
export const wardShapes=shift=>['triangle','star','square',...(shift>=4?['diamond','hourglass','crown']:[])];
export const MOON_BONUS=5, PERFECT_BONUS=3;
// The mimic starts easy. From shift 3 each latch is quicker, narrower and somewhere else on the dial.
export function latchZone(step,shift){if(shift<3)return {from:.35,to:.65,speed:2.6};const half=[.14,.12,shift>=6?.09:.105][step]??.12,at=[.5,.34,.68][(step+shift)%3];return {from:at-half,to:at+half,speed:2.6+step*.45+Math.min(.6,(shift-3)*.08)};}
// A tune never repeats one note throughout, and grows to four notes from shift 6.
export function echoTune(shift,rng,length=0){const n=length||(shift>=6?4:3),tune=Array.from({length:n},()=>Math.floor(rng()*3));if(tune.every(v=>v===tune[0]))tune[1]=(tune[0]+1)%3;return tune;}
export function mawhound(level=1,needs=[55,55,55,55,55]){return {name:'Mawhound',level,needs};}
export function random(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const SIGIL_PARTS=5;
export function pawSchedule(shift){return shift%3===0?[100]:[45,155];}
export const PETS=[{id:'imp',name:'Cardboard Imp'},{id:'otty',name:'Otty'},{id:'mawhound',name:'Mawhound'}];
function petRecord(spec){return {...spec,level:1,needs:[55,55,55,55,55],sigilFragments:0,awakeningSeen:false,careMask:0,careVisits:0,careShift:0,careKnown:0,rewardSeen:1,artwork:null,nickname:'',memories:[],paintings:[]};}
export function freshSave(){return {version:7,mawhoundRewardUnlocked:false,selectedPet:'imp',shift:1,money:0,pets:PETS.map(petRecord),...Object.fromEntries(SHOP_KEYS.map(k=>[k,false])),trophies:Object.fromEntries(BOSS_ORDER.map(k=>[k,false])),best:0,bestStreak:0,endlessBest:0,endlessRuns:0,daily:{day:0,best:0,record:0,days:0},book:freshBook(),lesson:'',ending:'',letters:0,said:[],glove:'cream',gloves:[]};}
// Mawhound answers once both other companions are awake. Older saves that already fed his sigil keep him.
export function mawhoundEarned(save){const of=id=>save.pets.find(p=>p.id===id)?.sigilFragments||0;return (of('imp')>=SIGIL_PARTS&&of('otty')>=SIGIL_PARTS)||of('mawhound')>0;}
export function validateSave(raw){
 if(!raw||![1,2,3,4,5,6,7].includes(raw.version)||!Number.isInteger(raw.shift)||raw.shift<1||raw.shift>100000||!Number.isFinite(raw.money)||raw.money<0||raw.money>1e9||!Array.isArray(raw.pets)||raw.pets.length>1000)throw Error('Invalid save');
 const value=freshSave();Object.assign(value,{shift:raw.shift,money:raw.money,best:Number.isFinite(raw.best)?Math.max(0,raw.best):0,...Object.fromEntries(SHOP_KEYS.map(k=>[k,raw[k]===true])),trophies:Object.fromEntries(BOSS_ORDER.map(k=>[k,raw.trophies?.[k]===true])),bestStreak:Number.isSafeInteger(raw.bestStreak)?Math.max(0,raw.bestStreak):0});
 for(const k of ['endlessBest','endlessRuns'])value[k]=Number.isSafeInteger(raw[k])?Math.max(0,Math.min(1e6,raw[k])):0;{const n=k=>Number.isSafeInteger(raw.daily?.[k])?Math.max(0,Math.min(99999999,raw.daily[k])):0;value.daily={day:n('day'),best:n('best'),record:n('record'),days:n('days')};}value.ending=['sent','home'].includes(raw.ending)?raw.ending:'';value.letters=Number.isSafeInteger(raw.letters)?Math.max(0,Math.min(99,raw.letters)):0;value.said=Array.isArray(raw.said)?[...new Set(raw.said.filter(n=>Number.isInteger(n)&&n>=0&&n<ASIDES.length))]:[];value.lesson=['done','skipped'].includes(raw.lesson)?raw.lesson:raw.shift>1||raw.money>0?'skipped':'';value.gloves=Array.isArray(raw.gloves)?[...new Set(raw.gloves.filter(k=>GLOVE_KEYS.includes(k)))]:[];value.glove=GLOVE_KEYS.includes(raw.glove)?raw.glove:'cream';value.book=validBook(raw.book);for(const k of BOSS_ORDER)if(value.trophies[k])meet(value.book,'bosses',k);
 for(const pet of value.pets){
  const old=raw.version>=4?raw.pets.find(p=>p?.id===pet.id):pet.id==='mawhound'?raw.pets[0]:null;
  if(!old)continue;
  const legacyLevel=raw.version===1?1+raw.pets.length:(Number.isSafeInteger(old.level)?Math.max(1,old.level):1);
  const fragments=raw.version>=4?old.sigilFragments:raw.version===3?raw.sigilFragments:legacyLevel-1;
  pet.sigilFragments=Number.isSafeInteger(fragments)?Math.max(0,Math.min(1e6,fragments)):0;
  pet.level=Math.max(1,Math.floor(pet.sigilFragments/SIGIL_PARTS));
  pet.awakeningSeen=pet.sigilFragments>=SIGIL_PARTS&&(raw.version>=4?old.awakeningSeen:raw.awakeningSeen)===true;
  pet.nickname=cleanPetName(old.nickname);if(pet.nickname)pet.name=pet.nickname;
  pet.memories=Array.isArray(old.memories)?old.memories.filter(m=>m&&typeof m.key==='string'&&/^[a-z0-9-]{1,32}$/.test(m.key)&&typeof m.title==='string'&&Number.isSafeInteger(m.shift)&&m.shift>0).slice(-20).map(m=>({key:m.key,title:m.title.slice(0,80),shift:Math.min(raw.shift,m.shift)})):[];
  pet.paintings=Array.isArray(old.paintings)?old.paintings.filter(a=>a&&typeof a.image==='string'&&a.image.length<500000&&/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(a.image)&&Number.isSafeInteger(a.shift)&&a.shift>0).slice(-4).map(a=>({image:a.image,shift:Math.min(raw.shift,a.shift)})):[];
  pet.careMask=Number.isInteger(old.careMask)?old.careMask&7:0;
  pet.careKnown=Number.isInteger(old.careKnown)?old.careKnown&31:0;
  pet.careVisits=Number.isInteger(old.careVisits)?Math.max(0,Math.min(2,old.careVisits)):0;
  pet.careShift=Number.isInteger(old.careShift)?Math.max(0,Math.min(raw.shift,old.careShift)):0;
  pet.rewardSeen=Number.isInteger(old.rewardSeen)?Math.max(1,Math.min(pet.level,old.rewardSeen)):1;
  pet.artwork=typeof old.artwork==='string'&&old.artwork.length<500000&&/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(old.artwork)?old.artwork:null;
  if(pet.artwork&&!pet.paintings.length)pet.paintings.push({image:pet.artwork,shift:raw.shift});
  pet.needs=Array.from({length:5},(_,i)=>Math.round(Math.max(0,Math.min(100,Number(old.needs?.[i])||0))));
 }
 value.mawhoundRewardUnlocked=(raw.version>=5&&raw.mawhoundRewardUnlocked===true)||mawhoundEarned(value);
 value.selectedPet=raw.version>=4&&PETS.some(p=>p.id===raw.selectedPet)?raw.selectedPet:'imp';if(value.selectedPet==='mawhound'&&!value.mawhoundRewardUnlocked)value.selectedPet='otty';return value;
}
const pickOther=(list,not,rng)=>{const rest=list.filter(x=>x!==not);return rest[Math.floor(rng()*rest.length)];};
export class Game {
  realSave=null;daily=false;
  constructor(save = freshSave()) { this.save = validateSave(save); this.phase = 'lobby'; this.paused = false; this.message = 'The midnight delivery is here. Your first shift awaits.'; this.time = 300; this.serial = 0; this.parcel = null; this.puzzle = null; this.devParcelType = 'random'; this.devBatchSize = 0; }
  get pet(){return this.save.pets.find(p=>p.id===this.save.selectedPet);}
  get availablePets(){return this.save.pets.filter(p=>p.id!=='mawhound'||this.save.mawhoundRewardUnlocked);}
  selectPet(id){if(!['lobby','sanctuary','backroom','summary'].includes(this.phase)||!this.availablePets.some(p=>p.id===id))return false;this.save.selectedPet=id;this.message=this.pet.name+' sigil selected. Rescued fragments now restore this companion.';return true;}
  // --- The first night. The clock waits, tools cannot hurt, and each step moves on only when it has been done.
  get step(){return this.lesson?LESSON[this.lesson.step]:null;}
  // What the note says now: one line from the old custodian, and one thing to do.
  get note(){const s=this.step;if(!s)return null;return this.puzzle&&s.then?s.then:s;}
  startLesson(){
    if(!['lobby','backroom','summary'].includes(this.phase))return false;const again=!!this.save.lesson;this.start();
    Object.assign(this,{lesson:{step:0,wait:0,again},delivery:null,parcel:null,batchRemaining:0,night:null,goal:null,boss:null});this.message='The shop is dark. There is a note on the desk.';return true;
  }
  lessonNext(pause=1.5){
    const l=this.lesson;l.step++;this.puzzle=null;const s=this.step;
    if(s.keep){this.emit('lessonStep');this.message=s.say;return;}
    this.parcel=null;l.wait=s.type?pause:5;this.message=s.say;this.emit('lessonStep');
  }
  lessonTick(dt){const l=this.lesson;if(l.wait<=0)return;l.wait-=Math.max(0,dt);if(l.wait>0)return;if(!this.step.type){this.endLesson(true);return;}this.parcel=lessonParcel(l.step,PATIENCE);this.emit('arrived',{count:1});}
  readNote(){if(this.lesson?.step===0){this.emit('noteTaken');this.lessonNext(2.2);return true;}return false;}
  lessonTurned(){if(this.step?.expect==='turn'&&this.parcel)this.lessonNext();}
  lessonTool(type){
    const s=this.step;if(s.expect==='wrong'&&type!==this.parcel.type){this.parcel.patience--;this.emit('upset',{patience:this.parcel.patience});this.lessonNext();return false;}
    if(s.expect===type){this.parcel.confirmed=true;this.openPuzzle(type);this.emit('lessonStep');return true;}
    this.message=s.expect==='wrong'?'That is the right one. Try a wrong one, just this once.':s.expect==='turn'?'Not yet. Turn it round first.':`Not that one. ${s.say}`;return false;
  }
  lessonSolved(){this.emit('solved',{coins:0,text:'GOOD',streak:0,type:this.parcel.type,clean:true});this.lessonNext();}
  // Finishing your very first one opens the door for real. Replays go back to the back room.
  endLesson(done){
    const again=this.lesson.again;this.lesson=null;this.parcel=this.puzzle=this.delivery=null;if(!this.save.lesson||done)this.save.lesson=done?'done':'skipped';if(done)this.deed('first');this.phase=again?'backroom':'lobby';this.results=null;
    if(!again)this.start();else this.message='The note folds itself up again.';this.emit('lessonOver',{done});
  }
  // --- Deeds are written in the book the moment they happen.
  deed(id){if(!meet(this.save.book,'deeds',id))return false;this.emit('deed',{id});return true;}
  // --- Tonight's challenge: the same parcels for everyone that day, no shop upgrades, one score.
  get dailyOpen(){return this.save.shift>4;}
  startDaily(day){
    if(!this.dailyOpen||!['lobby','sanctuary','summary','backroom'].includes(this.phase))return false;
    const real=this.save;this.realSave=real;this.save=Object.assign(freshSave(),{shift:DAILY.level,lesson:'done',ending:'sent',said:ASIDES.map((_,i)=>i),book:real.book,glove:real.glove,gloves:real.gloves,trophies:real.trophies});
    this.dailyDay=day;const mode=this.nextMode;this.nextMode='normal';this.start();this.nextMode=mode;this.message=`Tonight’s challenge, ${dayLabel(day)}. Everyone gets these parcels. Your shop upgrades stay in the cupboard.`;return true;
  }
  points(n){if(this.daily)this.score=Math.max(0,this.score+n);}
  closeDaily(){
    const s=this.realSave,d=s.daily,first=d.day!==this.dailyDay,best=first?this.score:Math.max(d.best,this.score),record=this.score>d.record,coins=first&&this.correct?DAILY.pay:0;
    if(this.score>=1000)this.deed('daily');this.save=s;this.realSave=null;s.daily={day:this.dailyDay,best,record:Math.max(d.record,this.score),days:d.days+(first?1:0)};s.money+=coins;const pages=this.settleBook();
    this.phase='summary';this.paused=false;this.parcel=this.puzzle=this.delivery=this.boss=null;this.batchRemaining=0;this.daily=false;
    this.results={daily:true,day:this.dailyDay,score:this.score,best,record,title:`${this.score} points`,shift:s.shift,handled:this.correct+this.wrong,correct:this.correct,wrong:this.wrong,bursts:this.bursts,clean:this.clean,bestStreak:this.bestStreak,earned:coins,boss:null,pages,money:s.money,bossNext:!!bossFor(s.shift)};
    this.message=`${this.score} points tonight.${record?' Your best ever!':first?'':` Your best today is ${best}.`}${coins?` +${coins} coins for turning up.`:''}`;
  }
  // --- Somebody at the door, once, early on. The clock waits until they have gone.
  get visitorDue(){const s=this.save.shift;return !this.visited&&!this.endless&&!this.daily&&!this.lesson&&this.mode!=='cozy'&&(s===2||s>6&&s%6===1)&&this.shiftLength-this.time>(s===2?95:150)&&!!this.parcel&&!this.puzzle&&!this.boss;}
  // The endless night opens once the first boss night is behind you.
  get endlessOpen(){return this.save.shift>5;}
  startEndless(){if(!this.endlessOpen||!['lobby','sanctuary','summary','backroom'].includes(this.phase))return false;this.start(true);return true;}
  // How hard things are now: the shift number, or how deep into an endless night you are.
  get level(){return this.lesson?1:this.endless?Math.min(40,ENDLESS.level+Math.floor(this.correct/4)):this.save.shift;}
  get endlessGain(){return Math.max(ENDLESS.least,ENDLESS.gain-Math.floor(this.correct/ENDLESS.fade));}
  start(endless=false) {
    if (!['lobby', 'sanctuary', 'summary', 'backroom'].includes(this.phase)) return;
    this.endless=endless===true;if(this.endless)this.save.endlessRuns++;this.bossAt=ENDLESS.boss;this.mode=this.nextMode||'normal';this.lesson=null;this.daily=!!this.realSave;this.score=0;this.visited=false;this.visitorLeft=0;this.rng = random(this.save.shift * 9127+(this.endless?this.save.endlessRuns*7717:0)); this.phase = 'shift'; this.paused = false; this.time = this.endless?ENDLESS.time+(this.save.clock?15:0):this.shiftLength; this.teaLeft=0;this.asides=0;this.teaUsed=false;this.stoveUsed=false;this.batchClean=true; this.serial = 0; this.correct = 0; this.wrong = 0; this.earned = 0; this.fragmentsEarned = 0; this.pawOpportunities=0; this.puzzle = null;
    this.night=this.endless?null:nightFor(this.save.shift);this.goal=this.endless||this.daily?null:goalFor(this.save.shift);this.goalDone=false;this.treated=0;this.hiddenFound=0;this.perfects=0;this.helperLeft=this.helperMax;this.streak=0;this.bestStreak=0;this.bursts=0;this.clean=0;this.bonusEarned=0;this.results=null;if(this.daily)this.rng=random(this.dailyDay);this.decks=makeDecks(()=>this.rng());this.boss=null;this.bossMet=false;this.bossResult=null;
    this.parcel=null;this.batchRemaining=0;this.delivery=null;this.visit=0;this.beginDelivery();
  }
  emit(kind,detail={}){this.onEvent?.(kind,detail);}
  get hasLantern(){return this.level>=LANTERN_SHIFT;}
  get shiftLength(){return SHIFT_LENGTH+(this.save.clock?30:0)+(this.mode==='cozy'?60:0);}
  get stars(){return starsFor(this.save);}
  // An awakened companion helps once a shift, once more with the treat jar, and once more from level 4.
  get helperMax(){return !this.lesson&&this.petAwakened&&this.pet.awakeningSeen?1+(this.save.treats?1:0)+(this.petLevel>=4?1:0):0;}
  get skill(){return SKILLS[this.pet.id];}
  callCompanion(){return this[this.skill.verb]();}
  ready(){if(this.phase!=='shift'||this.paused||!this.parcel||this.puzzle)return false;if(!this.helperLeft){this.message=`${this.pet.name} is resting until the next shift.`;return false;}return true;}
  relight(){
    if(!this.ready())return;const p=this.parcel;if(p.patience>=this.maxPatience){this.message=`Every candle is already lit. ${this.pet.name} will wait.`;return;}
    this.helperLeft--;p.patience++;if(this.boss)this.boss.calm=p.patience;this.message=`${this.pet.name} breathes on a cold wick, and it catches. ${p.patience} calm.`;this.emit('relit');return true;
  }
  howl(){
    if(!this.ready())return;const p=this.parcel;if(p.choice){this.message=`${this.pet.name} sits down beside the box and waits.`;return;}if(p.howled){this.message='There is nothing left to scare off this one.';return;}
    if(p.lineup){this.message=`${this.pet.name} growls at all three. That will not help here.`;return;}
    this.helperLeft--;p.howled=true;p.sour=null;this.message=`${this.pet.name} howls. Every lookalike lets go of the parcel. Whatever is left is real.`;this.emit('howled');return true;
  }
  // Tea: once a shift the clock waits. Not while a boss is here, when it has already stopped.
  tea(){if(this.phase!=='shift'||this.paused||!this.save.tea||this.teaUsed||this.boss||this.lesson)return false;this.teaUsed=true;this.teaLeft=TEA_SECONDS;this.message=`The kettle sings. The clock waits ${TEA_SECONDS} seconds.`;this.emit('tea');return true;}
  // The stove keeps one last candle alight, once a shift.
  spared(p){if(p.patience<=0&&this.mode==='cozy'){p.patience=1;if(this.boss)this.boss.calm=1;this.message='The last candle only flickers. On a cozy night it never goes out.';this.emit('spared');return true;}if(p.patience>0||!this.save.stove||this.stoveUsed)return false;this.stoveUsed=true;p.patience=1;if(this.boss)this.boss.calm=1;this.message='The last candle gutters, and the stove’s warmth keeps it lit. That was the only time tonight.';this.emit('spared');return true;}
  // 1 = lights on. The power fails twice on a blackout night, and always returns.
  get power(){if(this.phase==='shift'&&this.visitorLeft>.5)return 0;if(this.lesson)return this.lesson.step===0?0:1;if(this.phase==='shift'&&this.boss)return (this.boss.state==='coming'&&this.boss.elapsed>BOSS_ARRIVE-1.2)||(this.boss.state==='fight'&&this.bossStage.dark)?0:1;return this.phase==='shift'&&this.night==='blackout'&&((this.time<255&&this.time>165)||(this.time<110&&this.time>45))?0:1;}
  get goalProgress(){return this.goal?Math.min(this.goal.need,this.goal.read(this)):0;}
  checkGoal(){if(this.goal&&!this.goalDone&&this.goal.read(this)>=this.goal.need){this.goalDone=true;this.earned+=GOAL_PAY;this.emit('goal',{coins:GOAL_PAY});return true;}return false;}
  sniff(){
    if(this.phase!=='shift'||this.paused||!this.parcel||this.puzzle)return;
    if(this.parcel.sniffed){this.message=`${this.pet.name} already had a good sniff of this one.`;return;}
    if(!this.ready())return;
    if(this.parcel.lineup){this.helperLeft--;this.message=`${this.pet.name} backs away from the ${['left','middle','right'][this.parcel.odd]} one.`;this.emit('sniffed',{trouble:true});return true;}
    this.helperLeft--;this.parcel.sniffed=true;const trouble=this.parcel.type!=='safe',hidden=trouble&&this.parcel.hidden;
    this.message=trouble?`${this.pet.name} backs away from it. ${this.petLevel>=3?`It smells of ${NAMES[this.parcel.type]}`:'Something is wrong with this parcel'}${hidden?', and the mark is hidden':''}.`:`${this.pet.name} yawns. This is an ordinary parcel.`;
    this.emit('sniffed',{trouble});return trouble;
  }
  // Cozy, normal or nightmare. A change waits for the next shift.
  get maxPatience(){return PATIENCE+(this.save.charm?1:0)+(this.mode==='cozy'?2:this.mode==='nightmare'?-1:0);}
  // What the wallet will hold if the shift ended now.
  get wallet(){return this.phase==='shift'?Math.max(0,this.save.money+(this.earned||0)):this.save.money;}
  pickCustomer(){
    const shift=this.level,known=Object.keys(CUSTOMERS).filter(k=>k!=='regular'&&shift>=CUSTOMERS[k].from),roll=this.rng(),which=this.rng(),visit=this.visit+1;
    const debut=known.find(k=>CUSTOMERS[k].from===shift);if(debut&&visit===2)return debut;
    if(visit===1||!known.length||roll<.42)return 'regular';return known[Math.floor(which*known.length)];
  }
  // The last parcel waits for the first boss night from shift 20 on, and keeps coming back until it is settled.
  get tonightsBoss(){const k=bossFor(this.save.shift);return k&&this.save.shift>=LAST_SHIFT&&!this.save.ending?'last':k;}
  get bossDue(){if(this.lesson)return false;if(this.endless)return !this.bossMet&&this.correct>=this.bossAt;return !!bossFor(this.save.shift)&&!this.bossMet&&this.time<=BOSS_TIME;}
  get bossLevel(){return this.endless?Math.min(5,Math.max(1,Math.round(this.bossAt/ENDLESS.boss))):Math.min(5,Math.max(1,Math.floor(this.save.shift/5)));}
  get bossStage(){return this.boss?BOSSES[this.boss.kind].stages[this.boss.stage]:null;}
  startBoss(kind=this.endless?BOSS_ORDER[Math.floor(this.rng()*3)]:this.tonightsBoss||'nesting'){
    this.bossMet=true;this.puzzle=null;this.parcel=null;this.delivery=null;this.batchRemaining=0;
    const any=['curse','monster','demon'],pick=a=>a[Math.floor(this.rng()*a.length)];
    this.boss={kind,state:'coming',elapsed:0,stage:0,rage:0,rest:0,held:false,facing:false,wander:0,changes:0,round:0,calm:this.maxPatience,types:[pick(any),pick(['curse','demon']),pick(any)]};
    this.message='The rest of the pile can wait. Something heavy is knocking.';this.emit('bossComing');
  }
  bossBox(stage){
    const b=this.boss,s=BOSSES[b.kind].stages[stage];b.stage=stage;b.rage=0;b.rest=stage?3.5:5;b.wander=s.wander||0;b.changes=0;
    const base={boss:true,bossStage:stage,id:`boss-${this.save.shift}-${this.endless?this.save.endlessRuns+'e'+this.bossAt:''}-${b.kind}-${stage}`,type:b.types[stage],trait:null,second:null,expressLeft:0,hidden:!!s.dark,sense:s.sense||null,size:s.size,stage:3,form:0,patience:b.calm,confirmed:false};
    if(b.kind==='last'&&stage===2)this.parcel={...base,type:'safe',layoutAs:'safe',stage:0,hidden:false,shape:0,style:s.style,tint:s.tint,choice:true};
    else if(b.kind==='nesting'||b.kind==='last')this.parcel={...base,shape:0,style:s.style,tint:s.tint,small:[.74,.86,1][stage],extra:stage===0?3:1,seam:true,heavy:stage===0,crawl:0};
    else if(b.kind==='choir'){this.parcel={...base,type:'chibi',hidden:false,layoutAs:'safe',shape:9,style:'card',tint:['#cdb9df','#b7c3e2','#d9b3bf'][stage],extra:2,small:.9,windows:true,voice:null,sour:null};this.moveVoice(true);}
    else{this.parcel={...base,...this.copyOf()};if(stage===1)this.lineUp();if(stage===2)b.chain=[this.parcel.type,...['curse','monster','demon'].filter(t=>t!==this.parcel.type)].slice(0,this.bossLevel>=4?3:2);}
    this.message=s.say;
  }
  // The Thing borrows the shape and wrapping of ordinary parcels.
  copyOf(){const shape=this.decks.shape.draw(),style=this.decks.style.draw(k=>styleFits(shape,k));return {shape,style};}
  lineUp(){const p=this.parcel;p.lineup=[0,1,2].map(i=>({id:`${p.id}-${this.boss.round}-${this.boss.changes}-${i}`,type:'safe',stage:1,hidden:false,...this.copyOf()}));p.odd=Math.floor(this.rng()*3);}
  // Pointing out the one that is not a parcel.
  pick(i){
    const b=this.boss,p=this.parcel;if(this.phase!=='shift'||this.paused||!p?.lineup||b?.state!=='fight'||b.rest>2.2||!Number.isInteger(i)||i<0||i>2)return;
    if(i!==p.odd){b.changes++;this.upset();if(this.parcel===p){this.lineUp();this.message=`That one is only a parcel. They shuffle. ${p.patience} calm left.`;this.emit('shuffled');}return false;}
    if(b.round<(this.bossLevel>=4?1:0)){b.round++;b.rage=0;this.lineUp();this.message='Found it, and it bolts. Once more.';this.emit('shuffled');return true;}
    this.bossTreated();return true;
  }
  moveVoice(quiet=false){
    const p=this.parcel,sides=['front','back','left','right'],rest=sides.filter(s=>s!==p.voice&&(!quiet||s!=='front'));p.voice=rest[Math.floor(this.rng()*rest.length)];
    p.sour=this.boss.stage===2?pickOther(sides,p.voice,this.rng):null;if(!quiet)this.emit('voice');
  }
  // Marks only ever move while the real one is out of sight, and it tires after a few times.
  crawl(){const p=this.parcel;if(!this.boss||this.boss.state!=='fight'||!p?.heavy||this.puzzle||this.paused||p.crawl>=3+this.bossLevel)return false;p.crawl++;this.emit('crawl');return true;}
  bossTick(dt){
    const b=this.boss,s=this.bossStage;dt=Math.max(0,dt);b.elapsed+=dt;
    if(b.state==='coming'){if(b.elapsed>=BOSS_ARRIVE){b.state='fight';this.bossBox(0);this.emit('bossArrived');}return;}
    if(b.state==='over'){b.rest-=dt;if(b.rest<=0){if(this.endless){this.boss=null;this.bossMet=false;this.bossAt=this.correct+ENDLESS.boss;this.beginDelivery();}else this.close();}return;}
    if(b.rest>0){b.rest-=dt;return;}
    if(this.parcel?.choice)return;
    if(!s.hold&&this.puzzle)return;
    if(s.wander){b.wander-=dt;if(b.wander<=0){b.wander=s.wander;this.moveVoice();}}
    const fuse=s.fuse*(this.save.straps?1.25:1)*(this.mode==='cozy'?1.7:this.mode==='nightmare'?.8:1)/(1+.17*(this.bossLevel-1));
    b.rage=Math.max(0,b.rage+(s.hold&&b.held?-dt/2.2:dt/fuse));
    if(b.rage>=1)this.bossStirs();
  }
  bossStirs(){
    const b=this.boss,p=this.parcel,s=this.bossStage;b.rage=0;
    if(b.kind==='unsent'&&b.stage===0){
      b.changes++;b.rest=1;const types=['curse','monster','demon'].filter(t=>t!==p.type);Object.assign(p,this.copyOf(),{type:types[Math.floor(this.rng()*2)],form:p.form+1});this.emit('changed');
      if(b.changes<=2){this.message='It changed! New shape, new wrapping, new mark.';return;}
    }
    b.rest=Math.max(b.rest,3);p.patience--;b.calm=p.patience;this.streak=0;if(this.spared(p))return;
    if(p.patience<=0){this.bossEscape();return;}
    if(p.lineup){b.changes++;this.lineUp();this.emit('shuffled');}
    this.message=(s.hold?'It nearly got open! Hold it down.':'It lurches, and a candle goes out. Hurry.')+` ${p.patience} calm left.`;this.emit('upset',{patience:p.patience,boss:true});
  }
  bossTreated(){
    const b=this.boss,p=this.parcel,stage=b.stage,def=BOSSES[b.kind];
    if(b.chain?.length>1&&stage===2){b.chain.shift();p.type=b.chain[0];Object.assign(p,this.copyOf(),{form:p.form+1});this.treated++;this.openPuzzle(p.type);this.message='It changed in your hands! '+this.message;this.emit('changed');return;}
    this.treated++;if(p.hidden)this.hiddenFound++;this.puzzle=null;b.calm=p.patience;
    if(stage<2){b.calm=Math.min(this.maxPatience,b.calm+1);this.bossBox(stage+1);this.checkGoal();this.emit('bossOpen',{stage:stage+1,text:def.opens[stage+1]});return;}
    const coins=this.endless?ENDLESS.bossPay:BOSS_PAY+10*(this.bossLevel-1)+10*b.calm,first=!this.save.trophies[b.kind];
    this.correct++;this.earned+=coins;this.save.trophies[b.kind]=true;meet(this.save.book,'bosses',b.kind);if(this.endless)this.addTime(ENDLESS.bossTime);this.bossResult='won';this.bossKind=b.kind;this.parcel=null;b.state='over';b.rest=5.5;this.checkGoal();
    this.message=`${def.won} +${coins} coins.${this.endless?` +${ENDLESS.bossTime} seconds.`:''}${first?' You keep a piece of it: look in the sanctuary.':''}`;this.emit('bossWon',{coins,first});
  }
  addTime(s){this.time=Math.max(0,Math.min(ENDLESS.cap,this.time+s));}
  // The end of Mara's story. Both endings are kind, and the shop goes on afterwards.
  settleEnding(kind){
    const first=!this.save.ending;this.save.ending=kind;this.treated++;this.correct++;const coins=first?ENDING_PAY:BOSS_PAY;this.earned+=coins;this.bossResult='won';this.bossKind='last';this.puzzle=null;this.parcel=null;this.boss.state='over';this.boss.rest=8;
    this.message=kind==='sent'?'The stamp comes down softly. The box is light, and then it is not there. Somewhere, a door opens onto sunlight.':'The bell rings all the way down. The string slips, the lid lifts, and somebody laughs. “Oh, you kept the kettle.”';this.emit('ending',{kind,coins});this.deed('mara');
  }
  bossEscape(){
    const lost=this.endless?0:this.bonusEarned;this.wrong++;this.earned-=lost;this.bonusEarned=0;this.bossResult='escaped';this.bossKind=this.boss.kind;this.puzzle=null;this.parcel=null;this.boss.state='over';this.boss.rest=5.5;
    this.message=`It is out of the door and gone.${lost&&!this.endless?` Tonight’s streak bonus went with it: −${lost} coins.`:''} ${this.endless?` −${ENDLESS.slip} seconds.`:' It will be back another night.'}`;if(this.endless)this.addTime(-ENDLESS.slip);this.emit('bossLost');
  }
  // Mostly small talk. Now and then, something about Mara, and each of those only once.
  lineFor(kind){
    const who=CUSTOMERS[kind]||CUSTOMERS.regular,i=this.endless||this.lesson?-1:asideFor(kind,this.save.shift,this.save.said);
    if(i>=0&&(this.asides??0)<2){this.asides=(this.asides??0)+1;this.save.said.push(i);return ASIDES[i][2];}
    return who.lines[(this.visit+this.save.shift)%who.lines.length];
  }
  beginDelivery(){if(this.bossDue){this.startBoss();return;}if(this.daily)this.rng=random(this.dailyDay*2003+this.visit);const customer=this.pickCustomer(),count=Number.isInteger(this.devBatchSize)&&this.devBatchSize>=1&&this.devBatchSize<=3?this.devBatchSize:this.night==='rush'?3:1+Math.floor(this.rng()*3);this.delivery={customer,id:++this.visit,elapsed:0,count,arrived:false,line:this.lineFor(customer)};meet(this.save.book,'customers',customer);this.message=this.endless&&this.visit===1?`The endless night. ${Math.ceil(this.time)} seconds on the clock, and every parcel earns more. See how long you last.`:this.visit===1&&this.night?`${NIGHTS[this.night].name}. ${NIGHTS[this.night].note}${bossFor(this.save.shift)?' And something heavy is coming last.':''}`:this.visit===1&&!this.endless&&bossFor(this.save.shift)?'Something heavy is on tonight’s list. It comes last.':this.visit===1&&!this.endless&&this.save.shift===LANTERN_SHIFT?'New on the desk: a UV lantern. Some marks are now written in hidden ink. Shine it over every side.':this.visit===1&&!this.endless&&this.save.shift===SENSE_SHIFT?'Tonight, listen closely. A growl, a chill or a heartbeat means something is wrong inside.':'The door is opening. A customer has a delivery for you.';}
  createParcel(){
    if(this.daily)this.rng=random(this.dailyDay*1009+this.serial);
    const roll=this.rng();
    const introductory=this.level===1&&this.save.lesson!=='done'&&this.serial<4;
    const due=this.endless||this.daily?undefined:pawSchedule(this.save.shift)[this.pawOpportunities];
    let type=introductory?TYPES[this.serial]:parcelType(roll);
    if(!introductory&&this.night==='moon'&&type!=='monster'&&this.rng()<.22)type='monster';
    if(!introductory&&due!==undefined&&this.shiftLength-this.time>=due){type='chibi';this.pawOpportunities++;}
    if((this.endless||this.daily)&&roll>.93)type='chibi';
    if(['safe','curse','monster','demon','chibi'].includes(this.devParcelType))type=this.devParcelType;
    this.decks??=makeDecks(this.rng);
    const shape=this.decks.shape.draw(),style=this.decks.style.draw(k=>styleFits(shape,k)),stage=decoyStage(this.level,this.serial);
    // Hidden ink starts with the lantern. Senses only ever come from afflicted parcels.
    const hidden=this.level>=LANTERN_SHIFT&&this.rng()<(this.night==='blackout'?.7:.36),sensed=this.rng()<.45,sense=['growl','frost','pulse'][Math.floor(this.rng()*3)];
    this.serial++;
    // The batch's first parcel always carries its customer's trouble; the rest sometimes do.
    const traitRoll=this.rng(),otherRoll=this.rng(),wants=this.batchTrait&&(this.batchFirst||traitRoll<.4)?this.batchTrait:null;let trait=wants,second=null;
    if(wants==='double'){if(!this.batchFirst||type==='chibi'||this.devParcelType!=='random')trait=null;else{const kinds=['curse','monster','demon'];if(type==='safe')type=kinds[Math.floor(traitRoll*3)];const rest=kinds.filter(k=>k!==type);second=rest[Math.floor(otherRoll*2)];}}
    this.batchFirst=false;
    return {trait,second,expressLeft:trait==='express'?TRAITS.express.seconds:0,hidden,sense:type!=='safe'&&this.level>=SENSE_SHIFT&&sensed?sense:null,id:`${this.endless?`${this.save.endlessRuns}E`:this.save.shift}-${this.serial}`,type,shape,style,stage,patience:this.maxPatience,confirmed:false};
  }
  next() {
    this.puzzle = null;
    if(this.bossDue){this.batchRemaining=0;this.parcel=null;if(!this.delivery)this.startBoss();return;}
    if(this.batchRemaining>0){this.batchRemaining--;this.parcel=this.createParcel();}
    else{this.parcel=null;if(!this.delivery)this.beginDelivery();}
  }
  // Rough handling of a fragile parcel. It can cost calm, but never the last candle.
  jostle(){
    const p=this.parcel;if(this.phase!=='shift'||this.paused||!p||this.puzzle||p.trait!=='fragile'||p.patience<=1)return false;
    p.patience--;this.streak=0;this.message=`Careful, it is fragile! ${p.patience} calm left, and a smaller fee.`;this.emit('upset',{patience:p.patience,jostled:true});return true;
  }
  spend(dt){if(this.boss||this.lesson)return;if(this.teaLeft>0&&dt<=1){this.teaLeft=Math.max(0,this.teaLeft-Math.max(0,dt));return;}if(this.parcel?.expressLeft>0)this.parcel.expressLeft=Math.max(0,this.parcel.expressLeft-Math.max(0,dt));this.time=Math.max(0,this.time-Math.max(0,dt));if(!this.time){if(this.bossDue&&!this.endless)this.startBoss();else this.close();}}
  tick(dt) {
    if(this.phase!=='shift'||this.paused)return;
    if(this.lesson){this.lessonTick(dt);return;}
    if(this.visitorLeft>0){this.visitorLeft=Math.max(0,this.visitorLeft-Math.max(0,dt));if(!this.visitorLeft)this.message='Nobody there. There is a hand print on the glass, on the inside.';return;}
    if(this.visitorDue){this.visited=true;this.visitorLeft=4.6;this.message='Somebody is at the door.';this.emit('visitor');return;}
    if(this.boss){this.bossTick(dt);return;}
    this.spend(dt);if(this.phase!=='shift'||this.boss)return;
    if(this.delivery){const d=this.delivery;d.elapsed+=Math.max(0,dt);
      if(!d.arrived&&d.elapsed>=DELIVERY_TIME){d.arrived=true;this.batchRemaining=d.count;this.batchTrait=CUSTOMERS[d.customer]?.trait||null;this.batchFirst=true;this.batchClean=true;this.next();this.emit('arrived',{count:d.count});const who=CUSTOMERS[d.customer]||CUSTOMERS.regular,trait=TRAITS[this.parcel?.trait];
        this.message=`${who.name}: ${d.line} ${d.count} parcel${d.count===1?'':'s'}.${trait?' '+trait.hint:''}`;}
      if(d.elapsed>=VISIT_TIME){this.delivery=null;if(!this.parcel)this.beginDelivery();}
    }
  }
  test(type) {
    if (this.phase !== 'shift' || this.paused || !this.parcel || this.puzzle || !TYPES.includes(type) || type === 'safe') return;
    if(this.lesson)return this.lessonTool(type);
    this.spend(this.save.upgrade ? 3 : 6); if (this.phase !== 'shift' || !this.parcel) return;
    if(this.parcel.choice){if(type==='chibi'){this.settleEnding('home');return false;}this.message='There is nothing to cure. Stamp it to send her on, or ring the bell to call her home.';return;}
    if(this.parcel.lineup){this.message='Tools will not help yet. Touch the one that is breathing.';return;}
    if(this.boss?.kind==='choir'&&type==='chibi'&&!this.boss.facing){this.upset();if(this.parcel&&this.parcel.patience>0)this.message=`It was singing from another side. Turn the voice towards you. ${this.parcel.patience} calm left.`;return false;}
    if(this.parcel.second===type){this.parcel.marks??={type:this.parcel.type,second:this.parcel.second};this.parcel.second=this.parcel.type;this.parcel.type=type;}
    if (type !== this.parcel.type) { this.upset(); return false; }
    this.parcel.confirmed = true;
    this.openPuzzle(type);return true;
  }
  openPuzzle(type){
    const last=this.parcel.boss&&this.boss.stage===2,hard=this.level+(last?4:0),verse=this.boss?.kind==='choir'?3+this.boss.stage+(this.bossLevel>=4?1:0):0;
    const sequence = type === 'curse' ? [0, 1, 2] : type === 'demon' ? [2, 1, 0] : type === 'chibi' ? echoTune(hard,this.rng,verse) : [0, 0, 0];
    this.puzzle = type==='curse'?createPowderRecipe(hard,this.rng):type==='demon'?{type,step:0,shape:last?['hourglass','crown','star'][Math.floor(this.rng()*3)]:wardShapes(this.level)[Math.floor(this.rng()*wardShapes(this.level).length)]}:{ type, step: 0, sequence };
    this.message = { curse: 'Match the color splat. Hold a powder, move it over the parcel, and release to pour.', monster: 'MONSTER confirmed. Close three latches while the needle is in the center zone.', demon: 'DEMON confirmed. Hold and trace the glowing spell in front of the parcel, starting at the gold light.', chibi: 'SIGIL FRAGMENT confirmed. It is singing. Listen, then touch the paws in the same order.' }[type];
    if(verse)this.message='It lets you hear the whole verse. Listen, then sing it back.';
  }
  upset(){
    const p=this.parcel;p.patience=Math.max(0,(p.patience??this.maxPatience)-1);this.streak=0;this.batchClean=false;if(this.spared(p))return;
    if(p.boss){this.boss.calm=p.patience;if(p.patience===0){this.bossEscape();return;}}
    if(p.patience===0){this.burst();return;}
    this.message=p.patience===1?'The parcel is about to burst. One more mistake will do it.':`Wrong tool. The parcel shudders. ${p.patience} calm left, and a smaller fee.`;
    this.emit('upset',{patience:p.patience});
  }
  burst(){
    const type=this.parcel.type;this.bursts++;this.wrong++;this.streak=0;this.points(-50);if(this.endless){this.emit('burst',{text:`−${ENDLESS.slip}s`,type});this.parcel=null;this.spend(ENDLESS.slip);if(this.phase!=='shift')return;}else{this.earned-=PENALTY;this.emit('burst',{coins:-PENALTY,type});}this.next();
    this.message=`The parcel burst! It held ${NAMES[type]}. −${this.endless?ENDLESS.slip+' seconds':PENALTY+' coins'}.`;
  }
  ensurePuzzle(){
    const p=this.puzzle;if(!p)return;
    if(p.type==='demon'&&!wardShapes(99).includes(p.shape))p.shape='triangle';
    if(p.type==='curse'){
      const validCounts=v=>Array.isArray(v)&&v.length===4&&v.every(n=>Number.isInteger(n)&&n>=0);
      if(!validCounts(p.recipe)||!validCounts(p.mixed)||!Number.isInteger(p.doses)||p.doses<1||p.doses>3||typeof p.target!=='string'||p.recipe.reduce((a,b)=>a+b,0)!==p.doses||p.mixed.reduce((a,b)=>a+b,0)!==p.step||p.step>=p.doses){
        this.puzzle=createPowderRecipe(this.save.shift,this.rng);this.message='Match the color splat. Hold a powder, move over the parcel, and release to pour.';
      }
    }
  }
  pourPowder(index){
    this.ensurePuzzle();
    if(this.phase!=='shift'||this.paused||this.puzzle?.type!=='curse'||!Number.isInteger(index)||index<0||index>3)return;
    const p=this.puzzle,name=POWDERS[index].name;
    if(p.mixed[index]>=p.recipe[index]){
      p.feedback=p.recipe[index]===0?name+' is not part of this recipe.':name+' is already complete. Choose another color.';
      p.feedbackTone='wrong';this.message=p.feedback+' Your correct powders are kept.';return false;
    }
    p.mixed[index]++;p.step++;p.feedbackTone='correct';p.feedback='Correct: '+name+'! '+p.step+' / '+p.doses+' powders matched.';
    if(p.step===p.doses){this.resolve(true);return true;}
    this.message=p.feedback+' Add another color to finish the mixture.';return true;
  }
  resetPowder(){if(this.phase==='shift'&&!this.paused&&this.puzzle?.type==='curse'){this.puzzle.mixed=[0,0,0,0];this.puzzle.step=0;this.puzzle.feedback='Mix cleared. Try a color to check it.';this.puzzle.feedbackTone='neutral';this.message=this.puzzle.feedback;}}

  completeWard(puzzle){if(this.phase!=='shift'||this.paused||this.puzzle!==puzzle||puzzle?.type!=='demon')return false;this.resolve(true);return true;}
  act(index, inZone = false, perfect = false) {
    if (this.phase !== 'shift' || this.paused || !this.puzzle || ['curse','demon'].includes(this.puzzle.type)) return;
    const p = this.puzzle;
    if (index !== p.sequence[p.step] || (p.type === 'monster' && !inZone)) { if(p.type==='chibi')p.step=0;p.slipped=true;if(this.boss?.kind==='choir'){this.parcel.patience--;this.boss.calm=this.parcel.patience;if(!this.spared(this.parcel)&&this.parcel.patience<=0){this.bossEscape();return false;}this.emit('upset',{patience:this.parcel.patience,boss:true});}this.spend(4); if (this.phase === 'shift') this.message = p.type==='chibi'?'Not quite the tune. Listen once more.':'The latch slipped. Four seconds lost; try it again.'; return false; }
    p.step++;if(perfect)p.perfect=(p.perfect||0)+1;
    if (p.step === p.sequence.length) this.resolve(true);
    else this.message = p.type==='chibi'?`Yes. ${p.step} of ${p.sequence.length} notes.`:`${perfect?'Perfect! ':'Latched. '}${p.step} of 3 closed.`;
    return true;
  }
  // How the latch dial behaves now. The last box of a boss is quicker and narrower.
  get latch(){let z=latchZone(this.puzzle?.step??0,this.level);if(this.save.straps){const c=(z.from+z.to)/2,h=(z.to-z.from)*.56;z={from:c-h,to:c+h,speed:z.speed*.93};}if(this.mode==='cozy'||this.mode==='nightmare'){const cozy=this.mode==='cozy',c=(z.from+z.to)/2,h=(z.to-z.from)/2*(cozy?1.3:.88);z={from:Math.max(.02,c-h),to:Math.min(.98,c+h),speed:z.speed*(cozy?.85:1.12)};}if(!this.parcel?.boss||this.boss?.stage!==2)return z;const c=(z.from+z.to)/2,h=(z.to-z.from)/2*.85;return {from:c-h,to:c+h,speed:z.speed*1.12};}
  ship() { if (this.phase === 'shift' && !this.paused && this.parcel && !this.puzzle) if(this.lesson){const s=this.step;if(s.expect==='stamp')this.lessonSolved();else this.message=s.expect==='turn'?'Not yet. Turn it round first.':`Not the stamp. ${s.say}`;}else if(this.parcel.choice)this.settleEnding('sent');else if(this.parcel.lineup)this.message='Touch the one that is breathing.';else if(this.parcel.boss){this.upset();if(this.parcel)this.message=`It will not be posted. ${this.parcel.patience} calm left.`;}else this.resolve(this.parcel.type === 'safe'); }
  get petLevel(){return Math.max(1,Math.floor(this.fragmentTotal/SIGIL_PARTS));}
  get fragmentTotal(){return this.pet.sigilFragments+(this.phase==='shift'?(this.fragmentsEarned||0):0);}
  get sigilPieces(){if(!this.pet.awakeningSeen&&this.fragmentTotal>=SIGIL_PARTS)return SIGIL_PARTS;const n=this.fragmentTotal%SIGIL_PARTS;return n===0&&this.phase==='shift'&&this.fragmentsEarned>0?SIGIL_PARTS:n;}
  get petAwakened(){return this.pet.sigilFragments>=SIGIL_PARTS;}
  resolve(ok) {
    if(!this.parcel)return;if(this.lesson){if(ok)this.lessonSolved();return;}if(ok&&this.parcel.boss){this.bossTreated();return;}
    const type=this.parcel.type;
    if(ok&&this.parcel.second){
      const p=this.parcel,marks=p.marks||{type:p.type,second:p.second};
      this.treated++;if(p.hidden&&marks.type===type)this.hiddenFound++;this.puzzle=null;
      this.parcel={...p,type:p.second,second:null,marks,cleared:type,confirmed:false};
      this.message='One is gone. Something else is still inside. Find the second mark.';this.emit('half',{type});return;
    }
    if (ok) {
      const lost=this.maxPatience-(this.parcel.patience??this.maxPatience),clean=lost===0;
      if(clean){this.streak++;this.clean++;this.bestStreak=Math.max(this.bestStreak,this.streak);}
      const secret=clean&&this.parcel.hidden&&type!=='safe'?HIDDEN_BONUS*(this.night==='blackout'?2:1):0,bonus=clean?Math.floor(streakBonus(this.streak)*(this.night==='rush'?1.5:1)):0,moon=this.night==='moon'&&type==='monster'?MOON_BONUS:0,trait=clean&&this.parcel.trait&&(this.parcel.trait!=='express'||this.parcel.expressLeft>0)?TRAITS[this.parcel.trait].pay:0,mastery=(type==='monster'&&this.puzzle?.perfect===3)||(type==='chibi'&&this.puzzle&&this.puzzle.step===this.puzzle.sequence?.length&&!this.puzzle.slipped)?PERFECT_BONUS:0,tips=clean?this.stars+(this.save.press?2:0):0,bench=this.save.bench&&clean&&this.batchClean&&!this.batchRemaining?BENCH_TIP:0,gain=this.endless?this.endlessGain+(clean?2:0)+(type==='chibi'?8:0)+(trait?4:0):0,coins=this.endless?ENDLESS.pay:Math.round((payFor(lost)+bonus+secret+moon+mastery+trait+tips+bench)*(this.mode==='nightmare'?1.5:1));
      if(gain)this.addTime(gain);meet(this.save.book,'shapes',SHAPES[this.parcel.shape].name);meet(this.save.book,'wraps',this.parcel.style);if(type!=='safe')meet(this.save.book,'marks',type);
      if(!clean)this.batchClean=false;
      this.correct++;this.earned+=coins;if(!this.endless)this.bonusEarned+=bonus;this.points(clean?100+10*Math.min(10,this.streak-1)+(this.parcel.hidden&&type!=='safe'?40:0)+(trait?50:0)+(mastery?30:0):40);if(this.streak>=10)this.deed('streak');
      if(type==='chibi'&&!this.endless)this.fragmentsEarned++;if(type!=='safe')this.treated++;if(type!=='safe'&&this.parcel.hidden)this.hiddenFound++;if(mastery)this.perfects++;if(this.perfects>=3)this.deed('artist');if(this.hiddenFound>=4)this.deed('ink');
      const paid=`+${coins} coin${coins===1?'':'s'}${bonus?` (streak ×${this.streak})`:''}${secret?`, with +${secret} for hidden ink`:''}${moon?`, with +${moon} for the full moon`:''}${mastery?`, with +${mastery} for a perfect treatment`:''}${trait?`, with +${trait} for ${{express:'speed',fragile:'gentle hands',double:'double trouble'}[this.parcel.trait]}`:''}${bench?`, and +${bench} from the bench for a clean delivery`:''}.`;
      if(this.endless)this.message=`${{safe:'Safely on its way.',curse:'The curse is lifted.',monster:'The monster is latched in.',demon:'The ward holds.',chibi:'The fragment sings you a little more time.'}[type]} +${gain} seconds. ${this.correct} done.`;
      else this.message=type!=='chibi'?`${{safe:'Safely on its way.',curse:'The curse is lifted.',monster:'The monster is latched in.',demon:'The ward holds.'}[type]} ${paid}`:this.fragmentTotal<=SIGIL_PARTS?`Sigil fragment restored: ${this.sigilPieces}/${SIGIL_PARTS}.${this.sigilPieces===SIGIL_PARTS?' Your companion will awaken when you return to the sanctuary.':''} ${paid}`:this.fragmentTotal%SIGIL_PARTS===0?`Sigil restored! ${this.pet.name} reaches level ${this.petLevel} when the shift closes. ${paid}`:`${this.pet.name} sigil: ${this.fragmentTotal%SIGIL_PARTS}/${SIGIL_PARTS} toward the next level. ${paid}`;
      this.emit('solved',{coins,text:this.endless?`+${gain}s`:null,streak:this.streak,type,clean});
    } else {
      this.wrong++;this.streak=0;this.batchClean=false;this.points(-50);if(!this.endless)this.earned-=PENALTY;this.message=`That parcel held ${NAMES[type]}! −${this.endless?ENDLESS.slip+' seconds':PENALTY+' coins'}. Look for the real mark.`;
      this.emit('slipped',{coins:-PENALTY,text:this.endless?`−${ENDLESS.slip}s`:null,type});if(this.endless){this.parcel=null;this.spend(ENDLESS.slip);if(this.phase!=='shift')return;}
    }
    if(ok&&this.checkGoal())this.message+=` Tonight’s goal is done: +${GOAL_PAY} coins!`;
    const resultMessage=this.message;
    this.next();
    this.message=resultMessage;
  }
  close() {
    if (this.phase !== 'shift') return;
    if(this.lesson){this.endLesson(false);return;}
    if(this.daily){this.closeDaily();return;}
    if(this.endless&&this.correct>=25)this.deed('endless');
    if(!this.endless){if(this.correct>=8&&!this.wrong&&this.clean===this.correct)this.deed('spotless');if(this.mode==='nightmare'&&this.correct>=8&&this.wrong<2)this.deed('nightmare');if(this.petLevel>=5)this.deed('friend');}
    if(this.endless){
      const count=this.correct,record=this.mode!=='cozy'&&count>this.save.endlessBest;if(record)this.save.endlessBest=count;this.save.money+=this.earned;const pages=this.settleBook();
      this.phase='summary';this.paused=false;this.parcel=this.puzzle=this.delivery=this.boss=null;this.batchRemaining=0;
      this.results={endless:true,shift:this.save.shift,title:!count?'Gone before dawn':`${count} parcel${count===1?'':'s'} before dawn`,handled:count+this.wrong,correct:count,wrong:this.wrong,bursts:this.bursts,clean:this.clean,bestStreak:this.bestStreak,best:this.save.endlessBest,record,earned:this.earned,boss:null,pages,money:this.save.money,bossNext:!!bossFor(this.save.shift)};
      this.message=`${this.results.title}.${record?' Your longest night yet!':` Your longest night is ${this.save.endlessBest}.`} +${this.earned} coins.${pages.length?` Page finished: ${pages.join(', ')}. +${PAGE_PAY*pages.length} coins.`:''}`;return;
    }
    if(this.night&&this.correct)meet(this.save.book,'nights',this.night);const pages=this.settleBook();
    this.phase = 'summary'; this.paused = false; this.parcel = null; this.puzzle = null;this.delivery=null;this.batchRemaining=0;this.boss=null;
    this.save.money = Math.max(0, this.save.money + this.earned);
    const record=this.bestStreak>this.save.bestStreak&&this.bestStreak>1;
    this.save.best = Math.max(this.save.best, this.correct);this.save.bestStreak=Math.max(this.save.bestStreak,this.bestStreak);
    this.save.pets.forEach(p => p.needs = p.needs.map(n => Math.max(0, n - 12)));
    this.pet.sigilFragments+=this.fragmentsEarned; this.pet.level=this.petLevel; this.save.shift++;
const unlocked=!this.save.mawhoundRewardUnlocked&&mawhoundEarned(this.save);if(unlocked)this.save.mawhoundRewardUnlocked=true;
    const handled=this.correct+this.wrong,title=this.bossResult==='won'?'Quiet, at last':this.bossResult==='escaped'?'It got away':!handled?'A quiet night':!this.wrong&&this.clean===this.correct?'A spotless night':!this.wrong?'A steady night':this.wrong<=this.correct/4?'A rough patch or two':'A haunted night';
    this.results={shift:this.save.shift-1,night:this.night?NIGHTS[this.night].name:null,title,handled,correct:this.correct,wrong:this.wrong,bursts:this.bursts,clean:this.clean,bestStreak:this.bestStreak,record,bonus:this.bonusEarned,goal:this.goal?this.goal.text:null,goalDone:this.goalDone,earned:this.earned,boss:this.bossResult,bossName:this.bossResult?BOSSES[this.bossKind].name:null,bossNext:!!bossFor(this.save.shift),money:this.save.money,fragments:this.fragmentsEarned,pet:this.pet.name,pieces:this.sigilPieces,unlocked,pages};
    this.message=`${title}. ${this.correct} handled, ${this.wrong} lost, ${this.earned>=0?'+':'−'}${Math.abs(this.earned)} coins.${this.fragmentsEarned?` ${this.fragmentsEarned} sigil fragment${this.fragmentsEarned===1?'':'s'} for ${this.pet.name}.`:''}${unlocked?' Something large is stirring: Mawhound’s sigil has appeared in the sanctuary.':''}${pages.length?` Page finished in the book: ${pages.join(', ')}. +${PAGE_PAY*pages.length} coins.`:''}`;
  }
  // Each finished page of the book pays once.
  settleBook(){const fresh=settle(this.save.book);this.save.money+=PAGE_PAY*fresh.length;return fresh.map(p=>p.title);}
  backRoom() { if (['lobby','summary','sanctuary','backroom'].includes(this.phase)) { this.phase='backroom'; this.message='Touch the purple bottle to visit the sanctuary, or touch the bed to sleep and begin your next shift.'; } }
  sanctuary() { if (['summary', 'lobby', 'backroom'].includes(this.phase)) { this.phase = 'sanctuary'; this.message = this.petAwakened?(this.pet.awakeningSeen?`${this.pet.name} is level ${this.petLevel}. Restore his sigil again to gain a level: ${this.sigilPieces}/${SIGIL_PARTS} fragments.`:'The five fragments are together. Your companion is awakening…'):`${this.pet.name} sleeps within a broken sigil: ${this.sigilPieces}/${SIGIL_PARTS} pieces restored. Rescue paw-marked parcels to rebuild it.`; } }
  care(index, need) {
    if(this.phase!=='sanctuary'||!this.petAwakened||!this.pet||!Number.isInteger(need)||need<0||need>4)return false;
    const pet=this.pet;pet.needs[need]=Math.min(100,pet.needs[need]+25);pet.careKnown|=1<<need;
    let bonus=false;
    // A varied visit counts once per shift. Partial visits persist; three earn one fragment.
    if(pet.careShift!==this.save.shift){pet.careMask|=need===0?1:need===4?2:need===3?4:0;if(pet.careMask===7){pet.careMask=0;pet.careShift=this.save.shift;pet.careVisits++;if(pet.careVisits===3){pet.careVisits=0;pet.sigilFragments++;pet.level=this.petLevel;bonus=true;}}}
    this.message=bonus?'A little care, a little magic. Bonus sigil fragment earned!':pet.name+' loved that. Care is always free.';return bonus;
  }

  buy(key) {
    const cost=PRICES[key]??Infinity;
    const item=CATALOGUE[key],need=item?.stars||0;if(this.phase==='sanctuary'&&item&&!this.save[key]&&this.stars<need){this.message=`The shop needs ${need} star${need===1?'':'s'} first. Every three things you own earn one.`;return false;}
    if(this.phase!=='sanctuary'||this.save[key]||this.save.money<cost){this.message=this.save[key]?'You already own that.':`Not enough coins yet. That costs ${cost}. Basic tools and care are always free.`;return false;}
    const had=this.stars;this.save.money-=cost;this.save[key]=true;
if(SHOP_KEYS.every(k=>this.save[k]))this.deed('shop');const stars=this.stars;this.message=(item.done||`${item.name}: it is in the shop, waiting for you.`)+(stars>had?` The shop now has ${stars} star${stars===1?'':'s'}: a bigger tip on every clean parcel.`:'');return true;
  }
}
