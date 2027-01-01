import * as T from './vendor/three.module.js';
import {celMaterial,inkEdges} from './cel.js?v=0.37.0';
import {SHAPES} from './parcel-layout.js?v=0.37.0';
import {mergeStatic} from './static-merge.js?v=0.37.0';

// The Choir and the Thing That Wasn't Sent: what they look like while they fight.
export const SIDES={front:[0,0,1],back:[0,0,-1],left:[-1,0,0],right:[1,0,0]};
const lit=new T.MeshBasicMaterial({color:'#ffcf7a'}),dark=new T.MeshBasicMaterial({color:'#0d0a14'}),iris=new T.MeshBasicMaterial({color:'#ffd873'});for(const m of [lit,dark,iris])m.userData.shared=true;
const quiet=o=>{o.raycast=()=>{};return o;};
// Round chapel windows and a little bell on the roof.
export function addChapel(visual,spec){
 const S=SHAPES[spec.shape],g=new T.Group();visual.add(g);
 for(const z of [1,-1]){const ring=new T.Mesh(new T.TorusGeometry(.048,.008,6,22),celMaterial('#3a2529')),pane=new T.Mesh(new T.CircleGeometry(.046,20),lit),bar=(w,h)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,.005),celMaterial('#3a2529'));m.position.set(0,.135,z*(S.depth/2+.005));g.add(m);};ring.position.set(0,.135,z*(S.depth/2+.004));pane.position.set(0,.135,z*(S.depth/2+.003));if(z<0)pane.rotation.y=Math.PI;g.add(ring,pane);bar(.008,.09);bar(.09,.008);}
 const post=(x,z)=>{const m=new T.Mesh(new T.BoxGeometry(.010,.075,.010),celMaterial('#5b4030'));m.position.set(x,.315,z);g.add(m);};post(-.032,0);post(.032,0);
 const cap=new T.Mesh(new T.ConeGeometry(.058,.045,4),celMaterial('#5b4030'));cap.position.y=.372;cap.rotation.y=Math.PI/4;g.add(cap);inkEdges(cap,.0025);const bell=new T.Mesh(new T.CylinderGeometry(.010,.026,.038,10),celMaterial('#e0b657'));bell.position.y=.325;g.add(bell);
 g.traverse(quiet);visual.userData.chapel={bell};
}
export function animateChapel(visual,t,sung){const c=visual?.userData.chapel;if(!c)return;c.bell.rotation.z=.45*Math.sin(t*9)*sung;lit.color.setRGB(1,.68+.16*sung,.32+.25*sung).multiplyScalar(.62+.38*sung);}
// Two eyes that open as it gets angrier. They sit where every shape is solid.
export function addEyes(visual,spec){
 const S=SHAPES[spec.shape],g=new T.Group();g.position.set(S.label[0],S.label[1]+.03,S.depth/2+.006);
 for(const x of [-.032,.032]){const e=new T.Mesh(new T.SphereGeometry(.016,10,6),iris),p=new T.Mesh(new T.SphereGeometry(.007,8,6),dark);e.scale.z=p.scale.z=.25;p.scale.y=1.6;p.position.z=.003;e.position.x=p.position.x=x;g.add(e,p);}
 g.traverse(quiet);visual.add(g);visual.userData.eyes=g;return g;
}
// Music you can also see: notes drift from the side that is singing. Sweet ones are gold, sour ones red.
export function createChoirNotes(parcel){
 const root=new T.Group();root.visible=false;const art=(color,flat)=>{const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d');x.strokeStyle='#15101c';x.fillStyle=color;x.lineWidth=7;x.beginPath();x.ellipse(36,70,17,12,-.35,0,7);x.stroke();x.fill();x.lineWidth=13;x.beginPath();x.moveTo(50,66);x.lineTo(50,18);x.stroke();x.strokeStyle=color;x.lineWidth=6;x.stroke();x.beginPath();x.moveTo(50,18);x.quadraticCurveTo(72,24,70,flat?52:44);x.stroke();const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return new T.SpriteMaterial({map:t,transparent:true,depthWrite:false});};
 const kinds={sweet:art('#ffdf8e'),sour:art('#e0664f',1)},pool=Array.from({length:12},()=>{const s=quiet(new T.Sprite(kinds.sweet.clone()));s.visible=false;root.add(s);return {s,age:9,v:new T.Vector3()};}),from=new T.Vector3(),out=new T.Vector3();let next=0;
 return {root,
  // World position and direction of a side.
  place(side,spec,point,direction){parcel.updateWorldMatrix(true,false);const S=SHAPES[spec.shape],d=SIDES[side],w=Math.max(...S.points.map(p=>p[0]));point.set(d[0]*w,-.03,d[2]*S.depth/2).applyMatrix4(parcel.matrixWorld);direction.set(...d).transformDirection(parcel.matrixWorld);return point;},
  emit(side,spec,sour){const n=pool[next++%pool.length];this.place(side,spec,from,out);n.age=0;n.s.material.map=kinds[sour?'sour':'sweet'].map;n.s.position.copy(from).addScaledVector(out,.03);n.v.copy(out).multiplyScalar(.16).add(out.set((Math.random()-.5)*.05,.09,(Math.random()-.5)*.05));n.s.material.rotation=(Math.random()-.5)*.5;},
  update(dt){let any=false;for(const n of pool){n.age+=dt;const t=n.age/1.5;n.s.visible=t<1;if(!n.s.visible)continue;any=true;n.s.position.addScaledVector(n.v,dt);n.v.multiplyScalar(Math.exp(-dt*.8));n.s.scale.setScalar(.075*Math.min(1,t*6)*(1+t*.25));n.s.material.opacity=Math.min(1,(1-t)*2.2);}root.visible=any;},
  clear(){for(const n of pool)n.age=9;root.visible=false;}
 };
}
// Three boxes in a row. Two are parcels. One is breathing.
export const PLACES=[[-.62,1.50,-.62],[-.12,1.50,-.62],[.38,1.50,-.62]];
export function createLineup({onPick,onGrowl,onRustle}){
 const root=new T.Group(),slots=[],targets=[],proxy=new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,colorWrite:false}),bounds=new T.Box3();root.visible=false;let spec=null,key=null,time=0,blink=3,rustle=4,drop=0;
 PLACES.forEach(([x,y,z],i)=>{const g=new T.Group();g.position.set(x,y,z);g.rotation.y=-.22-(x+.12)*.45;g.rotation.x=.07;const body=new T.Group();body.scale.setScalar(.72);g.add(body);const hit=new T.Mesh(new T.BoxGeometry(.44,.56,.40),proxy);hit.userData.run=()=>onPick(i);g.add(hit);root.add(g);slots.push({g,body,hit,shake:0});targets.push(hit);});
 return {root,targets,get active(){return !!spec;},
  sync(next,build,dispose){const now=next?.lineup||null;if(now===key)return;key=now;spec=now?next:null;root.visible=!!now;for(const s of slots){if(s.body.children.length)dispose(s.body);s.eyes=null;}if(!now)return;drop=0;blink=2.5+Math.random()*2.5;rustle=2+Math.random()*3;
   slots.forEach((s,i)=>{const v=build(now[i]);s.body.add(v);if(i===next.odd){s.eyes=addEyes(v,now[i]);s.eyes.visible=false;}});},
  touch(point){if(!spec)return null;for(const t of targets){bounds.setFromObject(t);if(bounds.distanceToPoint(point)<.01)return t;}return null;},
  at(i){return PLACES[i];},
  // Tells: slow breathing all the time, a soft growl, and eyes that open now and then.
  update(dt,anger){if(!spec)return;time+=dt;drop+=dt;blink-=dt;rustle-=dt;const t=Math.min(1,drop/.4);
   slots.forEach((s,i)=>{s.shake=Math.max(0,s.shake-dt);const odd=i===spec.odd,breath=odd?1+(.028+.02*anger)*Math.sin(time*2.1):1;s.body.scale.set(.72*(odd?1+(breath-1)*.6:1),.72*breath,.72*(odd?1+(breath-1)*.6:1));s.body.position.y=.30*(1-t)*(1-t);s.body.rotation.z=Math.sin(time*55)*.03*Math.min(1,s.shake*3);});
   if(blink<=0){const s=slots[spec.odd];if(s.eyes){s.eyes.visible=blink>-.55;s.eyes.scale.y=Math.max(.08,Math.sin(Math.min(1,-blink/.55)*Math.PI));}if(blink<-.6){blink=4.5-2*anger+Math.random()*2.5;if(s.eyes)s.eyes.visible=false;onGrowl(PLACES[spec.odd]);}}
   // The others are only ever nudged by it, never alive.
   if(rustle<=0){rustle=4+Math.random()*4;const i=[0,1,2].filter(k=>k!==spec.odd)[Math.random()<.5?0:1];slots[i].shake=.35;onRustle(PLACES[i]);}
  }};
}
// Keepsakes for the sanctuary stand.
export function createKeepsakes(){
 const choir=new T.Group(),unsent=new T.Group(),box=(p,x,y,z,w,h,d,c)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),celMaterial(c));m.position.set(x,y,z);p.add(m);inkEdges(m,.0025);return m;};
 box(choir,0,.07,0,.15,.14,.13,'#a892bd');const roof=new T.Mesh(new T.CylinderGeometry(.005,.118,.09,4),celMaterial('#5b4030'));roof.rotation.y=Math.PI/4;roof.position.y=.185;choir.add(roof);inkEdges(roof,.003);const pane=new T.Mesh(new T.CircleGeometry(.026,16),new T.MeshBasicMaterial({color:'#ffcf7a'}));pane.position.set(0,.085,.0665);choir.add(pane);const bell=new T.Mesh(new T.CylinderGeometry(.008,.022,.03,10),celMaterial('#e0b657'));bell.position.y=.245;choir.add(bell);
 box(unsent,0,.006,0,.22,.012,.17,'#b58a5c');for(const [x,z,w,d,a,b] of [[-.155,0,.10,.17,0,.5],[.155,0,.10,.17,0,-.5],[0,.13,.22,.10,-.45,0],[0,-.13,.22,.10,.45,0]]){const m=box(unsent,x,.022,z,w,.007,d,'#a87c50');m.rotation.set(a,0,b);}const eye=new T.Mesh(new T.SphereGeometry(.016,10,6),new T.MeshBasicMaterial({color:'#ffd873'}));eye.scale.y=.25;eye.position.set(.04,.014,0);const eye2=eye.clone();eye2.position.x=-.04;unsent.add(eye,eye2);
 mergeStatic(choir);mergeStatic(unsent);return {choir,unsent};
}
