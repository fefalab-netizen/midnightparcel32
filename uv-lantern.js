import * as T from './vendor/three.module.js';

// Hidden ink. One shared light state drives every secret mark, so a parcel costs one extra draw at most.
export const uvLight={lantern:{value:new T.Vector3()},aim:{value:new T.Vector3(0,0,-1)},power:{value:0},lamp:{value:new T.Vector3(0,2.62,.22)},time:{value:0},wide:{value:0}};
export function secretInk(map){
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,uniforms:{map:{value:map},...uvLight},
  vertexShader:`varying vec2 vUv;varying vec3 vP;varying vec3 vN;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform sampler2D map;uniform vec3 lantern;uniform vec3 aim;uniform vec3 lamp;uniform float power;uniform float time;uniform float wide;varying vec2 vUv;varying vec3 vP;varying vec3 vN;
   void main(){
    vec4 data=texture2D(map,vUv);float ink=data.r,pool=data.g;vec3 n=normalize(vN),to=vP-lantern;float d=length(to);to/=max(d,.001);
    float cone=smoothstep(mix(.80,.64,wide),mix(.93,.84,wide),dot(to,aim)),glow=power*cone*smoothstep(1.5,.35,d)*smoothstep(-.05,.35,dot(n,-to));
    // Tilted just right, the dried ink catches the desk lamp for a moment.
    vec3 h=normalize(normalize(lamp-vP)+normalize(cameraPosition-vP));float sheen=pow(max(dot(n,h),0.),42.)*.30;
    vec3 bright=mix(vec3(.62,1.,.86),vec3(.95,1.,.98),.5+.5*sin(time*2.2+vP.y*9.));
    vec3 color=mix(vec3(.07,.02,.17),bright,ink);
    float alpha=max(glow*max(pool*.72,ink),ink*(.035+sheen));
    if(glow<.01)color=vec3(.96,.93,.84);
    gl_FragColor=vec4(color,alpha);
    #include <colorspace_fragment>
   }`});m.userData.shared=true;return m;
}
