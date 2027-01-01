// Comfort and taste, kept apart from progress so a reset or a new save never touches them.
const KEY='midnight-parcel-settings';
export const MODES={cozy:{name:'Cozy',note:'More candles, more time, and nothing ever bursts.'},normal:{name:'Normal',note:'The night as it was meant to be.'},nightmare:{name:'Nightmare',note:'One candle fewer, crueler bosses, half as much pay again.'}};
const pct=n=>n?`${n*10}%`:'Off',pick=(list,names)=>({list,names});
export const ROWS=[
 {key:'music',label:'Music',min:0,max:10,show:pct},{key:'effects',label:'Sounds',min:0,max:10,show:pct},
 {key:'buzz',label:'Vibration',...pick([0,1,2],['Off','Soft','Full'])},{key:'height',label:'Your height',min:-6,max:10,show:n=>n?`${n>0?'+':'−'}${Math.abs(n)*5} cm`:'As it is'},
 {key:'hand',label:'Tools sit',...pick(['right','left'],['On the right','On the left'])},{key:'picture',label:'Picture',...pick([.8,1,1.2],['Smoothest','Balanced','Sharpest'])},
 {key:'mode',label:'Night',...pick(Object.keys(MODES),Object.values(MODES).map(m=>m.name))},{key:'slot',label:'Save',...pick([1,2,3],['Book 1','Book 2','Book 3'])},
 {key:'speed',label:'Speed readout',...pick([false,true],['Hidden','Shown'])}
];
export const DEFAULTS={music:8,effects:10,buzz:2,height:0,hand:'right',picture:1,mode:'normal',slot:1,speed:false};
export function validSettings(raw){const out={...DEFAULTS};for(const r of ROWS){const v=raw?.[r.key];if(r.list?r.list.includes(v):Number.isInteger(v)&&v>=r.min&&v<=r.max)out[r.key]=v;}return out;}
export function step(settings,key,by){const r=ROWS.find(q=>q.key===key);if(!r)return settings;const v=settings[key];return {...settings,[key]:r.list?r.list[(r.list.indexOf(v)+by+r.list.length)%r.list.length]:Math.max(r.min,Math.min(r.max,v+by))};}
export const shown=(r,v)=>r.list?r.names[r.list.indexOf(v)]:r.show(v);
export function loadSettings(){try{return validSettings(JSON.parse(localStorage.getItem(KEY)||'{}'));}catch{return {...DEFAULTS};}}
export function keepSettings(s){try{localStorage.setItem(KEY,JSON.stringify(s));}catch{}}
export const slotKey=(base,slot)=>slot>1?`${base}-book${slot}`:base;
