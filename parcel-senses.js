import * as T from './vendor/three.module.js';
// A troubled parcel may give itself away: it growls, breathes frost, or beats like a heart.
// These say that something is wrong, never what. A quiet parcel is not always a safe one.
export const SENSES=['growl','frost','pulse'];
export function createParcelSenses({parcel,onGrowl,onFrost,onPulse}){
 const N=16,P=new Float32Array(N*3).fill(-9),geometry=new T.BufferGeometry(),canvas=document.createElement('canvas');canvas.width=canvas.height=64;const c=canvas.getContext('2d'),g=c.createRadialGradient(32,32,1,32,32,31);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(.5,'rgba(255,255,255,.32)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,64,64);
 geometry.setAttribute('position',new T.BufferAttribute(P,3));const mist=new T.Points(geometry,new T.PointsMaterial({map:new T.CanvasTexture(canvas),color:'#bfe3f2',size:.17,transparent:true,opacity:0,depthWrite:false}));mist.frustumCulled=false;mist.visible=false;mist.raycast=()=>{};
 const bits=Array.from({length:N},(_,i)=>({age:i/N*2.6,x:0,y:0,z:0,a:i*2.4}));let current=null,wait=2,time=0,shiver=0,swell=0;
 return {root:mist,
  update(dt,{spec,active}){
   if(spec!==current){current=spec;wait=1.6+Math.random()*1.4;shiver=swell=0;bits.forEach((b,i)=>{b.age=i/N*2.6;b.x=b.z=0;b.y=-9;});}
   const kind=active&&spec?spec.sense:null,body=parcel.userData.visual;time+=dt;mist.visible=kind==='frost';mist.material.opacity+=((kind==='frost'?.34:0)-mist.material.opacity)*Math.min(1,dt*2);
   if(!body)return;if(!kind){body.scale.setScalar(1);return;}
   wait-=dt;shiver=Math.max(0,shiver-dt);swell=Math.max(0,swell-dt*3.2);
   if(wait<=0){if(kind==='growl'){wait=6.5+Math.random()*5;shiver=1;onGrowl();}else if(kind==='frost'){wait=5+Math.random()*4;onFrost();}else{wait=1.55;swell=1;onPulse();}}
   if(shiver>0)body.position.x+=Math.sin(time*70)*.0028*Math.sin(shiver*Math.PI);
   body.scale.setScalar(1+.016*Math.sin(swell*Math.PI));
   if(kind==='frost'){parcel.updateWorldMatrix(true,false);const m=parcel.matrixWorld.elements;bits.forEach((b,i)=>{b.age+=dt;if(b.age>2.6||b.y<-5){b.age%=2.6;const a=Math.random()*6.283;b.a=a;b.x=m[12]+Math.cos(a)*.20;b.y=m[13]-.14+Math.random()*.25;b.z=m[14]+Math.sin(a)*.20;}b.x+=Math.cos(b.a)*dt*.055;b.z+=Math.sin(b.a)*dt*.055;b.y-=dt*.05;const fade=b.age/2.6;P[i*3]=b.x;P[i*3+1]=fade>.97?-9:b.y;P[i*3+2]=b.z;});geometry.attributes.position.needsUpdate=true;}
  }};
}
