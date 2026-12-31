// GPU sea built from the shared wave table in waves.js. Used by the 3D CV world (gs/w3d/world.js) and the links page (links/index.html).
import * as THREE from 'three';

import {WAVES,SCROLL,openHeight,waveHeight,makeBuoy} from './waves.js';
export {WAVES,SCROLL,openHeight,waveHeight,makeBuoy};

// GLSL for the same table, so the shader can never drift from the JS.
const calls=WAVES.map(([dx,dz,A,L,sp])=>`o+=gw(q,vec2(${dx.toFixed(3)},${dz.toFixed(3)}),${A.toFixed(3)},${L.toFixed(2)},${sp.toFixed(2)},tg,bt);`).join('\n  ');

export function createOcean({sunDir,water=-.55,segments=220,fogOn=true,reduced=false}={}){
 const material=new THREE.ShaderMaterial({fog:fogOn,side:THREE.DoubleSide,transparent:false,
 uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{t:{value:0},sunDir:{value:sunDir},deep:{value:new THREE.Color('#0d3a4e')},shallow:{value:new THREE.Color('#2a8896')},
  horizon:{value:new THREE.Color('#b9cbd6')},zenith:{value:new THREE.Color('#4f86b4')},camY:{value:10}}]),
 vertexShader:`
 #include <fog_pars_vertex>
 uniform float t; varying vec3 wp; varying float foam; varying float hullD; varying vec3 nrm;
 vec3 gw(vec2 p,vec2 d,float A,float L,float sp,inout vec3 tg,inout vec3 bt){float k=6.2831/L;float c=sqrt(9.8/k);vec2 D=normalize(d);float f=k*(dot(D,p)-c*sp*t);float a=A;
  tg+=vec3(-D.x*D.x*(a*k*sin(f)),D.x*(a*k*cos(f)),-D.x*D.y*(a*k*sin(f)));bt+=vec3(-D.x*D.y*(a*k*sin(f)),D.y*(a*k*cos(f)),-D.y*D.y*(a*k*sin(f)));
  return vec3(D.x*a*cos(f),a*sin(f),D.y*a*cos(f));}
 void main(){vec3 p=(modelMatrix*vec4(position,1.)).xyz;vec2 q=p.xz+vec2(0.,t*${SCROLL.toFixed(2)});
  float e=length(vec2(p.x/3.6,p.z/15.));hullD=e;float damp=smoothstep(.9,2.4,e);
  vec3 tg=vec3(1.,0.,0.),bt=vec3(0.,0.,1.);vec3 o=vec3(0.);
  ${calls}
  float dm=mix(.25,1.,damp);p+=o*dm;foam=o.y;wp=p;nrm=normalize(vec3(-tg.y*dm,1.,-bt.y*dm));
  vec4 mvPosition=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
 }`,
 fragmentShader:`
 #include <fog_pars_fragment>
 uniform float t; uniform vec3 sunDir,deep,shallow,horizon,zenith; uniform float camY; varying vec3 wp; varying float foam; varying float hullD; varying vec3 nrm;
 float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<3;i++){s+=a*n(p);p=p*2.03+vec2(17.1,9.2);a*=.5;}return s;}
 void main(){if(length(vec2(wp.x/2.9,wp.z/12.2))<1.)discard;vec3 N=normalize(nrm);
  vec2 q=wp.xz+vec2(0.,t*${SCROLL.toFixed(2)});
  // procedural micro-normals: two scrolling fBm layers (stand-in for a tiling normal map)
  vec2 m1=q*1.6+vec2(t*.35,t*.2),m2=q*4.3-vec2(t*.5,t*.3);
  vec2 dn=vec2(fbm(m1)-.5,fbm(m1+19.)-.5)*.2+vec2(fbm(m2)-.5,fbm(m2+7.)-.5)*.1;
  N=normalize(N+vec3(dn.x,0.,dn.y));
  vec3 V=normalize(cameraPosition-wp);float fr=.05+.95*pow(1.-max(dot(N,V),0.),5.);
  vec3 R=reflect(-V,N);R.y=abs(R.y);
  vec3 skyc=mix(horizon,zenith,pow(clamp(R.y,0.,1.),.45));
  float sunAmt=max(dot(R,sunDir),0.);skyc+=vec3(1.,.78,.5)*(pow(sunAmt,24.)*.35+pow(sunAmt,400.)*3.);
  // body colour: deeper in troughs, a green-blue glow where light shines through thin crests
  float crest=smoothstep(.1,.8,foam);float diff=.55+.45*max(dot(N,sunDir),0.);
  vec3 col=mix(deep,shallow,clamp(foam*.3+.5,0.,1.));col*=diff*(1.+(dn.x+dn.y)*1.4);col+=vec3(.02,.13,.11)*crest;
  col=mix(col,skyc,clamp(fr,0.,1.)*.9);
  vec3 H=normalize(V+sunDir);col+=vec3(1.,.85,.6)*pow(max(dot(N,H),0.),260.)*2.4;
  // hull foam + bow wave + stern wake
  float rim=smoothstep(1.18,.98,hullD)*smoothstep(.85,.98,hullD);
  float bow=smoothstep(-12.,-16.,wp.z)*exp(-abs(abs(wp.x)-(-wp.z-13.)*.36)*1.2)*step(wp.z,-12.);
  float wakez=wp.z-13.;float wake=step(0.,wakez)*exp(-abs(wp.x)/(1.4+wakez*.22))*exp(-wakez*.018);
  float kel=step(0.,wakez)*exp(-abs(abs(wp.x)-wakez*.36)*.9)*exp(-wakez*.02);
  float fn=fbm(q*3.1+t*.3)*.62+fbm(q*7.3)*.38;
  float fm=clamp((rim*1.1+bow*.9+wake*.75+kel*.6)*smoothstep(.3,.7,fn)+smoothstep(.8,1.1,foam)*.35*smoothstep(.35,.75,fn),0.,1.);
  col=mix(col,vec3(.9,.94,.95),fm);
  if(camY<${(water).toFixed(2)}){col=mix(vec3(.25,.55,.6),vec3(.85,.95,.95),pow(max(dot(-N,V),0.),2.));}
  gl_FragColor=vec4(col,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
 }`});
 material.extensions={derivatives:true};
 const og=new THREE.PlaneGeometry(1600,1600,segments,segments);og.rotateX(-Math.PI/2);
 // concentrate vertices near the ship: remap radius
 {const p=og.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);const r=Math.hypot(x,z)/800;const k=Math.pow(r,2.2)*800/(r*800+1e-6);p.setX(i,x*k);p.setZ(i,z*k)}}
 const mesh=new THREE.Mesh(og,material);mesh.position.y=water;mesh.frustumCulled=false;
 return {mesh,material,update:(t,camY)=>{material.uniforms.t.value=t;material.uniforms.camY.value=camY}}}
