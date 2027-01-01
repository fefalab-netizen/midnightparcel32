import * as T from './vendor/three.module.js';
import {celMaterial,inkEdges} from './cel.js?v=0.37.0';
import {SHAPES,SEAM,faces,onFace} from './parcel-layout.js?v=0.37.0';

// The boss's own parts: a glowing seam with something looking out, a plank that says what it is doing,
// two-handed turning, and the keepsake it leaves behind.
const glow=new T.MeshBasicMaterial({color:'#b06cff'}),pit=new T.MeshBasicMaterial({color:'#07050c'}),iris=new T.MeshBasicMaterial({color:'#ffd873'});
for(const m of [glow,pit,iris])m.userData.shared=true;
export function addSeam(visual,spec){
 const S=SHAPES[spec.shape],w=Math.max(...S.points.map(p=>p[0]))*2,d=S.depth,g=new T.Group();g.position.y=SEAM;
 const gap=new T.Mesh(new T.BoxGeometry(w+.004,1,d+.004),pit),rim=new T.Mesh(new T.BoxGeometry(w+.002,1,d+.002),glow);g.add(gap,rim);
 const eyes=new T.Group();eyes.position.z=d/2+.004;for(const x of [-.055,.055]){const e=new T.Mesh(new T.SphereGeometry(.013,10,6),iris),p=new T.Mesh(new T.SphereGeometry(.006,8,6),pit);e.scale.z=.25;p.scale.set(.6,1.5,.3);p.position.z=.003;e.position.x=p.position.x=x;eyes.add(e,p);}
 g.add(eyes);g.traverse(o=>{o.raycast=()=>{};});visual.add(g);visual.userData.seam={gap,rim,eyes};
}
let blink=2;
// `open` is how far it has forced the lid, 0 to 1.
export function animateSeam(visual,time,dt,open){
 const s=visual?.userData.seam;if(!s)return;const wide=.006+.020*open+.0015*Math.sin(time*2.4);s.gap.scale.y=wide;s.rim.scale.y=wide+.006;
 blink-=dt;if(blink<-.16)blink=1.4+Math.random()*3.5;const lid=blink<0?.08:1;s.eyes.visible=open>.22;s.eyes.scale.y=lid*Math.min(1,open*1.5);s.eyes.position.x=Math.sin(time*.9)*.07;
 glow.color.setRGB(.42+.38*open,.18-.08*open,.85-.35*open).multiplyScalar(.75+.25*Math.sin(time*(2+open*7)));
}
// Where the real mark is facing, in the parcel's own space.
export function realMark(visual,spec){
 const l=visual?.userData.layout,d=l?.decals.find(q=>q.real);if(!d)return null;const e=onFace(spec.shape,faces(spec.shape)[d.face],d.u,d.v);return {point:new T.Vector3(...e.p),normal:new T.Vector3(...e.n)};
}
export function createBossPlank(){
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=176;const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
 const root=new T.Mesh(new T.PlaneGeometry(.66,.1134),new T.MeshBasicMaterial({map:texture,transparent:true}));root.raycast=()=>{};root.visible=false;let shown='';
 return {root,show(text,level,held){const n=Math.round(Math.max(0,Math.min(1,level))*24),key=text+n+held;if(key===shown)return;shown=key;const c=canvas.getContext('2d'),hot=n>15;c.clearRect(0,0,1024,176);c.fillStyle='#1d1626';c.fillRect(0,0,1024,176);c.strokeStyle=hot?'#d9715f':'#9a7bb8';c.lineWidth=8;c.strokeRect(5,5,1014,166);
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=hot?'#ffb3a1':held?'#a8e6ad':'#f0dcb4';c.font='bold 54px Georgia,serif';c.fillText(text,512,60,960);c.fillStyle='#3a2c46';c.fillRect(60,112,904,34);c.fillStyle=hot?'#e0664f':'#a874dc';c.fillRect(60,112,904*n/24,34);texture.needsUpdate=true;}};
}
// A box too big for one hand. One hand only nudges it; two hands turn it like a wheel, in any direction.
export function createHeavyTurn(parcel){
 const hands=new Map(),now=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),q=new T.Quaternion(),d=new T.Quaternion(),axis=new T.Vector3(),X=new T.Vector3(1,0,0),Y=new T.Vector3(0,1,0);
 const turn=(ax,angle)=>{if(Math.abs(angle)>1e-5)parcel.quaternion.premultiply(q.setFromAxisAngle(ax,angle));return Math.abs(angle);};
 return {get count(){return hands.size;},holding:c=>hands.has(c),
  grab(c,grip){const h={grip,p:new T.Vector3(),q:new T.Quaternion()};grip.getWorldPosition(h.p);grip.getWorldQuaternion(h.q);hands.set(c,h);},
  release(c){return hands.delete(c);},clear(){hands.clear();},
  // Returns how far the box turned, for its groan.
  update(){
   const list=[...hands.values()];let moved=0;
   if(list.length===1){const h=list[0];h.grip.getWorldPosition(now);moved=turn(Y,T.MathUtils.clamp((now.x-h.p.x)*2.6,-.2,.2))+turn(X,T.MathUtils.clamp((h.p.y-now.y)*2.6,-.2,.2));}
   else if(list.length===2){const [l,r]=list;a.subVectors(r.p,l.p).normalize();r.grip.getWorldPosition(now);b.copy(now);l.grip.getWorldPosition(now);b.sub(now).normalize();
    const angle=a.angleTo(b);axis.crossVectors(a,b);if(axis.lengthSq()>1e-10)moved+=turn(axis.normalize(),Math.min(.3,angle*1.7));
    let twist=0;for(const h of list){h.grip.getWorldQuaternion(d);d.multiply(q.copy(h.q).invert());let t=2*Math.atan2(d.x*b.x+d.y*b.y+d.z*b.z,d.w);if(t>Math.PI)t-=Math.PI*2;if(t<-Math.PI)t+=Math.PI*2;twist+=t/2;}moved+=turn(b,T.MathUtils.clamp(twist*1.5,-.3,.3));}
   for(const h of list){h.grip.getWorldPosition(h.p);h.grip.getWorldQuaternion(h.q);}return moved;
  }};
}
// Sanctuary keepsake: the three boxes, open and harmless, one inside the next.
export function createTrophyStand(){
 const root=new T.Group();root.name='trophy-stand';const block=(p,x,y,z,w,h,d,color,surface)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),celMaterial(color,surface));m.position.set(x,y,z);p.add(m);inkEdges(m,.003);return m;};
 block(root,0,.66,0,.92,.05,.34,'#86715a','wood');for(const x of [-.38,.38])block(root,x,.32,0,.06,.64,.26,'#625644','wood');
 const nesting=new T.Group();nesting.position.set(-.27,.685,0);root.add(nesting);
 [[0,0,.24,'#8d7392'],[.20,.06,.15,'#a5707f'],[.33,.10,.09,'#b79fcb']].forEach(([x,z,s,color])=>{const t=s*.09;block(nesting,x,t/2,z,s,t,s,color);for(const k of [-1,1]){block(nesting,x+k*(s-t)/2,s*.36,z,t,s*.66,s,color);block(nesting,x,s*.36,z+k*(s-t)/2,s-t*2,s*.66,t,color);}const lid=block(nesting,x-s*.30,s*.34,z+s*.60,s*1.02,t,s*1.02,color);lid.rotation.x=1.25;});
 const ember=new T.Mesh(new T.SphereGeometry(.014,10,8),iris);ember.position.set(.33,.05,.10);nesting.add(ember);
  block(root,0,.26,0,.86,.03,.30,'#86715a','wood');
 return {root,nesting};
}
