import * as T from './vendor/three.module.js';
import {celRamp,inkEdges} from './cel.js?v=0.37.0';
import {SHAPES,STYLES,faces,onFace,layout} from './parcel-layout.js?v=0.37.0';
import {paintAtlas,paintMaterial,paintSecretAtlas} from './parcel-paint.js?v=0.37.0';
import {secretInk} from './uv-lantern.js?v=0.37.0';

// Turns a layout into meshes. A whole parcel is at most six draws:
// body, ink outline, worn edges, wrapping, wrapping outline, and one sheet of printed marks.
const rnd=s=>()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.lineCap=x.lineJoin='round';return [c,x];};
const tex=(c,repeat)=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.userData.shared=true;if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;return t;};
const keep=m=>{m.userData.shared=true;return m;},shared=mesh=>{mesh.userData.sharedGeometry=true;return mesh;};
const inkMaterial=keep(new T.MeshBasicMaterial({color:'#090d16'}));
export async function createParcelBuilder(){
 const {canvas,UV}=await paintAtlas(),atlas=tex(canvas);
 const decalMat=keep(new T.MeshToonMaterial({map:atlas,gradientMap:celRamp,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
 const secret=paintSecretAtlas(),secretTexture=tex(secret.canvas),secretMat=secretInk(secretTexture);
 const strapMat=keep(new T.MeshToonMaterial({vertexColors:true,gradientMap:celRamp}));
 const skins=new Map(),bodyMaterials=new Map();
 const skin=name=>{if(!skins.has(name))skins.set(name,tex(paintMaterial(name),true));return skins.get(name);};
 const bodyMaterial=(style,tint)=>{const key=style+tint;if(!bodyMaterials.has(key))bodyMaterials.set(key,keep(new T.MeshToonMaterial({map:skin(style),color:tint,gradientMap:celRamp})));return bodyMaterials.get(key);};
 const wearMaterials=['scuff','stitch'].map((k,q)=>{const [c0,c]=cv(1024,64),r=rnd(q+5);const g=c.createLinearGradient(0,0,0,64);g.addColorStop(0,'rgba(47,32,40,.34)');g.addColorStop(1,'rgba(47,32,40,0)');c.fillStyle=g;c.fillRect(0,0,1024,64);c.strokeStyle='#dcc095';c.globalAlpha=.75;for(let x=0;x<1000;){const l=8+r()*42;if(r()<.5){c.lineWidth=3+r()*6;c.beginPath();c.moveTo(x,7+r()*4);c.lineTo(Math.min(1016,x+l),7+r()*4);c.stroke();}x+=l+14;}if(q){c.globalAlpha=1;c.strokeStyle='#dcc38f';c.lineWidth=9;for(let x=8;x<1010;x+=42){c.beginPath();c.moveTo(x+4,38);c.lineTo(x+24,38);c.stroke();}}const t=tex(c0);t.wrapS=T.RepeatWrapping;return new T.MeshToonMaterial({map:t,gradientMap:celRamp,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});});
 const buf=()=>({p:[],n:[],u:[],i:[]}),geom=b=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(b.u,2));g.setIndex(b.i);return g;};
 const bodies={};
 function body(si){if(bodies[si])return bodies[si];const s=SHAPES[si],D=s.depth/2,F=faces(si),b=buf(),w=buf();
  for(const z of[1,-1]){const o=b.p.length/3;s.points.forEach(([x,y])=>{b.p.push(x,y,z*D);b.n.push(0,0,z);b.u.push((z*x+.5)*2,(y+.5)*2);});for(const t of T.ShapeUtils.triangulateShape(s.points.map(([x,y])=>new T.Vector2(x,y)),[]))z>0?b.i.push(o+t[0],o+t[1],o+t[2]):b.i.push(o+t[0],o+t[2],o+t[1]);}
  let along=0;for(const f of F.slice(2)){const o0=b.p.length/3;const st=[...f.run.segs.map(g=>g.s),f.run.len];const vertical=Math.abs(f.run.segs[0].t[1])>.35&&!f.curved;st.forEach((q,k)=>{const e=onFace(si,f,q,0);let n=e.n;if(f.curved){const a=f.run.segs[k-1]||(f.run.closed?f.run.segs.at(-1):null),c=f.run.segs[k]||(f.run.closed?f.run.segs[0]:null),t=[(a?.t[0]||0)+(c?.t[0]||0),(a?.t[1]||0)+(c?.t[1]||0)],l=Math.hypot(...t);n=[t[1]/l,-t[0]/l,0];}for(const v of[-D,D]){b.p.push(e.p[0],e.p[1],v);b.n.push(...n);vertical?b.u.push(-v*2*Math.sign(-e.t[1])+1,(e.p[1]+.5)*2):b.u.push((along+q)*2,v*2);}});for(let k=0;k<f.run.segs.length;k++){const q=o0+k*2;b.i.push(q,q+2,q+1,q+1,q+2,q+3);}along+=f.run.len;}
  // worn edge strips, mitred inside each face
  for(const f of F){const P=f.poly,n=P.length,W=.026,I=.0045,off=(d)=>P.map((q,j)=>{const a=P[(j+n-1)%n],c=P[(j+1)%n],nm=(u,v)=>{const l=Math.hypot(v[0]-u[0],v[1]-u[1]);return [-(v[1]-u[1])/l,(v[0]-u[0])/l];},n1=nm(a,q),n2=nm(q,c),k=d/Math.max(.4,1+n1[0]*n2[0]+n1[1]*n2[1]);return [q[0]+(n1[0]+n2[0])*k,q[1]+(n1[1]+n2[1])*k];}),A=off(I),B=off(I+W);let s0=0;
   P.forEach((q,j)=>{const m=(j+1)%n,l=Math.hypot(P[m][0]-q[0],P[m][1]-q[1]);if(f.curved&&f.run.closed&&j%2)return;const N=f.curved&&j%2===0?Math.ceil(l/.02):1;for(let e=0;e<N;e++){const o=w.p.length/3;for(const [t] of[[e/N],[(e+1)/N]])for(const [E,v] of[[A,1],[B,0]]){const u=E[j][0]+(E[m][0]-E[j][0])*t,vv=E[j][1]+(E[m][1]-E[j][1])*t,h=onFace(si,f,u,vv);w.p.push(...h.p.map((x,i)=>x+h.n[i]*.0008));w.n.push(...h.n);w.u.push((s0+l*t)*1.6,v);}w.i.push(o,o+2,o+1,o+1,o+2,o+3);}s0+=l;});}
  return bodies[si]={body:geom(b),wear:geom(w),ink:null};}
 const parts=[];const part=(g,color,m)=>{g=g.index?g.toNonIndexed():g;if(m)g.applyMatrix4(m);const n=g.attributes.position.count,c=new T.Color(color),A=new Float32Array(n*3);for(let i=0;i<n;i++)A.set([c.r,c.g,c.b],i*3);parts.push([g.attributes.position.array,g.attributes.normal.array,A]);};
 const mat=(x,y,z,rx=0,ry=0,rz=0,s=[1,1,1])=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(...s));
 const clip=(P,ax,c,keep)=>{const o=[];P.forEach((a,i)=>{const b=P[(i+1)%P.length],A=(a[ax]-c)*keep>=0,B=(b[ax]-c)*keep>=0;if(A)o.push(a);if(A!==B){const t=(c-a[ax])/(b[ax]-a[ax]);o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);}});return o;};
 function strap(si,s,color){const S=SHAPES[si],D=S.depth;let P;if(s.axis===2){const n=S.points.length;P=S.points.map((q,j)=>{const a=S.points[(j+n-1)%n],c=S.points[(j+1)%n],nm=(u,v)=>{const l=Math.hypot(v[0]-u[0],v[1]-u[1]);return [(v[1]-u[1])/l,-(v[0]-u[0])/l];},n1=nm(a,q),n2=nm(q,c),k=s.t/Math.max(.4,1+n1[0]*n2[0]+n1[1]*n2[1]);return [q[0]+(n1[0]+n2[0])*k,q[1]+(n1[1]+n2[1])*k];});}
  else{P=clip(clip(S.points,s.axis,s.at-s.w/2,1),s.axis,s.at+s.w/2,-1);const o=1-s.axis,m=(Math.min(...P.map(q=>q[o]))+Math.max(...P.map(q=>q[o])))/2;P=P.map(q=>{const v=[...q];v[o]+=Math.sign(q[o]-m)*s.t*1.25;return v;});}
  const d=s.axis===2?s.w:D+s.t*2,g=new T.ExtrudeGeometry(new T.Shape(P.map(q=>new T.Vector2(...q))),{depth:d,bevelEnabled:false,steps:1});g.translate(0,0,s.axis===2?s.at-d/2:-d/2);part(g,color);}
 function build(parcel){const l=layout(parcel);if(parcel.cleared)l.decals=l.decals.filter(d=>!(d.real&&d.mark===parcel.cleared));if(parcel.howled)l.decals=l.decals.filter(d=>d.kind!=='mark'||d.real);const st=STYLES[l.style],g=new T.Group(),B=body(l.shape),D=SHAPES[l.shape].depth/2,F=faces(l.shape),b=shared(new T.Mesh(B.body,bodyMaterial(l.style,l.tint)));g.add(b);
  if(!B.ink){inkEdges(b,.0028,32);B.ink=b.children[0].geometry;b.children[0].userData.sharedGeometry=true;}else{const edge=shared(new T.Mesh(B.ink,inkMaterial));edge.raycast=()=>{};b.add(edge);}
  g.add(shared(new T.Mesh(B.wear,wearMaterials[l.style==='leather'||l.style==='burlap'?1:0])));
  parts.length=0;const col={ribbon:l.accent,twine:'#cdb384',tape:'#a87c50',belts:'#3a2529',bands:l.style==='crate'?'#4a4d55':l.accent}[l.wrap];for(const s of l.straps)if(!s.seam)strap(l.shape,s,col);
  if(l.bow){const [x,y,s]=l.bow,z=D+(l.straps[0].t)+.004;for(const d of[-1,1]){part(new T.TorusGeometry(.025*s,.005*s,5,14),col,mat(x+d*.026*s,y+.008,z,0,0,d*.4,[1,.62,1]));part(new T.BoxGeometry(.007*s,.055*s,.005),col,mat(x+d*.017*s,y-.03*s,z,0,0,d*.45));}part(new T.SphereGeometry(.011*s,8,6),col,mat(x,y,z+.004));}
  for(const [x,y] of l.buckles){part(new T.BoxGeometry(.044,.044,.008),'#b8944f',mat(x,y,D+.009));part(new T.BoxGeometry(.022,.022,.010),'#3a2529',mat(x,y,D+.010));}
  if(parts.length){const G=new T.BufferGeometry();['position','normal','color'].forEach((k,i)=>{const n=parts.reduce((q,p)=>q+p[i].length,0),A=new Float32Array(n);let o=0;for(const p of parts){A.set(p[i],o);o+=p[i].length;}G.setAttribute(k,new T.BufferAttribute(A,3));});const m=new T.Mesh(G,strapMat);g.add(m);inkEdges(m,l.wrap==='tape'?.0011:.0016,40);}
  let q=buf();const quad=(d,key,w,h,lift,sheet=UV)=>{const f=F[d.face],uv=sheet[key],N=f.curved?12:1,c=Math.cos(d.roll),s=Math.sin(d.roll),o=q.p.length/3;for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){const x=(i/N-.5)*w,y=(j/N-.5)*h,e=onFace(l.shape,f,d.u+x*c-y*s,d.v+x*s+y*c);q.p.push(...e.p.map((v,k)=>v+e.n[k]*lift));q.n.push(...e.n);q.u.push(uv[0]+(uv[2]-uv[0])*i/N,uv[1]+(uv[3]-uv[1])*j/N);}for(let i=0;i<N;i++)for(let j=0;j<N;j++){const a=o+i*(N+1)+j;q.i.push(a,a+N+1,a+1,a+1,a+N+1,a+N+2);}};
  for(const d of l.decals){if(d.secret||d.kind==='window')continue;if(d.kind==='mark'){if(d.back)quad(d,'backing',d.w,d.h,.0016);quad(d,`${d.mark}-${d.variant}-${d.ink}`,d.w-d.pad*2,d.h-d.pad*2,.002);}else if(d.kind!=='sticker'||UV['s'+d.index])quad(d,d.kind==='sticker'?'s'+d.index:d.kind==='arrows'?'arrows-'+(d.ink||'dark'):d.kind,d.w,d.h,.0018);}
  if(q.i.length){const m=new T.Mesh(geom(q),decalMat);m.renderOrder=3;m.raycast=()=>{};g.add(m);}q=buf();for(const d of l.decals)if(d.secret)quad(d,`${d.mark}-${d.variant}`,d.w,d.h,.0024,secret.UV);if(q.i.length){const m=new T.Mesh(geom(q),secretMat);m.renderOrder=4;m.raycast=()=>{};g.add(m);}
  g.userData.layout=l;return g;}
 const pending=Object.keys(STYLES);
 return {build,
  // For the custodian's book.
  swatch:name=>skin(name).image,
  mark(c,type,x,y,s){const [u0,v0,u1,v1]=UV[`${type}-real-dark`],A=canvas.width,B=canvas.height,w=(u1-u0)*A,h=(v1-v0)*B,k=s/Math.max(w,h);c.drawImage(canvas,u0*A,(1-v1)*B,w,h,x-w*k/2,y-h*k/2,w*k,h*k);},
  // Paint one material per call while nothing is happening, so no parcel causes a hitch mid-shift.
  warm(renderer){if(atlas&&!atlas.userData.sent){atlas.userData.sent=true;renderer.initTexture(atlas);renderer.initTexture(secretTexture);return true;}const name=pending.shift();if(!name)return false;renderer.initTexture(skin(name));return true;},
  // "Real or lookalike" card, drawn from the exact art used on parcels.
  drawCard(c,W,H){
   const art=(key,x,y,w,h)=>{const [u0,v0,u1,v1]=UV[key],A=canvas.width,B=canvas.height;c.drawImage(canvas,u0*A,(1-v1)*B,(u1-u0)*A,(v1-v0)*B,x,y,w,h);};
   c.fillStyle='#c9b588';c.fillRect(0,0,W,H);c.fillStyle='#6b4f3a';c.globalAlpha=.10;for(let i=0;i<120;i++)c.fillRect((i*197)%W,(i*89)%H,20+(i*31)%70,2);c.globalAlpha=1;c.strokeStyle='#2b2029';c.lineWidth=W*.012;c.strokeRect(W*.012,W*.012,W*.976,H-W*.024);
   c.textAlign='center';c.textBaseline='middle';c.fillStyle='#2b2029';c.font=`bold ${H*.07}px Georgia,serif`;c.fillText('LOOK TWICE',W/2,H*.07);
   c.font=`bold ${H*.043}px Georgia,serif`;c.fillStyle='#5b2742';c.fillText('REAL',W*.40,H*.15);c.fillStyle='#4a5240';c.fillText('HARMLESS',W*.68,H*.15);
   const rows=[['curse','rings','POWDER','one spiral','rings',1.37],['monster','two','BAIT','three tears','two or four',1.97],['demon','empty','WARD','has a pupil','empty eye',1],['chibi','three','BELL','four toes','three toes',1]];
   rows.forEach(([type,fake,tool,yes,no,ratio],i)=>{const y=H*(.275+i*.197),h=H*(ratio>1.5?.085:.125),w=h*ratio;c.strokeStyle='#2b202955';c.lineWidth=2;c.beginPath();c.moveTo(W*.06,y-H*.092);c.lineTo(W*.94,y-H*.092);c.stroke();
    c.fillStyle='#5b2742';c.font=`bold ${H*.040}px Georgia,serif`;c.fillText(tool,W*.155,y);art(`${type}-real-dark`,W*.40-w/2,y-h*.62,w,h);art(`${type}-${fake}-dark`,W*.68-w/2,y-h*.62,w,h);
    c.font=`${H*.032}px Georgia,serif`;c.fillStyle='#2b2029';c.fillText(yes,W*.40,y+H*.068);c.fillText(no,W*.68,y+H*.068);c.font=`bold ${H*.06}px Georgia,serif`;c.fillStyle='#4a5240';c.fillText('✕',W*.89,y);});
  }
 };
}
