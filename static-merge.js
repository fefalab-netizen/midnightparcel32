import * as T from './vendor/three.module.js';
import {celRamp} from './cel.js?v=0.37.0';

// Combines scenery that never moves into a few meshes. Same look, far fewer draws on a headset.
const materials=new Map();
function merged(kind,map,side,glow){
 const key=[kind,map?.uuid,side,glow].join();if(materials.has(key))return materials.get(key);
 const m=kind==='toon'?new T.MeshToonMaterial({vertexColors:true,map,gradientMap:celRamp,side}):new T.MeshBasicMaterial({vertexColors:true,side});
 if(glow){m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`totalEmissiveRadiance+=vColor.rgb*${glow.toFixed(3)};`);};m.customProgramCacheKey=()=>'glow'+glow;}
 m.userData.shared=true;materials.set(key,m);return m;
}
export function mergeStatic(root,{skip=[],shallow=false,glow=0}={}){
 const ignore=new Set(skip),found=[],buckets=new Map();root.updateMatrixWorld(true);const inverse=root.matrixWorld.clone().invert();
 (function walk(node){for(const child of node.children){if(ignore.has(child)||!child.visible)continue;if(child.isMesh)found.push(child);if(!shallow||child.isMesh)walk(child);}})(root);
 const taken=[];
 for(const mesh of found){
  const m=mesh.material,g=mesh.geometry;
  if(mesh.isSkinnedMesh||mesh.isInstancedMesh||mesh.userData.run||Array.isArray(m)||m.transparent||m.polygonOffset||g.attributes.color)continue;
  const kind=m.isMeshToonMaterial?'toon':m.isMeshBasicMaterial&&!m.map?'basic':null;if(!kind)continue;
  if(kind==='toon'&&!glow&&m.emissiveIntensity&&m.emissive.getHex())continue;
  const material=merged(kind,m.map||null,m.side,kind==='toon'?glow:0);if(!buckets.has(material))buckets.set(material,[]);
  buckets.get(material).push({mesh,matrix:new T.Matrix4().multiplyMatrices(inverse,mesh.matrixWorld)});taken.push(mesh);
 }
 const v=new T.Vector3(),nm=new T.Matrix3();
 const results=[];
 for(const [material,list] of buckets){
  let count=0,total=0;for(const {mesh:{geometry:g}} of list){count+=g.attributes.position.count;total+=(g.index||g.attributes.position).count;}
  const P=new Float32Array(count*3),N=new Float32Array(count*3),U=new Float32Array(count*2),C=new Float32Array(count*3),I=count>65535?new Uint32Array(total):new Uint16Array(total);let o=0,k=0;
  for(const {mesh,matrix} of list){
   const g=mesh.geometry;if(!g.attributes.normal)g.computeVertexNormals();const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,c=mesh.material.color;nm.getNormalMatrix(matrix);
   for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(matrix).toArray(P,(o+i)*3);v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize().toArray(N,(o+i)*3);if(u){U[(o+i)*2]=u.getX(i);U[(o+i)*2+1]=u.getY(i);}C[(o+i)*3]=c.r;C[(o+i)*3+1]=c.g;C[(o+i)*3+2]=c.b;}
   if(g.index)for(let i=0;i<g.index.count;i++)I[k++]=o+g.index.getX(i);else for(let i=0;i<p.count;i++)I[k++]=o+i;o+=p.count;
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setAttribute('color',new T.BufferAttribute(C,3));g.setIndex(new T.BufferAttribute(I,1));
  const mesh=new T.Mesh(g,material);mesh.name='Merged scenery';mesh.raycast=()=>{};results.push(mesh);
 }
 // Keep any child that was not merged (for example a sign attached to a merged board).
 for(const mesh of taken){for(const child of [...mesh.children])if(!taken.includes(child))root.attach(child);}
 for(const mesh of taken)mesh.removeFromParent();
 root.add(...results);return {before:found.length,after:found.length-taken.length+results.length};
}
// For jointed figures: merge inside each joint and keep the joints movable.
export function mergeJoints(root,options={}){const groups=[];root.traverse(o=>{if(!o.isMesh)groups.push(o);});for(const g of groups)if(g.children.some(c=>c.isMesh))mergeStatic(g,{...options,shallow:true});}
