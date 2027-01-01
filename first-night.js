import {layout} from './parcel-layout.js?v=0.37.0';
// The first night: the shop teaches itself, one parcel at a time. No clock, no coins, nothing to lose.
// The notes are from whoever had this job before.
export const LESSON=[
 {key:'note',vr:'PICK ME UP',pc:'CLICK ME',say:''},
 {key:'turn',type:'safe',expect:'turn',face:1,vr:'Hold the box with grip, and turn it all the way round.',pc:'Drag the box, and turn it all the way round.',say:'If you found this, I did not come back. The parcels still will.'},
 {key:'stamp',type:'safe',expect:'stamp',keep:true,vr:'Grip the stamp with your other hand and press it on.',pc:'Click the stamp.',say:'No real mark on any side? Then it is only post.'},
 {key:'curse',type:'curse',expect:'curse',vr:'Grip the purple pouch and press it to the box.',pc:'Click the purple pouch.',say:'One unbroken spiral. That is a curse.',then:{vr:'Grip the glowing tin, hold it over the box, let go.',pc:'Drag the glowing tin over the box and let go.',say:'Match the color of the splash.'}},
 {key:'monster',type:'monster',expect:'monster',vr:'Press the wrapped bait to the box.',pc:'Click the wrapped bait.',say:'Three tears in the tape. It is awake in there.',then:{vr:'Grab its jaws when the needle is in the green. Three times.',pc:'Click its panel when the needle is in the green. Three times.',say:'Do not let it see you hurry.'}},
 {key:'demon',type:'demon',expect:'demon',vr:'Press the star ward to the box.',pc:'Click the star ward.',say:'An eye with a pupil. It looked at me first.',then:{vr:'Point at the gold light, hold the trigger, follow the line.',pc:'Hold the mouse on the gold light and follow the line.',say:'One line. Do not lift your hand.'}},
 {key:'paw',type:'chibi',expect:'chibi',vr:'Press the bell to the box.',pc:'Click the bell.',say:'Four muddy toes. Not everything out there is cruel.',then:{vr:'Listen. Then touch the paws in the same order.',pc:'Listen. Then click the paws in the same order.',say:'It only wants to go home.'}},
 {key:'lookalike',type:'safe',expect:'stamp',fake:{mark:'curse',variant:'rings'},vr:'Compare it with the hanging card. Then stamp it.',pc:'Compare it with the hanging card. Then stamp it.',say:'A spiral? Look twice. Separate rings mean nothing.'},
 {key:'mistake',type:'demon',expect:'wrong',vr:'Use any WRONG tool on this one, on purpose.',pc:'Click any WRONG tool, on purpose.',say:'One last thing. Get it wrong once, while it costs nothing.'},
 {key:'end',vr:'Listen. The door.',pc:'Listen. The door.',say:'A candle went out. At none, the box bursts. Somebody is knocking now, and I have to —'}
];
// Pick an id whose mark lands on the wanted side, so the first ones are easy to see.
export function lessonParcel(step,patience,run=0){
 const s=LESSON[step],shape=[0,0,0,0,2,0,1,0,2][step]??0,style=['card','card','card','card','kraft','card','tube','kraft','card'][step]||'card',face=s.face??0;let spec;
 for(let n=0;n<400;n++){spec={id:`first-${run}-${step}-${n}`,lesson:true,type:s.type,shape,style,stage:0,hidden:false,sense:null,trait:null,second:null,expressLeft:0,only:s.fake||null,patience,confirmed:false};const d=layout(spec).decals.find(q=>q.kind==='mark');if(!d&&!s.fake&&s.type==='safe'||d&&d.face===face)break;}
 return spec;
}
