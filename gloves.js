import * as T from './vendor/three.module.js';
import {celRamp} from './cel.js?v=0.37.0';

// The player's hands: one skinned mesh and one ink outline per glove, so a pair costs four draws.
// Glove space: fingers point along -Z, the back of the hand is +Y, and a right thumb is on -X.
export const GLOVES={
 cream:{name:'Worn cream',base:'#e9dcbd',palm:'#d6c49d',trim:'#8d5f4c',stitch:'#6b4f3f',how:'Yours from the start.'},
 leather:{name:'Night leather',base:'#4d3b47',palm:'#3b2d38',trim:'#b08a4a',stitch:'#c9a45f',how:'Yours from the start.'},
 wool:{name:'Striped wool',base:'#9c3f3c',palm:'#8a3634',trim:'#e6d7b8',stitch:'#e6d7b8',stripes:'#e6d7b8',price:90,how:'90 coins.'},
 stars:{name:'Star map',base:'#33406f',palm:'#29335a',trim:'#c9a45f',stitch:'#e9d6a0',dots:'#ffe19a',price:160,how:'160 coins.'},
 cardboard:{name:'Cardboard',base:'#b58a5c',palm:'#a1784d',trim:'#dcc79a',stitch:'#5a4030',boxy:true,boss:'nesting',how:'Beat the Nesting Box.'},
 ghost:{name:'Somebody else’s',base:'#cbb8ff',palm:'#a892e6',trim:'#f3ecff',stitch:'#8d74d0',glow:true,boss:'all',how:'Beat all three bosses.'}
};
const FINGERS=[[-.032,.94],[-.0108,1.04],[.0108,1],[.0315,.80]],P1=.040,P2=.036,R=.0122;
const ink=new T.MeshBasicMaterial({color:'#0b0d16',side:T.BackSide}),cloth=new T.MeshToonMaterial({vertexColors:true,gradientMap:celRamp,emissive:'#ffffff',emissiveIntensity:.0});
// A little of the glove's own color always shows, so hands never vanish in a dark shop.
cloth.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vColor.rgb*.13;');};
const spirit=new T.MeshToonMaterial({vertexColors:true,gradientMap:celRamp});spirit.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vColor.rgb*.55;');};spirit.customProgramCacheKey=()=>'glove-glow';cloth.customProgramCacheKey=()=>'glove';
// The see-through hand is drawn in two passes, so its own joints never show through it.
const shade=new T.MeshToonMaterial({color:'#cdbcff',emissive:'#a993f0',emissiveIntensity:.9,gradientMap:celRamp,transparent:true,opacity:.66,depthWrite:false}),mask=new T.MeshBasicMaterial({colorWrite:false});
for(const m of [ink,cloth,spirit,shade,mask])m.userData.shared=true;
const cache=new Map();
function build(key,left){
 const id=key+left;if(cache.has(id))return cache.get(id);const g=GLOVES[key],pos=[],nor=[],col=[],hull=[],si=[],sw=[],idx=[],v=new T.Vector3(),n=new T.Vector3(),nm=new T.Matrix3(),paint=new T.Color();
 const add=(geo,m,bone,color,outline=.0021)=>{const p=geo.attributes.position,q=geo.attributes.normal,o=pos.length/3;nm.getNormalMatrix(m);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);n.fromBufferAttribute(q,i).applyMatrix3(nm).normalize();pos.push(v.x,v.y,v.z);nor.push(n.x,n.y,n.z);hull.push(v.x+n.x*outline,v.y+n.y*outline,v.z+n.z*outline);paint.set(typeof color==='function'?color(v):color);col.push(paint.r,paint.g,paint.b);si.push(bone,0,0,0);sw.push(1,0,0,0);}const I=geo.index;for(let i=0;i<I.count;i++)idx.push(o+I.getX(i));};
 const at=(x,y,z,rx=0,ry=0,rz=0,s=[1,1,1])=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(...s)),round=g.boxy?4:8;
 const palm=new T.SphereGeometry(1,14,10);{const p=palm.attributes.position,k=g.boxy?.28:.62;for(let i=0;i<p.count;i++)p.setXYZ(i,...[p.getX(i),p.getY(i),p.getZ(i)].map(a=>Math.sign(a)*Math.abs(a)**k));palm.computeVertexNormals();}
 add(palm,at(0,0,.006,0,0,0,[.0435,.0165,.046]),0,p=>p.y<-.004?g.palm:g.base);
 // The heel of the thumb.
 add(new T.SphereGeometry(1,10,6),at(-.030,-.007,.018,0,.35,0,[.020,.016,.030]),0,g.palm);
 // Three sewn darts on the back of the hand.
 for(const x of [-.021,0,.021])add(new T.CapsuleGeometry(.0017,.030,2,6),at(x,.0168,.000,Math.PI/2),0,g.stitch,.0004);
 // Cuff: a flared sleeve and a rolled edge.
 const sleeve=new T.CylinderGeometry(.034,.041,.044,14,1,false);add(sleeve,at(0,-.001,.066,Math.PI/2,0,0,[1,1,.74]),0,g.base);const roll=new T.TorusGeometry(.0385,.0068,6,14);add(roll,at(0,-.001,.088,0,0,0,[1,.76,1]),0,g.trim);add(new T.TorusGeometry(.0335,.0030,4,14),at(0,-.001,.047,0,0,0,[1,.72,1]),0,g.trim,.0008);
 const bones=[new T.Vector3()],parents=[-1];
 const limb=(x,y,z,len,r,bone,tip)=>{const c=new T.CapsuleGeometry(r,len,3,round,1);add(c,at(x,y,z-len/2,Math.PI/2),bone,g.base);if(g.stripes)for(const k of [.25,.75])add(new T.TorusGeometry(r*.92,r*.28,4,10),at(x,y,z-len*k),bone,g.stripes,.0004);};
 if(g.stripes)for(const z of [.058,.073])add(new T.TorusGeometry(z<.06?.0365:.0385,.0032,4,14),at(0,-.001,z,0,0,0,[1,.75,1]),0,g.stripes,.0004);
 FINGERS.forEach(([x,k],i)=>{const a=1+i*2,z=-.040+(i===3?.005:i===0?.002:0);bones.push(new T.Vector3(x,.0015,z),new T.Vector3(x,.0015,z-P1*k));parents.push(0,a);limb(x,.0015,z,P1*k,R,a);limb(x,.0015,z-P1*k,P2*k,R*.95,a+1,true);if(g.boxy)add(new T.BoxGeometry(R*2.05,R*.5,R*1.1),at(x,.0095,z-P1*k*.5),a,g.trim,.0008);});
 // Thumb, built pointing forward and turned outwards by its first joint.
 bones.push(new T.Vector3(-.036,-.006,.014),new T.Vector3(-.036,-.006,.014-.034));parents.push(0,9);limb(-.036,-.006,.014,.034,R*1.12,9);limb(-.036,-.006,-.020,.028,R*1.02,10,true);
 if(g.dots)for(const [x,z,b] of [[-.027,-.018,0],[.010,.026,0],[.029,-.006,0],[-.012,-.030,0],[-.032,-.055,1],[.011,-.060,5],[-.011,-.090,4],[.018,.064,0],[-.020,.070,0]])add(indexed(new T.OctahedronGeometry(.0036,0)),at(x,b?.0135:z>.05?.0262:.0175,z),b,g.dots,.0005);
 const side=left?-1:1;if(left){for(const a of [pos,nor,hull])for(let i=0;i<a.length;i+=3)a[i]=-a[i];for(let i=0;i<idx.length;i+=3)[idx[i+1],idx[i+2]]=[idx[i+2],idx[i+1]];}
 const make=p=>{const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('normal',new T.Float32BufferAttribute(nor,3));q.setAttribute('color',new T.Float32BufferAttribute(col,3));q.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));q.setAttribute('skinWeight',new T.Float32BufferAttribute(sw,4));q.setIndex(idx);return q;};
 const out={body:make(pos),outline:make(hull),bones:bones.map(b=>new T.Vector3(b.x*side,b.y,b.z)),parents};cache.set(id,out);return out;
}
function indexed(g){g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i));return g;}
// Each pose: how far index, middle, ring, little and thumb are curled, and how wide the fingers spread.
export const POSES={rest:[.24,.32,.38,.42,.25,.10],point:[.0,.82,.88,.90,.75,0],fist:[.86,.92,.94,.95,.80,0],flat:[.02,.02,.03,.05,.05,.35],hold:[.20,.20,.22,.26,.10,.22],wrap:[.60,.66,.70,.72,.55,.04],press:[.0,.0,.0,.0,.0,.5]};
export function createGlove(left=false,key='cream',ghost=false){
 const root=new T.Group(),joints=[],bend=POSES.rest.slice(),tip=new T.Vector3();let body,outline,under,skeleton,current='';
 function wear(next){if(next===current||!GLOVES[next])return;current=next;const d=build(next,left);if(!joints.length){d.bones.forEach((b,i)=>{const j=new T.Bone(),p=d.parents[i];j.position.copy(b);if(p>=0)j.position.sub(d.bones[p]);joints.push(j);(p<0?root:joints[p]).add(j);});root.updateMatrixWorld(true);skeleton=new T.Skeleton(joints);}
  body?.removeFromParent();outline?.removeFromParent();under?.removeFromParent();const mat=ghost?shade:GLOVES[next].glow?spirit:cloth,bind=m=>{const pose=joints.map(j=>j.rotation.clone());joints.forEach(j=>j.rotation.set(0,0,0));m.frustumCulled=false;m.raycast=()=>{};root.add(m);m.bind(skeleton,new T.Matrix4());joints.forEach((j,i)=>j.rotation.copy(pose[i]));return m;};
  body=bind(new T.SkinnedMesh(d.body,mat));if(!ghost)outline=bind(new T.SkinnedMesh(d.outline,ink));if(ghost){under=bind(new T.SkinnedMesh(d.body,mask));under.renderOrder=11;body.renderOrder=12;}}
 // Inverse bind matrices must be taken relative to the glove, wherever it is in the world.
 const s=left?-1:1;
 function apply(){for(let i=0;i<4;i++){const c=bend[i],a=joints[1+i*2],b=joints[2+i*2];a.rotation.set(-c*1.45,s*(1.5-i)*.16*bend[5],0);b.rotation.set(-c*1.62,0,0);}const t=bend[4];joints[9].rotation.set(-.30-t*.55,s*(.85-t*1.05),s*(-.2));joints[10].rotation.set(-.15-t*.75,s*(-.10-t*.55),0);}
 {const was=root.matrixWorld.clone();root.matrixWorld.identity();wear(key);root.matrixWorld.copy(was);}apply();
 return {root,left,wear,get key(){return current;},
  pose(target,dt,speed=18){const k=1-Math.exp(-dt*speed);for(let i=0;i<6;i++)bend[i]+=(target[i]-bend[i])*k;apply();},
  // Where the index finger ends, in the world.
  tip(out=tip){root.updateWorldMatrix(true,true);return out.set(0,0,-P2*.94-R).applyMatrix4(joints[2].matrixWorld);},
  get bend(){return bend;}
 };
}
const q=new T.Quaternion(),f=new T.Vector3(),b=new T.Vector3(),x=new T.Vector3(),z=new T.Vector3(),m=new T.Matrix4(),pq=new T.Quaternion();
// Sit the glove in the grip so a straight index finger runs along the pointing ray.
export function seatGlove(glove,grip,aim){
 grip.updateWorldMatrix(true,false);aim.updateWorldMatrix(true,false);f.set(0,0,-1).transformDirection(aim.matrixWorld);b.set(glove.left?-1:1,0,0).transformDirection(grip.matrixWorld);z.copy(f).negate();b.addScaledVector(z,-b.dot(z)).normalize();x.crossVectors(b,z);m.makeBasis(x,b,z);q.setFromRotationMatrix(m);grip.getWorldQuaternion(pq).invert();glove.root.quaternion.copy(pq.multiply(q));glove.root.position.set(0,.020,.022).applyQuaternion(glove.root.quaternion);
}
// Turn controller buttons into fingers. Quest reports touches as well as presses.
export function readPose(source,{holding='',palm=false}={},out=[]){
 const pad=source?.gamepad,B=pad?.buttons||[],t=B[0]?.value||0,g=B[1]?.value||0,onTrigger=t>0||!!B[0]?.touched,thumb=[3,4,5,6].some(i=>B[i]?.touched||B[i]?.pressed);
 if(palm)return Object.assign(out,POSES.press);if(holding==='box')return Object.assign(out,POSES.hold);if(holding==='tool')return Object.assign(out,POSES.wrap);
 const r=POSES.rest,k=POSES.fist;for(let i=0;i<6;i++)out[i]=r[i]+(k[i]-r[i])*g;
 out[0]=onTrigger?.26+.58*t:g>.25?.0:.06;out[4]=thumb?.55+.25*g:.12+.45*g;if(!onTrigger&&g<=.25)for(let i=1;i<4;i++)out[i]=.55;return out;
}
// Which pairs the save may wear.
export const gloveOwned=(save,key)=>{const g=GLOVES[key];return !!g&&(!g.price&&!g.boss||save.gloves.includes(key)||(g.boss==='all'?Object.values(save.trophies).every(Boolean):!!g.boss&&save.trophies[g.boss]));};
