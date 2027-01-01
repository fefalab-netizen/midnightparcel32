// The whole soundscape is synthesized: no downloads, no licences, nothing to load.
// Sounds sit at real places in the room, so in a headset the door is heard from the door.
export const SOUND_MODES=['full','effects','off'];
export const PLACES={door:[0,1.1,-3.8],window:[-2.3,1.9,-3.6],parcel:[-.12,1.5,-.48],candles:[0,1.15,-.17],clock:[1.9,2.1,-3.4],shelf:[2.6,1.4,-3],counter:[0,1.07,-.5],radio:[1.3,1.2,-.55],bell:[.97,1.25,-.12],pond:[3,0,-4],portal:[-2,1.35,-2.4],bottle:[.27,1.1,-.57]};
const MAX_VOICES=34;
export function createShopAudio(){
 let ctx,master,limiter,sfx,air,music,echo,wet,noise,brown,rain=[],drone=[],enabled=false,mode='shop',muted=false,paused=false,style='full';
 let musicLevel=1,effectLevel=1,record=false,clock=0,creak=9,thunder=40,petTimer=7,bird=3,unease=0,rustleCooldown=0,tension=0,beatAt=0,step=0,trace=null;let evening='day';const voices=new Set(),rooms={};
 const now=()=>ctx.currentTime,rand=(a,b)=>a+Math.random()*(b-a);
 const active=()=>ctx&&enabled&&!muted&&ctx.state==='running';
 function gainNode(value,to){const g=ctx.createGain();g.gain.value=value;g.connect(to);return g;}
 function room(seconds,decay,tone){const n=Math.floor(ctx.sampleRate*seconds),b=ctx.createBuffer(2,n,ctx.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);let low=0;for(let i=0;i<n;i++){low+=(Math.random()*2-1-low)*tone;d[i]=low*Math.pow(1-i/n,decay)*(i<200?i/200:1);}}return b;}
 function loop(buffer,type,frequency,volume,to,q=.5){const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=gainNode(volume,to);s.buffer=buffer;s.loop=true;f.type=type;f.frequency.value=frequency;f.Q.value=q;s.connect(f).connect(g);s.start(0,Math.random()*2);return {g,f};}
 function panner(place,to,ref=1.1){const p=ctx.createPanner();p.panningModel='HRTF';p.distanceModel='inverse';p.refDistance=ref;p.rolloffFactor=.75;const [x,y,z]=place;if(p.positionX){p.positionX.value=x;p.positionY.value=y;p.positionZ.value=z;}else p.setPosition(x,y,z);p.connect(to);return p;}
 function init(){
  if(ctx)return;ctx=new (window.AudioContext||window.webkitAudioContext)();
  limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-12;limiter.knee.value=10;limiter.ratio.value=8;limiter.attack.value=.003;limiter.release.value=.18;limiter.connect(ctx.destination);
  master=gainNode(0,limiter);sfx=gainNode(2.5*effectLevel,master);air=gainNode(effectLevel,master);music=gainNode(0,master);
  echo=ctx.createConvolver();wet=gainNode(.9,master);echo.connect(wet);
  rooms.shop=room(.9,3.2,.45);rooms.backroom=room(2.4,2.4,.25);rooms.sanctuary=room(1.4,4,.7);echo.buffer=rooms.shop;
  const n=ctx.sampleRate*4;noise=ctx.createBuffer(1,n,ctx.sampleRate);brown=ctx.createBuffer(1,n,ctx.sampleRate);const a=noise.getChannelData(0),b=brown.getChannelData(0);let v=0;
  for(let i=0;i<n;i++){const w=Math.random()*2-1;a[i]=w;v=(v+w*.02)/1.02;b[i]=v*3;}
  // Fade the seam of each loop so it never clicks.
  for(const d of [a,b])for(let i=0;i<2000;i++){const k=i/2000;d[i]=d[i]*k+d[n-2000+i]*(1-k);}
  const windowSide=panner(PLACES.window,air,2.2);
  rain=[loop(brown,'lowpass',900,0,air),loop(noise,'bandpass',3400,0,windowSide,.4),loop(brown,'lowpass',240,0,air)];
  // Music bed: two detuned low strings, kept almost below notice.
  for(const [f,d] of [[55,-4],[55,5],[82.4,2]]){const o=ctx.createOscillator(),lp=ctx.createBiquadFilter(),g=gainNode(0,music);o.type='triangle';o.frequency.value=f;o.detune.value=d;lp.type='lowpass';lp.frequency.value=260;o.connect(lp).connect(g);o.start();drone.push({o,lp,g});}
 }
 // --- building blocks. Every sound can have a place, a delay and an echo.
 function route(at,echoes,bus){const out=ctx.createGain();let p=null;if(at){p=panner(typeof at==='string'?PLACES[at]:at,bus||sfx);out.connect(p);}else out.connect(bus||sfx);let e=null;if(echoes){e=gainNode(echoes,echo);out.connect(e);}return {out,free(){out.disconnect();p?.disconnect();e?.disconnect();}};}
 function track(source,end,free){voices.add(source);source.onended=()=>{voices.delete(source);source.disconnect();free();};source.stop(end);}
 function note(freq,{to=freq,dur=.3,gain=.03,type='sine',delay=0,attack=.008,at=null,verb=.15,bus=null,curve=null}={}){
  if(!active()||voices.size>MAX_VOICES)return;const t=now()+delay,o=ctx.createOscillator(),g=ctx.createGain(),r=route(at,verb,bus);o.type=type;o.frequency.setValueAtTime(Math.max(15,freq),t);if(to!==freq)o.frequency.exponentialRampToValueAtTime(Math.max(15,to),t+dur);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(gain,t+Math.min(attack,dur*.5));if(curve==='hold')g.gain.setValueAtTime(gain,t+dur*.6);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(r.out);o.start(t);track(o,t+dur+.03,()=>{g.disconnect();r.free();});}
 function hiss({from=2000,to=from,dur=.3,gain=.2,type='bandpass',q=.7,delay=0,attack=.01,at=null,verb=.12,deep=false}={}){
  if(!active()||voices.size>MAX_VOICES)return;if(type==='bandpass')gain*=1.7;const t=now()+delay,s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain(),r=route(at,verb);s.buffer=deep?brown:noise;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(from,t);if(to!==from)f.frequency.exponentialRampToValueAtTime(Math.max(30,to),t+dur);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(gain,t+Math.min(attack,dur*.5));g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f).connect(g).connect(r.out);s.start(t,Math.random()*3);track(s,t+dur+.03,()=>{f.disconnect();g.disconnect();r.free();});}
 // Bells and metal: a few inharmonic partials.
 function chime(freq,{gain=.03,dur=1.4,at=null,delay=0,verb=.4,partials=[1,2.76,5.4],bus=null}={}){if(!bus)gain*=2.2;partials.forEach((p,i)=>note(freq*p,{dur:dur/(1+i*.9),gain:gain/(1+i*1.4),delay,at,verb,bus,attack:.002}));}
 function knock(pitch,{gain=.3,at=null,delay=0,dur=.14,verb=.2}={}){note(pitch,{to:pitch*.55,dur,gain,at,delay,verb,attack:.002});hiss({from:pitch*9,to:pitch*3,dur:dur*.5,gain:gain*.35,at,delay,verb,attack:.001});}
 function growl(at='parcel',gain=.09,dur=1.1,pitch=62){if(!active()||voices.size>MAX_VOICES)return;const t=now(),o=ctx.createOscillator(),m=ctx.createOscillator(),mg=ctx.createGain(),f=ctx.createBiquadFilter(),g=ctx.createGain(),r=route(at,.3);o.type='sawtooth';o.frequency.setValueAtTime(pitch,t);o.frequency.linearRampToValueAtTime(pitch*1.25,t+dur*.35);o.frequency.linearRampToValueAtTime(pitch*.8,t+dur);m.frequency.value=rand(21,27);mg.gain.value=gain*.6;f.type='lowpass';f.frequency.setValueAtTime(260,t);f.frequency.linearRampToValueAtTime(620,t+dur*.35);f.frequency.linearRampToValueAtTime(180,t+dur);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(gain,t+dur*.25);g.gain.linearRampToValueAtTime(.0001,t+dur);m.connect(mg).connect(g.gain);o.connect(f).connect(g).connect(r.out);o.start(t);m.start(t);m.stop(t+dur+.03);track(o,t+dur+.03,()=>{m.disconnect();mg.disconnect();f.disconnect();g.disconnect();r.free();});}
 function level(){if(!ctx)return;master.gain.setTargetAtTime(enabled&&!muted?.8:0,now(),.08);if(!enabled||muted){for(const v of voices){try{v.stop();}catch{}}stopTrace();}}
 function stopTrace(){if(!trace)return;const t=now();trace.g.gain.setTargetAtTime(0,t,.05);trace.o.stop(t+.3);trace.o2.stop(t+.3);const r=trace.r;trace.o.onended=()=>r.free();trace=null;}
 // --- music: a slow music box that thins and darkens as the parcel loses its calm
 const SCALES={shop:[220,261.63,293.66,329.63,392,440,523.25],tense:[220,233.08,293.66,311.13,349.23,440,466.16],backroom:[174.61,220,261.63,329.63,349.23,440,523.25],sanctuary:[261.63,293.66,329.63,392,440,523.25,587.33,659.25]};
 const PHRASES=[[0,2,4,3],[4,3,2,0],[2,4,6,4],[5,4,2,1],[0,4,3,2]];let phrase=PHRASES[0];
 // The theme, for the title and the letters. Three knocks, then a tune that keeps almost going home.
 const N=m=>440*2**((m-69)/12),THEME=[[69,0],[69,0],[69,0],0,[72,1],0,[76,0],0,[74,0],0,[72,0],0,[71,1],0,0,0, [69,0],0,[72,0],[76,0],0,0,[79,1],0,[77,0],0,[76,0],0,[72,1],0,0,0, [65,0],0,[69,0],[72,0],0,0,[77,1],0,[76,0],0,[74,0],0,[72,0],0,[74,1],0, [71,0],0,[68,0],0,[71,0],0,[76,1],0,[74,0],0,[71,0],0,[69,1],0,0,0],BASS=[45,45,41,40,45,48,41,43,41,38,45,43,40,40,45,45];let theme=false;
 function playTheme(delay){const i=step%64,n=THEME[i];if(n){chime(N(n[0]+12),{gain:.017,dur:2.2,delay,verb:.9,partials:[1,3.01],bus:music});if(n[1])note(N(n[0]),{dur:1.8,gain:.020,type:'triangle',delay,attack:.05,verb:.6,bus:music});}if(i%4===0){const b=BASS[i>>2];note(N(b),{dur:1.9,gain:.034,type:'triangle',delay,attack:.06,verb:.4,bus:music});note(N(b+(i%8?7:12)),{dur:1.4,gain:.012,delay:delay+.31,attack:.05,verb:.5,bus:music});}step++;beatAt+=.31;}
 function playMusic(){
  const t=now();if(beatAt<t)beatAt=t+.05;if(beatAt>t+.25)return;if(theme){playTheme(beatAt-t);return;}const warm=mode==='sanctuary',quiet=mode==='backroom',beat=warm?.46:quiet?.82:.72-.16*tension,delay=beatAt-t,scale=SCALES[mode==='shop'&&tension>.5?'tense':mode]||SCALES.shop;
  const slot=step%16;if(slot===0)phrase=PHRASES[Math.floor(Math.random()*PHRASES.length)];
  const plays=warm?(slot%2===0&&Math.random()<.72):quiet?(slot%4===0):(slot%4===0||slot===6&&Math.random()<.6);
  if(plays){const f=scale[(phrase[(slot>>2)%4]+(warm&&Math.random()<.4?2:0))%scale.length];if(warm){note(f,{dur:1.1,gain:.030,type:'triangle',delay,verb:.5,bus:music});note(f*2,{dur:.7,gain:.010,delay,verb:.5,bus:music});}else chime(f*(quiet?1:2),{gain:quiet?.020:.013,dur:quiet?2.6:1.9,delay,verb:.8,partials:[1,3.01],bus:music});}
  if(warm&&slot%8===0)note(scale[0]/2,{dur:2.6,gain:.028,delay,attack:.2,verb:.4,bus:music});
  // The gramophone fills in the quiet beats, and falls silent when things get tense.
  if(record&&mode==='shop'&&tension<.5){if(slot%2===0){const f=SCALES.shop[(phrase[(slot>>2)%4]+(slot%4===2?2:0))%7];note(f,{dur:1.3,gain:.014,type:'triangle',delay,verb:.4,bus:music,attack:.03});}if(slot%8===0)note(SCALES.shop[phrase[0]%7]/2,{dur:2.4,gain:.022,type:'triangle',delay,attack:.08,verb:.3,bus:music});}
  // Under real pressure a low pulse joins in.
  if(mode==='shop'&&tension>.6&&slot%2===0)note(55,{to:48,dur:.3,gain:.05*tension,delay,verb:.1,bus:music});
  step++;beatAt+=beat;
 }
 return {
  get style(){return enabled?style:'off';},get voices(){return voices.size;},get context(){return ctx;},get output(){return limiter;},
  async enable(value){enabled=value;if(value){try{init();await ctx.resume();}catch{enabled=false;}}level();return enabled;},
  async setStyle(next){if(next!=='off')style=next==='effects'?'effects':'full';return await this.enable(next!=='off')?style:'off';},
  mute(value){muted=value;level();},
  setEvening(kind){evening=kind;},
  setMode(value){if(mode===value)return;mode=value;stopTrace();step=0;if(ctx&&rooms[value]){echo.buffer=rooms[value];wet.gain.setTargetAtTime(value==='backroom'?1.2:value==='sanctuary'?.6:.9,now(),.2);}},
  // Where the player's head is, every frame.
  listen(p,forward,up){if(!ctx)return;const l=ctx.listener,t=now();if(l.positionX){const set=(a,v)=>a.setTargetAtTime(v,t,.02);set(l.positionX,p.x);set(l.positionY,p.y);set(l.positionZ,p.z);set(l.forwardX,forward.x);set(l.forwardY,forward.y);set(l.forwardZ,forward.z);set(l.upX,up.x);set(l.upY,up.y);set(l.upZ,up.z);}else{l.setPosition(p.x,p.y,p.z);l.setOrientation(forward.x,forward.y,forward.z,up.x,up.y,up.z);}},
  setTension(value){tension+=(Math.max(0,Math.min(1,value))-tension)*.04;},
  // --- the shop
  door(opening){if(opening){hiss({from:420,to:760,dur:.7,gain:.10,q:9,at:'door',verb:.4,attack:.2});note(118,{to:164,dur:.75,gain:.022,type:'sawtooth',at:'door',verb:.4,attack:.2});chime(1567,{gain:.05,dur:1.5,at:'door',delay:.25});chime(1318,{gain:.04,dur:1.6,at:'door',delay:.43});if(unease<=0)rain[1]?.g.gain.setTargetAtTime(.16,now(),.1);}else{knock(92,{gain:.42,at:'door',dur:.24,verb:.5});hiss({from:900,dur:.06,gain:.16,at:'door',delay:.05});}},
  footstep(at,left){knock(left?78:70,{gain:.11,at,dur:.11,verb:.35});hiss({from:1500,to:700,dur:.10,gain:.03,at,delay:.03});},
  drop(){knock(104,{gain:.34,at:'counter',dur:.2});hiss({from:1700,to:800,dur:.16,gain:.14,at:'counter'});},
  rustle(){if(rustleCooldown>0)return;rustleCooldown=.3;for(let i=0;i<3;i++)hiss({from:rand(1500,3200),to:rand(1200,2600),dur:rand(.08,.19),gain:rand(.05,.11),at:'parcel',delay:i*rand(.05,.09),q:.9});},
  turn(amount){if(rustleCooldown>0||amount<1.6)return;rustleCooldown=rand(.22,.5);hiss({from:rand(1400,2600),dur:.10,gain:Math.min(.06,.02*amount),at:'parcel'});},
  tool(key){({curse:()=>{hiss({from:5200,to:2400,dur:.5,gain:.10,at:'parcel'});chime(1180,{gain:.012,dur:.8,at:'parcel',delay:.05});},monster:()=>{for(let i=0;i<2;i++)hiss({from:700,to:300,dur:.15,gain:.20,at:'parcel',delay:i*.13,q:2});},demon:()=>{chime(392,{gain:.035,dur:1.6,at:'parcel'});chime(587,{gain:.022,dur:1.8,at:'parcel',delay:.07});},chibi:()=>{chime(1046,{gain:.06,dur:2.2,at:'bell',partials:[1,2.4,4.1,5.9]});},stamp:()=>{knock(128,{gain:.5,at:'counter',dur:.17});hiss({from:2400,to:900,dur:.07,gain:.20,at:'counter'});}}[key])?.();},
  grip(){knock(310,{gain:.07,at:'counter',dur:.06});},
  lever(){for(const d of [0,.11])knock(210,{gain:.24,at:'counter',dur:.10,delay:d});hiss({from:2600,dur:.05,gain:.11,at:'counter',delay:.10});},
  clue(){chime(660,{gain:.030,dur:1.2,at:'parcel'});chime(990,{gain:.022,dur:1.3,at:'parcel',delay:.09});},
  snuff(){hiss({from:5200,to:1600,dur:.55,gain:.11,at:'candles',q:.5,attack:.02});},
  upset(last){this.snuff();knock(last?64:80,{gain:.55,at:'parcel',dur:.34});growl('parcel',last?.11:.06,last?1.3:.8,last?52:66);if(last)note(466,{to:440,dur:1.8,gain:.018,type:'triangle',verb:.9,attack:.4});},
  burst(){hiss({from:3800,to:160,dur:.9,gain:.75,type:'lowpass',at:'parcel',attack:.002,verb:.6});knock(54,{gain:.9,at:'parcel',dur:.6,verb:.5});growl('parcel',.14,1.5,44);for(let i=0;i<7;i++)hiss({from:rand(1800,4200),dur:.12,gain:.07,at:[rand(-.9,.9),1.1,rand(-1.1,0)],delay:.35+i*.13});},
  slipped(){for(const [i,f] of [233,196,146.8].entries())note(f,{dur:.55,gain:.045,type:'triangle',delay:i*.17,verb:.5});growl('door',.07,1.2,58);},
  paid(streak){const s=Math.pow(2,[0,2,4,7,9,12][Math.min(5,Math.max(0,streak-1))]/12);chime(1174*s,{gain:.034,dur:.5,at:'counter',verb:.25});chime(1568*s,{gain:.040,dur:.8,at:'counter',delay:.08,verb:.3});if(streak>2)for(let i=0;i<3;i++)note(587*s*[1,1.25,1.5][i],{dur:.6,gain:.016,type:'triangle',delay:.14+i*.07,verb:.6});},
  heartbeat(){note(58,{to:40,dur:.17,gain:.22,at:'parcel',verb:.05,attack:.01});note(52,{to:36,dur:.2,gain:.15,at:'parcel',delay:.2,verb:.05,attack:.01});},
  bell(){for(let i=0;i<3;i++)chime(523,{gain:.05,dur:2.4,at:'clock',delay:i*.62,verb:.8,partials:[1,2.1,2.9,4.2]});},
  // --- treatments
  pour(){for(let i=0;i<9;i++)hiss({from:rand(3600,6800),dur:.09,gain:.045,at:'parcel',delay:i*.06});},
  trace(progress){if(!active()||progress===null){if(ctx)stopTrace();return;}const t=now(),f=220*Math.pow(2,progress*1.2);if(!trace){const r=route('parcel',.5),o=ctx.createOscillator(),o2=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o2.type='triangle';g.gain.value=0;o.connect(g);o2.connect(g);g.connect(r.out);o.frequency.value=f;o2.frequency.value=f*1.5;o.start();o2.start();g.gain.setTargetAtTime(.022,t,.08);trace={o,o2,g,r};}trace.o.frequency.setTargetAtTime(f,t,.06);trace.o2.frequency.setTargetAtTime(f*1.503,t,.06);},
  ward(){stopTrace();[392,494,587,784].forEach((f,i)=>chime(f,{gain:.032,dur:1.8,at:'parcel',delay:i*.07,verb:.7}));},
  wake(){growl('parcel',.16,1.5,50);hiss({from:900,to:2600,dur:.7,gain:.12,at:'parcel',attack:.3});},
  echo(i){const f=[392,523.25,698.46][i]||392;chime(f,{gain:.045,dur:1.0,at:'parcel',partials:[1,2,3.01],verb:.6});},
  // Each customer has a voice: a few wordless syllables from wherever they stand.
  greet(kind,at){const v={regular:[150,4,.16,'triangle'],hurried:[245,8,.085,'triangle'],collector:[190,5,.20,'sine'],hooded:[74,3,.46,'sawtooth']}[kind]||[150,4,.16,'triangle'];for(let i=0;i<v[1];i++){const f=v[0]*rand(.86,1.2);note(f,{to:f*rand(.82,1.1),dur:v[2],gain:kind==='hooded'?.035:.060,type:v[3],at,delay:i*v[2]*1.15,verb:kind==='hooded'?.9:.35,attack:.02});}},
  creakFragile(level){hiss({from:3200,to:4600,dur:.07,gain:.05+.10*level,at:'parcel',q:5});},
  shatter(){for(let i=0;i<6;i++)chime(rand(1900,4200),{gain:.016,dur:.4,at:'parcel',delay:i*rand(.02,.05),verb:.3});},
  half(){[440,554,659].forEach((f,i)=>note(f,{dur:.5,gain:.03,type:'triangle',at:'parcel',delay:i*.08,verb:.4}));growl('parcel',.10,1.1,54);},
  // 0 to 1 each.
  setLevels(m,e){musicLevel=m;effectLevel=e;if(ctx){sfx.gain.setTargetAtTime(2.5*e,now(),.05);air.gain.setTargetAtTime(e,now(),.05);}},
  // --- companions and comforts
  relit(){hiss({from:900,to:2400,dur:.45,gain:.10,at:'candles',attack:.15});chime(880,{gain:.03,dur:1,at:'candles',delay:.3});chime(1318,{gain:.02,dur:1.1,at:'candles',delay:.42});note(330,{to:494,dur:.2,gain:.03,type:'triangle',at:'candles',delay:.05});},
  petHowl(){note(210,{to:330,dur:.8,gain:.07,type:'triangle',at:'parcel',verb:1,attack:.2,curve:'hold'});note(330,{to:196,dur:1.3,gain:.06,type:'triangle',at:'parcel',verb:1,delay:.75,attack:.08});for(let i=0;i<9;i++)hiss({from:rand(2600,5200),dur:.03,gain:.12,at:'parcel',delay:.5+i*.05,q:3});},
  tea(){note(1180,{to:1760,dur:1.1,gain:.018,type:'triangle',at:[-.6,1.2,-.7],attack:.5,verb:.4});hiss({from:3000,to:6400,dur:1.3,gain:.05,at:[-.6,1.2,-.7],attack:.5});knock(520,{gain:.10,at:[-.6,1.1,-.7],dur:.06,delay:1.25});},
  spared(){this.relit();growl('parcel',.06,.8,60);},
  register(){chime(1046,{gain:.05,dur:.6});chime(1568,{gain:.05,dur:1.1,delay:.1});hiss({from:5200,dur:.12,gain:.10,delay:.02});},
  gramophone(value){record=value;},
  // --- the first night
  lampOn(){knock(540,{gain:.14,dur:.05});note(50,{to:120,dur:.8,gain:.03,type:'triangle',attack:.25});for(let i=0;i<3;i++)hiss({from:5200,dur:.03,gain:.07,delay:.1+i*.09});},
  ghost(){for(const [i,f] of [659,784].entries())note(f,{dur:.9,gain:.012,delay:i*.12,attack:.15,verb:.9});},
  glove(){for(let i=0;i<2;i++)hiss({from:900,to:2100,dur:.16,gain:.12,delay:i*.14,q:1.2,attack:.05});knock(190,{gain:.10,dur:.06,delay:.34});},
  setTheme(on){if(on===theme)return;theme=on;step=0;},
  visitor(){for(const [i,d] of [0,.85,1.35].entries())knock(i?74:60,{gain:.55,at:'door',dur:.28,delay:.15+d,verb:.7});growl('door',.05,2.4,38);hiss({from:420,to:900,dur:1.5,gain:.10,q:9,at:'door',delay:1.9,attack:.7,verb:.8});hiss({from:3800,to:2600,dur:.7,gain:.07,q:8,at:'door',delay:2.5,attack:.2});unease=7;},
  deed(){[659.3,784,987.8,1318.5].forEach((f,i)=>chime(f,{gain:.026,dur:1.8,delay:.1+i*.09,verb:.6}));},
  // --- the story
  letter(){for(let i=0;i<3;i++)hiss({from:rand(2400,4600),to:rand(1500,2800),dur:.16,gain:.12,delay:i*.10,attack:.03});[523,659,587].forEach((f,i)=>chime(f,{gain:.016,dur:1.8,delay:.25+i*.22,verb:.9}));},
  flinch(){hiss({from:1400,to:700,dur:.12,gain:.16,at:[.7,1.4,-2],q:1.5});note(300,{to:480,dur:.14,gain:.04,type:'triangle',at:[.7,1.4,-2]});},
  ending(kind){const up=kind==='home'?[261.6,329.6,392,493.9,523.3,659.3,784]:[392,329.6,293.7,392,440,523.3,587.3];up.forEach((f,i)=>{chime(f,{gain:.040,dur:4,delay:.6+i*.42,verb:1});note(f/2,{dur:3,gain:.020,type:'triangle',delay:.6+i*.42,attack:.3,verb:.8});});for(const f of kind==='home'?[130.8,196,261.6]:[146.8,220,293.7])note(f,{dur:7,gain:.035,type:'triangle',delay:3.6,attack:1.6,verb:.8});if(kind==='sent')knock(120,{gain:.5,at:'parcel',dur:.18});else for(let i=0;i<3;i++)chime(1180,{gain:.05,dur:2.2,at:'parcel',delay:i*.3});},
  // --- the boss
  hush(seconds){unease=Math.max(unease,seconds);},
  bossKnock(i){knock(46,{gain:.9,at:'door',dur:.5,verb:.9});knock(92,{gain:.4,at:'door',dur:.25,delay:.02,verb:.7});if(i===2)hiss({from:240,to:420,dur:1.3,gain:.14,q:11,at:'door',delay:.5,attack:.5,verb:.8});},
  bossLand(){knock(40,{gain:1,at:'counter',dur:.7,verb:.6});knock(84,{gain:.5,at:'counter',dur:.3});hiss({from:1200,to:240,dur:.5,gain:.22,at:'counter'});for(let i=0;i<4;i++)chime(rand(1500,2600),{gain:.010,dur:.35,at:'counter',delay:.08+i*.07});growl('parcel',.10,2.2,40);},
  skitter(){for(let i=0;i<11;i++)hiss({from:rand(2600,5200),dur:.028,gain:.14,at:'parcel',delay:i*rand(.032,.05),q:3});},
  groan(level){hiss({from:rand(170,260),to:rand(220,360),dur:.34,gain:Math.min(.20,.07+level*.05),q:13,at:'parcel',attack:.1});},
  strain(level){growl('parcel',.04+.09*level,.7,48+22*level);if(level>.6)for(let i=0;i<3;i++)knock(rand(120,190),{gain:.16*level,at:'parcel',dur:.07,delay:i*.11});},
  bossOpen(last){hiss({from:3200,to:200,dur:.8,gain:.55,type:'lowpass',at:'parcel',attack:.002,verb:.6});for(let i=0;i<5;i++)knock(rand(150,330),{gain:.26,at:'parcel',dur:.10,delay:i*.07});growl('parcel',.15,1.6,last?78:58);knock(last?150:110,{gain:.4,at:'counter',dur:.2,delay:.55});},
  // One sung note from the singing side. Sour ones sag and waver.
  sing(at,i,sour,level){const f=[392,440,523.25,587.33,659.25][i%5]*(sour?.5*.965:1);for(const [k,g] of [[1,1],[1.004,.7],[2,.25]])note(f*k,{to:sour?f*k*.955:f*k,dur:sour?1.15:.95,gain:(sour?.040:.046)*g*level,type:'triangle',at,verb:.55,attack:.12,curve:'hold'});},
  voiceMoves(){hiss({from:700,to:3200,dur:.5,gain:.10,at:'parcel',attack:.2});for(let i=0;i<3;i++)note(700-i*140,{dur:.18,gain:.03,at:'parcel',delay:i*.09,verb:.6});},
  morph(){for(let i=0;i<9;i++)hiss({from:rand(700,2600),to:rand(300,900),dur:.10,gain:.20,at:'parcel',delay:i*.045,q:2});note(150,{to:70,dur:.7,gain:.06,type:'sawtooth',at:'parcel',verb:.4});},
  shuffle(){for(let i=0;i<8;i++)knock(rand(110,190),{gain:.22,at:[-.62+.14*i,1.2,-.62],dur:.08,delay:i*.06});},
  breath(at){growl(at,.05,1.4,46);},rustleAt(at){for(let i=0;i<3;i++)hiss({from:rand(1500,3000),dur:.10,gain:.06,at,delay:i*.07});},
  bossWon(){hiss({from:900,to:5200,dur:2.4,gain:.07,attack:1,at:'parcel',verb:.9});[261.6,329.6,392,523.3,659.3].forEach((f,i)=>chime(f,{gain:.036,dur:3,delay:.5+i*.16,verb:.9}));note(130.8,{dur:3.2,gain:.06,type:'triangle',delay:.5,attack:.3,verb:.6});},
  bossLost(){growl('parcel',.16,.9,60);for(let i=0;i<8;i++)knock(rand(90,150),{gain:.3,at:[-.12+.1*i,.2,-.8-i*.38],dur:.08,delay:.15+i*.09,verb:.4});knock(70,{gain:.9,at:'door',dur:.4,delay:1.05,verb:.9});for(const [i,f] of [233,196,146.8,110].entries())note(f,{dur:.9,gain:.045,type:'triangle',delay:1.4+i*.22,verb:.6});},
  goal(){[523,659,784,1046].forEach((f,i)=>note(f,{dur:.7,gain:.032,type:'triangle',delay:.35+i*.1,verb:.6}));},
  perfect(){note(1318,{dur:.35,gain:.03,type:'triangle',delay:.05,verb:.5});},
  latch(ok){if(ok){knock(240,{gain:.36,at:'parcel',dur:.12});chime(1900,{gain:.020,dur:.3,at:'parcel',partials:[1,1.71]});}else{knock(84,{gain:.35,at:'parcel',dur:.16});growl('parcel',.09,.5,72);}},
  feedback(ok){if(ok){note(523,{dur:.12,gain:.022,type:'triangle'});note(784,{dur:.2,gain:.018,type:'triangle',delay:.07});}else note(196,{to:147,dur:.25,gain:.03,type:'triangle'});},
  page(){hiss({from:1400,to:4200,dur:.28,gain:.09,attack:.1});},
  portal(){[262,330,392,523,659].forEach((f,i)=>note(f,{to:f*1.01,dur:1.3,gain:.020,delay:i*.09,verb:.9,attack:.08}));hiss({from:500,to:3200,dur:1.2,gain:.06,attack:.6,verb:.6});},
  sleep(){[392,330,262,196].forEach((f,i)=>note(f,{dur:1.2,gain:.024,type:'triangle',delay:i*.22,verb:.8}));},
  interaction(kind){({lift:()=>note(330,{to:494,dur:.18,gain:.024}),land:()=>knock(110,{gain:.16,dur:.12}),bite:()=>{for(let i=0;i<3;i++)hiss({from:1900,to:900,dur:.06,gain:.12,delay:i*.1,q:2});},stroke:()=>hiss({from:2400,to:3400,dur:.18,gain:.022,attack:.07,q:.4}),bubble:()=>note(rand(620,900),{to:rand(1200,1700),dur:.07,gain:.02}),punch:()=>knock(96,{gain:.3,dur:.1})}[kind])?.();},
  // A small happy chirrup; no two are quite the same.
  pet(){const base=rand(330,420);note(base,{to:base*1.35,dur:.14,gain:.030,type:'triangle',verb:.3});note(base*1.5,{to:base*1.15,dur:.22,gain:.026,type:'triangle',delay:.15,verb:.3});if(Math.random()<.5)note(base*1.2,{to:base*1.7,dur:.16,gain:.020,type:'triangle',delay:.38,verb:.3});},
  growl,
  frost(){for(let i=0;i<4;i++)chime(rand(2300,3600),{gain:.008,dur:.9,at:'parcel',delay:i*rand(.05,.14),verb:.7});hiss({from:6200,to:4200,dur:1.3,gain:.035,at:'parcel',attack:.5});},
  pulse(level){note(60,{to:44,dur:.16,gain:.12*level,at:'parcel',verb:.05,attack:.01});note(54,{to:40,dur:.18,gain:.08*level,at:'parcel',delay:.21,verb:.05,attack:.01});},
  blackout(off){if(off){knock(70,{gain:.5,dur:.5,verb:.8});note(120,{to:32,dur:1.6,gain:.05,type:'sawtooth',verb:.5});}else{knock(180,{gain:.3,dur:.12,verb:.6});note(50,{to:120,dur:.9,gain:.03,type:'triangle',attack:.3});}},
  sniffed(trouble){for(let i=0;i<4;i++)hiss({from:1500,to:2300,dur:.09,gain:.13,at:'parcel',delay:i*.14,q:1.4});if(trouble){note(420,{to:250,dur:.45,gain:.04,type:'triangle',at:'parcel',delay:.68});note(300,{to:210,dur:.5,gain:.035,type:'triangle',at:'parcel',delay:1.0});}else{note(330,{to:494,dur:.2,gain:.04,type:'triangle',at:'parcel',delay:.68});note(440,{to:390,dur:.5,gain:.03,type:'triangle',at:'parcel',delay:.9});}},
  away(){hiss({from:900,to:2600,dur:.35,gain:.09,at:[-.3,1.5,-1.4],attack:.08});},
  land(){knock(130,{gain:.16,at:'counter',dur:.12});},
  howl(){note(260,{to:410,dur:1.1,gain:.030,type:'triangle',at:[-3,2,-9],verb:1,attack:.4,curve:'hold'});note(410,{to:250,dur:1.8,gain:.026,type:'triangle',at:[-3,2,-9],verb:1,delay:1.0,attack:.1});},
  lantern(on){knock(420,{gain:.14,at:'counter',dur:.05});note(on?180:240,{to:on?240:150,dur:.5,gain:.02,type:'triangle',at:'counter',attack:.05});},
  delivery(strange){this.rustle();if(strange&&unease<=0){unease=2.5;note(104,{to:78,dur:1.8,gain:.035,at:'parcel',verb:.6,attack:.3});}},
  update(dt,{paused:hold=false,hasPet=false,late=false}={}){
   rustleCooldown=Math.max(0,rustleCooldown-dt);if(!active())return;paused=hold;unease=Math.max(0,unease-dt);const t=now(),shop=mode==='shop',garden=mode==='sanctuary',hush=(unease>0?.25:1)*(paused?.5:1);
   const soaked=garden&&evening==='rain';rain[0].g.gain.setTargetAtTime((garden?(soaked?.05:0):shop?.062:.03)*hush,t,.5);rain[1].g.gain.setTargetAtTime((garden?(soaked?.022:0):shop?.036:.006)*hush,t,.5);rain[2].g.gain.setTargetAtTime(garden?.05:.018,t,.8);
   music.gain.setTargetAtTime(style==='full'&&!paused?musicLevel*1.25:0,t,.3);drone.forEach((d,i)=>{d.g.gain.setTargetAtTime(garden||style!=='full'?0:(shop?.030+.030*tension:.022)/(1+i*.5),t,.8);d.lp.frequency.setTargetAtTime(200+tension*520,t,.5);});drone[2].o.frequency.setTargetAtTime(shop&&tension>.5?77.8:82.4,t,1.2);
   if(paused)return;if(style==='full')playMusic();
   clock+=dt;const tick=late?.5:1;if(clock>=tick){clock%=tick;if(!garden&&unease<=0){const loud=late?.13:shop?.035:.018;knock(step%2?1250:1050,{gain:loud,at:'clock',dur:.035,verb:.3});}}
   creak-=dt;if(creak<=0){creak=rand(14,32);if(!garden)for(let i=0;i<3;i++)hiss({from:rand(260,420),to:rand(300,520),dur:.26,gain:.05,q:12,at:[rand(-3,3),0,rand(-4,2)],delay:i*.2,attack:.1,verb:.5});}
   thunder-=dt;if(thunder<=0){thunder=rand(45,95);if(!garden){hiss({from:260,to:45,dur:4.2,gain:shop?.55:.25,type:'lowpass',at:[rand(-8,4),5,-9],attack:.5,verb:.7,deep:true});this.onThunder?.();}}
   petTimer-=dt;if(petTimer<=0){petTimer=rand(12,25);if(garden&&hasPet)this.pet();}
   bird-=dt;if(bird<=0&&garden&&evening==='night'){bird=rand(1.6,4.5);const at=[rand(-6,6),.2,rand(-7,-1)];if(Math.random()<.24){for(const d of [0,.42])note(rand(330,360),{to:290,dur:.34,gain:.05,type:'triangle',at:[rand(-7,-4),3.5,-8],delay:d,attack:.07,verb:.9});}else{const f=rand(3900,4500);for(let i=0;i<9;i++)note(f,{dur:.035,gain:.018,at,delay:(i%3)*.05+Math.floor(i/3)*.34,verb:.2});}}
   if(bird<=0&&garden){bird=rand(evening==='rain'?8:2.5,evening==='rain'?16:7);const at=[rand(-7,7),rand(3,6),rand(-9,-2)],f=rand(2200,3400),n=2+Math.floor(Math.random()*4);for(let i=0;i<n;i++)note(f*rand(.92,1.1),{to:f*rand(1.05,1.3),dur:.09,gain:.05,at,delay:i*.13,verb:.3});}
  }
 };
}
