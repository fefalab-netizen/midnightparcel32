// Parcel shapes, materials and mark placement. Pure rules: no three.js, so tests run without a browser.
// label = where the powder splat lands during the curse treatment.
const rect=(w,h)=>[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]];
const ring=(n,f,a0=0)=>Array.from({length:n},(_,i)=>f(a0+i/n*Math.PI*2));
const arc=(cx,cy,r,a,b,n)=>Array.from({length:n+1},(_,i)=>{const t=a+(b-a)*i/n;return [cx+Math.cos(t)*r,cy+Math.sin(t)*r];});
const heart=ring(40,t=>{const s=Math.sin(t),c=Math.cos(t);return [-.0165*16*s*s*s,.0165*(13*c-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))+.03];});
export const SHAPES=[
 {name:'Carton',label:[-.10,.025],points:rect(.46,.37),depth:.36,flat:1},{name:'Flat box',label:[-.12,.015],points:rect(.55,.25),depth:.36,flat:1},{name:'Tall box',label:[-.04,.06],points:rect(.35,.5),depth:.34,flat:1},
 {name:'Guitar case',label:[0,-.22],points:[[-.09,-.38],[.09,-.38],[.18,-.30],[.19,-.19],[.12,-.10],[.15,.01],[.11,.11],[.045,.15],[.045,.32],[.065,.35],[.065,.44],[-.065,.44],[-.065,.35],[-.045,.32],[-.045,.15],[-.11,.11],[-.15,.01],[-.12,-.10],[-.19,-.19],[-.18,-.30]],depth:.16},
 {name:'L-shape',label:[-.18,.12],points:[[-.28,-.27],[.28,-.27],[.28,-.07],[-.08,-.07],[-.08,.29],[-.28,.29]],depth:.24,flat:1},
 {name:'Tube',label:[0,-.04],points:ring(28,t=>[Math.cos(t)*.17,Math.sin(t)*.17]),depth:.66},{name:'Triangle',label:[0,-.10],points:[[-.29,-.23],[.29,-.23],[0,.29]],depth:.34,flat:1},
 {name:'Hat box',label:[0,0],points:ring(32,t=>[Math.cos(t)*.24,Math.sin(t)*.24]),depth:.22,isNew:1},
 {name:'Coffin box',label:[0,.02],points:[[-.1,-.36],[.1,-.36],[.19,.16],[.11,.34],[-.11,.34],[-.19,.16]],depth:.2,flat:1,isNew:1},
 {name:'Little house',label:[0,-.08],points:[[-.2,-.25],[.2,-.25],[.2,.08],[0,.29],[-.2,.08]],depth:.3,flat:1,isNew:1},
 {name:'Arched chest',label:[0,-.04],points:[[-.24,-.2],[.24,-.2],...arc(0,.02,.24,0,Math.PI,16)],depth:.3,isNew:1},
 {name:'Framed picture',label:[0,0],points:rect(.58,.44),depth:.075,flat:1,isNew:1},
 {name:'Heart box',label:[0,.02],points:heart,depth:.16,isNew:1},
 {name:'Star box',label:[0,0],points:ring(10,(t)=>{const i=Math.round((t-Math.PI/2)/(Math.PI/5)),r=i%2?.185:.33;return [Math.cos(t)*r,Math.sin(t)*r];},Math.PI/2),depth:.17,flat:1,isNew:1},
 {name:'Stepped box',label:[0,-.10],points:[[-.27,-.24],[.27,-.24],[.27,-.02],[.15,-.02],[.15,.22],[-.15,.22],[-.15,-.02],[-.27,-.02]],depth:.3,flat:1,isNew:1}
];
for(const s of SHAPES){const A=s.points.reduce((a,[x,y],i)=>{const [X,Y]=s.points[(i+1)%s.points.length];return a+x*Y-X*y;},0);if(A<0)s.points.reverse();}
// ink: which version of a mark reads on this material. "label" = busy or dark pattern, so print on a pasted paper label.
export const STYLES={
 card:{name:'Cardboard',ink:'dark',tints:['#ffffff','#f1dcc0','#e0cbb6'],wraps:['tape','tape','twine','none']},
 kraft:{name:'Folded paper',ink:'dark',tints:['#ffffff','#f6e4cc','#dfe2d0'],wraps:['twine','twine','tape','belts']},
 tube:{name:'Manila',ink:'dark',tints:['#ffffff','#f4dcc6','#d5e0d4'],wraps:['bands','twine','tape','ribbon']},
 leather:{name:'Leather',ink:'light',tints:['#ffffff','#c2d3c8','#cdbfe0'],wraps:['belts','belts','bands']},
 moon:{name:'Moon wrap',ink:'label',tints:['#ffffff','#ffc4d6','#e2cdfa'],wraps:['ribbon','ribbon','twine']},
 patch:{name:'Patchwork',ink:'label',tints:['#ffffff','#d9e6e2','#f3d6c9'],wraps:['tape','twine','belts']},
 burlap:{name:'Burlap',ink:'label',tints:['#ffffff','#f3dcc0','#d6dcc4'],wraps:['twine','belts','none']},
 news:{name:'Newspaper',ink:'label',tints:['#ffffff','#f4e2c6'],wraps:['twine','twine','ribbon']},
 plaid:{name:'Plaid',ink:'label',tints:['#ffffff','#c5dcff','#cfeccb'],wraps:['ribbon','belts']},
 crate:{name:'Wood crate',ink:'dark',tints:['#ffffff','#ecd9c8'],wraps:['bands','bands','none'],flatOnly:1},
 stripe:{name:'Striped wrap',ink:'label',tints:['#ffffff','#cfe3e6','#f1d3e4'],wraps:['ribbon','twine']},
 stars:{name:'Star map',ink:'label',tints:['#ffffff','#d2c0f0'],wraps:['ribbon','twine','bands']}
};
export const RIBBONS=['#7c3f56','#8f6b2e','#3f6a64','#5b4a80','#8a4436'];
export const MARKS={curse:{w:.118,h:.0863,art:'postmark'},monster:{w:.13,h:.066,art:'claws',own:1},demon:{w:.078,h:.078,art:'inspector'},chibi:{w:.092,h:.092,art:'mud',noLabel:0}};
const FAKES={curse:['rings'],monster:['two','four'],demon:['empty'],chibi:['three']};
export const rngFrom=str=>{let s=2166136261;for(const c of str)s=Math.imul(s^c.charCodeAt(0),16777619);return()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};
export function outline(shape){const s=SHAPES[shape];if(s.cache)return s.cache;const p=s.points,n=p.length,seg=p.map((a,i)=>{const b=p[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return {a,b,l,t:[(b[0]-a[0])/l,(b[1]-a[1])/l]};});
 const smooth=i=>{const A=seg[(i+n-1)%n].t,B=seg[i].t;return A[0]*B[0]+A[1]*B[1]>Math.cos(.56);};let first=seg.findIndex((_,i)=>!smooth(i));const closed=first<0;if(closed)first=0;
 const runs=[];for(let k=0;k<n;k++){const i=(first+k)%n,g=seg[i];if(k===0||!smooth(i))runs.push({segs:[],len:0,closed});const r=runs.at(-1);r.segs.push({...g,s:r.len,i});r.len+=g.l;}
 for(const g of seg)g.n=[g.t[1],-g.t[0]];return s.cache={seg,runs,smooth};}
export function faces(shape){const s=SHAPES[shape],D=s.depth,o=outline(shape),R=[{kind:'front',poly:s.points},{kind:'back',poly:s.points.map(([x,y])=>[-x,y]).reverse()}];
 for(const r of o.runs)R.push({kind:'side',run:r,curved:r.segs.length>1,poly:[[0,-D/2],[r.len,-D/2],[r.len,D/2],[0,D/2]]});
 for(const f of R){const xs=f.poly.map(p=>p[0]),ys=f.poly.map(p=>p[1]);f.box=[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];f.area=Math.abs(f.poly.reduce((a,[x,y],i)=>{const [X,Y]=f.poly[(i+1)%f.poly.length];return a+x*Y-X*y;},0))/2;}return R;}
export function onFace(shape,f,u,v){const D=SHAPES[shape].depth;if(f.kind==='front')return {p:[u,v,D/2],n:[0,0,1],t:[1,0]};if(f.kind==='back')return {p:[-u,v,-D/2],n:[0,0,-1],t:[-1,0]};
 const S=f.run.segs,g=S.find(q=>u<=q.s+q.l)||S.at(-1),k=u-g.s;let nx=g.t[1],ny=-g.t[0];if(f.curved){const i=S.indexOf(g),w=k/g.l,m=S[i+(w<.5?-1:1)]||(f.run.closed?S.at(w<.5?-1:0):g),z=Math.abs(w-.5);nx=nx*(1-z)+m.t[1]*z;ny=ny*(1-z)-m.t[0]*z;const l=Math.hypot(nx,ny);nx/=l;ny/=l;}
 return {p:[g.a[0]+g.t[0]*k,g.a[1]+g.t[1]*k,v],n:[nx,ny,0],t:g.t};}
const inside=(poly,x,y)=>{let h=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [a,b]=poly[i],[c,d]=poly[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)h=!h;}return h;};
const spans=(poly,ax,c)=>{const o=[];poly.forEach((a,i)=>{const b=poly[(i+1)%poly.length],p=a[ax],q=b[ax];if((p>c)!==(q>c))o.push(a[1-ax]+(b[1-ax]-a[1-ax])*(c-p)/(q-p));});return o.sort((a,b)=>a-b);};
const wraps=(poly,ax,c,w)=>[-.5,-.25,0,.25,.5].every(k=>{const s=spans(poly,ax,c+k*w*1.1);return s.length===2&&s[1]-s[0]>.07;});
function grid(d,pad=0,N=7){const c=Math.cos(d.roll),s=Math.sin(d.roll),o=[];for(let i=0;i<N;i++)for(let j=0;j<N;j++){const x=(i/(N-1)-.5)*(d.w+pad*2),y=(j/(N-1)-.5)*(d.h+pad*2);o.push([d.u+x*c-y*s,d.v+x*s+y*c]);}return o;}
const within=(d,[u,v],pad)=>{const x=u-d.u,y=v-d.v,c=Math.cos(d.roll),s=Math.sin(d.roll);return Math.abs(x*c+y*s)<d.w/2+pad&&Math.abs(-x*s+y*c)<d.h/2+pad;};
export const overlaps=(a,b,pad=.006)=>a.face===b.face&&(grid(a,0,9).some(p=>within(b,p,pad))||grid(b,0,9).some(p=>within(a,p,pad)));
// Compare whole extents, so a thin string can never slip between sample points.
export const hitsStrap=(shape,F,d,L,pad=.006)=>{const f=F[d.face],P=grid(d,0,7).map(([u,v])=>onFace(shape,f,Math.max(f.box[0],Math.min(f.box[2],u)),v).p),hit=(ax,at,h)=>{const q=P.map(p=>p[ax]);return Math.min(...q)-pad<at+h&&Math.max(...q)+pad>at-h;};
 return L.straps.some(s=>hit(s.axis,s.at,s.w/2))||f.kind==='front'&&((L.bow&&hit(0,L.bow[0],.055*L.bow[2])&&hit(1,L.bow[1],.05*L.bow[2]))||(L.buckles||[]).some(b=>hit(0,b[0],.03)&&hit(1,b[1],.03)));};
