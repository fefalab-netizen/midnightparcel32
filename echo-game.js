import * as T from './vendor/three.module.js';
// The fragment sings a short tune; you sing it back on three glowing paws.
// Every note has its own place, color and pitch, so it works with the sound off too.
export const NOTES=[{name:'Low',color:'#57c2b8'},{name:'Middle',color:'#b48cff'},{name:'High',color:'#f2c45f'}];
export function createEchoGame({onNote,onPick}){
 const root=new T.Group();root.visible=false;const paws=[],targets=[],bounds=new T.Box3();let puzzle=null,age=0,shown=-1,listening=false,tries=0;
 const pad=new T.SphereGeometry(1,14,10);
 NOTES.forEach((note,i)=>{const g=new T.Group();g.position.set(-.12+(i-1)*.36,1.50+(i===1?-.10:0),-.06);const base=new T.Color(note.color),material=new T.MeshBasicMaterial({color:base.clone().multiplyScalar(.42)}),ink=new T.MeshBasicMaterial({color:'#0c0b14',side:T.BackSide});
  for(const [x,y,s,sy] of [[0,-.018,.046,.040],[-.049,.030,.016,.021],[-.018,.053,.017,.023],[.018,.053,.017,.023],[.049,.030,.016,.021]]){const m=new T.Mesh(pad,material);m.position.set(x,y,0);m.scale.set(s,sy,s*.55);const o=new T.Mesh(pad,ink);o.position.copy(m.position);o.scale.set(s+.006,sy+.006,s*.55+.004);g.add(m,o);}
  const hit=new T.Mesh(new T.BoxGeometry(.20,.20,.16),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,colorWrite:false}));hit.userData.run=()=>{if(!listening)return;onPick(i);};g.add(hit);targets.push(hit);root.add(g);paws.push({g,material,base,flash:0,y:g.position.y});});
 const canvas=document.createElement('canvas');canvas.width=768;canvas.height=112;const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;const caption=new T.Mesh(new T.PlaneGeometry(.66,.096),new T.MeshBasicMaterial({map:texture}));caption.position.set(-.12,1.265,-.03);caption.rotation.x=-.3;root.add(caption);let text='';
 function label(value){if(value===text)return;text=value;const c=canvas.getContext('2d');c.fillStyle='#201c2b';c.fillRect(0,0,768,112);c.strokeStyle='#b69768';c.lineWidth=5;c.strokeRect(3,3,762,106);c.fillStyle='#f4e0b3';c.textAlign='center';c.textBaseline='middle';c.font='bold 40px Georgia,serif';c.fillText(value,384,58,730);texture.needsUpdate=true;}
 function play(){age=-.55;shown=-1;listening=false;}
 return {root,targets,get busy(){return !!puzzle&&!listening;},get listening(){return listening;},
  sync(next){if(next===puzzle)return;puzzle=next;root.visible=!!next;tries=0;if(next)play();},
  // Light a paw: used for the tune and for the player's own notes.
  flash(i){if(paws[i]){paws[i].flash=1;onNote(i);}},
  replay(){tries++;play();},
  touch(point){if(!listening)return null;for(const t of targets){bounds.setFromObject(t);if(bounds.distanceToPoint(point)<.015)return t;}return null;},
  update(dt){if(!puzzle)return;const gap=tries?.72:.56;age+=dt;
   if(!listening){label(tries?'LISTEN AGAIN…':'LISTEN…');const i=Math.floor(age/gap);if(age>=0&&i!==shown){shown=i;if(i<puzzle.sequence.length)this.flash(puzzle.sequence[i]);else listening=true;}}
   if(listening)label(`SING IT BACK   ${puzzle.step} / ${puzzle.sequence.length}`);
   paws.forEach((p,i)=>{p.flash=Math.max(0,p.flash-dt*2.4);p.material.color.copy(p.base).multiplyScalar((listening?.62:.36)+p.flash*.75);p.g.scale.setScalar(1+p.flash*.28);p.g.position.y=p.y+Math.sin(performance.now()*.0016+i*2)*.006+p.flash*.02;});
  }};
}