export const fitsFace=(F,d,pad=.009)=>grid(d,pad,9).every(([u,v])=>inside(F[d.face].poly,u,v))&&!F[d.face].poly.some(p=>within(d,p,pad));
function upright(shape,f,u){if(f.kind!=='side')return 0;const {t}=onFace(shape,f,u,0);return Math.abs(t[1])>.35?(t[1]>0?-Math.PI/2:Math.PI/2):t[0]<0?Math.PI:0;}
// Deals from a shuffled deck, so nothing repeats until everything has had a turn.
export const LANTERN_SHIFT=4,SENSE_SHIFT=2;
export const decoyStage=(shift,serial)=>shift===1&&serial<4?0:shift<=2?1:shift<=5?2:3;
export class Deck{
 constructor(items,rng){this.items=items;this.rng=rng;this.pile=[];this.last=null;}
 shuffle(){const p=[...this.items];for(let i=p.length-1;i>0;i--){const j=Math.floor(this.rng()*(i+1));[p[i],p[j]]=[p[j],p[i]];}return p;}
 draw(ok=()=>true){
  for(let n=0;n<4;n++){const i=this.pile.findIndex(k=>k!==this.last&&ok(k));if(i>=0)return this.last=this.pile.splice(i,1)[0];this.pile.push(...this.shuffle());}
  return this.items.find(ok);
 }
}
export const styleFits=(shape,style)=>!!SHAPES[shape].flat||!STYLES[style].flatOnly;
export const makeDecks=rng=>({shape:new Deck(SHAPES.map((_,i)=>i),rng),style:new Deck(Object.keys(STYLES),rng)});
// A boss box adds: tint, a glowing seam, smaller marks, extra lookalikes, and `crawl`, which reshuffles only the marks.
export const SEAM=.118;
export function layout({id,type,shape,style,stage=1,hidden=false,second=null,marks=null,tint=null,seam=false,small=1,extra=0,crawl=0,form=0,layoutAs=null,windows=false,only=null}){
 if(layoutAs)type=layoutAs;if(form)id=`${id}~${form}`;
 if(marks){type=marks.type;second=marks.second;}
 let r=rngFrom(id);const pick=a=>a[Math.floor(r()*a.length)],S=SHAPES[shape],st=STYLES[style],F=faces(shape);
 for(let attempt=0;;attempt++){
  const L={id,type,shape,style,stage,tint:tint?(r(),tint):pick(st.tints),accent:pick(RIBBONS),wrap:seam?(r(),'none'):attempt>5?'none':pick(st.wraps),straps:[],decals:[],bow:null,buckles:[]},poly=S.points,B=F[0].box;
  const at=(ax,w)=>{for(let i=0;i<30;i++){const c=(B[ax]+B[ax+2])/2+(r()-.5)*(B[ax+2]-B[ax])*.62;if(wraps(poly,ax,c,w))return c;}return null;};
  if(L.wrap==='ribbon'||L.wrap==='twine'){const w=L.wrap==='ribbon'?.024:.008,t=L.wrap==='ribbon'?.004:.007;for(let i=0;i<30;i++){const x=at(0,w),y=at(1,w);if(x!==null&&y!==null&&inside(poly,x,y)&&inside(poly,x+.06,y+.04)&&inside(poly,x-.06,y-.05)){L.straps.push({axis:0,at:x,w,t},{axis:1,at:y,w,t});L.bow=[x,y,L.wrap==='ribbon'?1.5:1.05];break;}}
   if(!L.straps.length){const ax=r()<.5?0:1,c=at(ax,w)??at(1-ax,w);const real=at(ax,w)!==null?ax:1-ax,k=at(real,w);if(k!==null)L.straps.push({axis:real,at:k,w,t});}}
  if(L.wrap==='tape'){const ax=r()<.5?0:1,c=at(ax,.045);if(c!==null)L.straps.push({axis:ax,at:c,w:.045,t:.0012});}
  if(L.wrap==='belts'){const ax=S.points.length>18||r()<.7?1:0,H=B[ax+2]-B[ax],m=(B[ax]+B[ax+2])/2;for(const k of[-.27,.24]){const c=m+k*H+(r()-.5)*.03;if(wraps(poly,ax,c,.028)){const s=spans(poly,ax,c),q=(s[0]+s[1])/2;L.straps.push({axis:ax,at:c,w:.028,t:.006});L.buckles.push(ax?[q,c]:[c,q]);}}}
  if(L.wrap==='bands')for(const k of[-1,1])if(S.depth>.12)L.straps.push({axis:2,at:k*S.depth*(.3+.08*r()),w:.02,t:.004});
  if(seam){L.straps.push({axis:1,at:SEAM,w:.03,t:.003,seam:true});r=rngFrom(`${id}:${crawl}:${attempt}`);}
  if(windows)for(const face of [0,1])L.decals.push({kind:'window',face,u:0,v:.135,w:.11,h:.11,roll:0,scale:1});
  const put=(kind,w,h,o={})=>{for(let i=0;i<(o.tries||140);i++){const sizes=F.map(f=>(o.frontOnly&&f.kind!=='front')?0:Math.sqrt(f.area)*(f.box[2]-f.box[0]>h&&f.box[3]-f.box[1]>h*.7?1:.0));let q=r()*sizes.reduce((a,b)=>a+b,0),k=0;while(k<F.length-1&&(q-=sizes[k])>0)k++;const f=F[k];if(!sizes[k])continue;const z=o.min?1-(1-o.min)*Math.max(0,i/(o.tries||140)-.5)*2:1,u=f.box[0]+r()*(f.box[2]-f.box[0]),d={kind,face:k,u,v:f.box[1]+r()*(f.box[3]-f.box[1]),w:w*z,h:h*z,scale:z,roll:upright(shape,f,u)+(r()-.5)*(o.tilt??.35)};if(!fitsFace(F,d)||hitsStrap(shape,F,d,L)||L.decals.some(e=>overlaps(d,e)))continue;L.decals.push(d);return d;}return null;};
  const mark=(t,variant,real,secret=false)=>{const m=MARKS[t],back=!secret&&st.ink==='label'&&!m.own,pad=back?.012:0,d=put('mark',m.w*small+pad*2,m.h*small+pad*2,{min:.8,tries:real?400:120});if(!d)return null;return Object.assign(d,{mark:t,variant,real,secret,back,pad:pad*d.scale,ink:st.ink==='light'&&!m.own?'light':'dark'});};
  if(type!=='safe'&&!mark(type,'real',true,hidden)){if(attempt<(second?60:12))continue;throw new Error(`No room for ${type} on ${S.name}`);}
  if(second&&!mark(second,'real',true)){if(attempt<60)continue;throw new Error(`No room for a second mark on ${S.name}`);}
  if(only&&!mark(only.mark,only.variant,false))continue;
  // Hidden lookalikes too, so a glow still has to be read.
  if(hidden&&(type==='safe'||r()<.5)){const t=pick(Object.keys(MARKS));mark(t,pick(FAKES[t]),false,true);}
  put('address',.12,.078,{frontOnly:1,tries:60,tilt:.16});
  // Stage 0 teaches the real marks with no decoys. Later stages add more lookalikes.
  const want=stage<=0?0:stage===1?Math.floor(r()*2):stage===2?1+Math.floor(r()*2):2+Math.floor(r()*2)+extra;const kinds=Object.keys(MARKS);for(let i=0;i<want;i++){const t=pick(kinds);mark(t,pick(FAKES[t]),false);}
  const n=1+Math.floor(r()*3);for(let i=0;i<n;i++){const z=.075+r()*.035;const d=put('sticker',z,z,{tries:50,tilt:.3});if(d)d.index=Math.floor(r()*50);}
  if(st.ink!=='label'){if(r()<.5){const d=put('arrows',.1,.077,{tries:40,tilt:.05});if(d)d.ink=st.ink;}if(r()<.45){const d=put('stain',.09,.09,{tries:40,tilt:6});}}
  return L;
 }}
