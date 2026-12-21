// The Captain's Log — persistent 3D world (stage 1)
// One scene: ship (procedural model), ocean, sky, seabed, captain, crew.
// The CV stays as accessible HTML; the camera follows the reader through the ship.
import * as THREE from 'three';
import {Sky} from 'three/addons/objects/Sky.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {buildShip} from './ship_model.js';

export function startWorld(opts){
const host=opts.host, Q=opts.quality||'high', reduced=!!opts.reduced;
const WATER=-0.55, SEABED=-26;
// ---------- renderer
const R=new THREE.WebGLRenderer({antialias:Q!=='low',powerPreference:'high-performance'});
R.setPixelRatio(Math.min(devicePixelRatio||1,Q==='high'?1.75:1));R.setSize(innerWidth,innerHeight);
R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=.55;R.outputColorSpace=THREE.SRGBColorSpace;
R.shadowMap.enabled=Q!=='low';R.shadowMap.type=THREE.PCFSoftShadowMap;
host.appendChild(R.domElement);
const S=new THREE.Scene();
const cam=new THREE.PerspectiveCamera(42,innerWidth/innerHeight,.05,4000);
// ---------- sky + sun (late afternoon, low sun over the bow quarter)
const sky=new Sky();sky.scale.setScalar(3000);S.add(sky);
const su=sky.material.uniforms;su.turbidity.value=6;su.rayleigh.value=1.6;su.mieCoefficient.value=.006;su.mieDirectionalG.value=.86;
const sunDir=new THREE.Vector3().setFromSphericalCoords(1,THREE.MathUtils.degToRad(90-9),THREE.MathUtils.degToRad(215));su.sunPosition.value.copy(sunDir);
const pm=new THREE.PMREMGenerator(R);const envRT=pm.fromScene(sky,0,.1,4000);S.environment=envRT.texture;S.environmentIntensity=.6;
const sun=new THREE.DirectionalLight('#ffd9a8',3.2);sun.position.copy(sunDir).multiplyScalar(60);sun.castShadow=Q!=='low';
sun.shadow.mapSize.set(Q==='high'?4096:2048,Q==='high'?4096:2048);Object.assign(sun.shadow.camera,{left:-20,right:20,top:24,bottom:-24,near:1,far:160});sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;
S.add(sun);S.add(sun.target);
const hemi=new THREE.HemisphereLight('#bcd3ea','#2a3a44',.55);S.add(hemi);
const fogAbove=new THREE.Color('#9fb3c4'),fogBelow=new THREE.Color('#0f4a5a');
S.fog=new THREE.Fog(fogAbove,120,1400);
// ---------- ocean (Gerstner waves, damped around the hull, foam + wake)
const ocean=new THREE.ShaderMaterial({fog:true,side:THREE.DoubleSide,transparent:false,
 uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{t:{value:0},sunDir:{value:sunDir},deep:{value:new THREE.Color('#0b2a3a')},shallow:{value:new THREE.Color('#1f5f72')},skyc:{value:new THREE.Color('#a8bfd0')},camY:{value:10}}]),
 vertexShader:`
 #include <fog_pars_vertex>
 uniform float t; varying vec3 wp; varying float foam; varying float hullD;
 vec3 gw(vec2 p,vec2 d,float A,float L,float sp,inout vec3 tg,inout vec3 bt){float k=6.2831/L;float c=sqrt(9.8/k);vec2 D=normalize(d);float f=k*(dot(D,p)-c*sp*t);float a=A;
  tg+=vec3(-D.x*D.x*(a*k*sin(f)),D.x*(a*k*cos(f)),-D.x*D.y*(a*k*sin(f)));bt+=vec3(-D.x*D.y*(a*k*sin(f)),D.y*(a*k*cos(f)),-D.y*D.y*(a*k*sin(f)));
  return vec3(D.x*a*cos(f),a*sin(f),D.y*a*cos(f));}
 void main(){vec3 p=(modelMatrix*vec4(position,1.)).xyz;vec2 q=p.xz+vec2(0.,t*2.2);
  float e=length(vec2(p.x/3.6,p.z/15.));hullD=e;float damp=smoothstep(.9,2.4,e);
  vec3 tg=vec3(1.,0.,0.),bt=vec3(0.,0.,1.);vec3 o=vec3(0.);
  o+=gw(q,vec2(.3,1.),.55,38.,1.,tg,bt);o+=gw(q,vec2(-.6,.8),.32,21.,1.,tg,bt);o+=gw(q,vec2(.9,.4),.18,11.,1.1,tg,bt);o+=gw(q,vec2(-.2,-1.),.09,6.,1.2,tg,bt);
  p+=o*mix(.25,1.,damp);foam=o.y;wp=p;
  vec4 mvPosition=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
 }`,
 fragmentShader:`
 #include <fog_pars_fragment>
 uniform float t; uniform vec3 sunDir,deep,shallow,skyc; uniform float camY; varying vec3 wp; varying float foam; varying float hullD;
 float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 void main(){if(length(vec2(wp.x/2.9,wp.z/12.2))<1.)discard;vec3 N=normalize(cross(dFdx(wp),dFdy(wp)));if(N.y<0.)N=-N;
  vec2 q=wp.xz*vec2(1.,1.)+vec2(0.,t*2.2);
  N=normalize(N+vec3(n(q*1.7)-.5,0.,n(q*1.7+9.)-.5)*.18);
  vec3 V=normalize(cameraPosition-wp);float fr=pow(1.-max(dot(N,V),0.),4.);
  vec3 col=mix(deep,shallow,clamp(foam*.6+.35,0.,1.));col=mix(col,skyc,fr*.75);
  vec3 H=normalize(V+sunDir);col+=vec3(1.,.85,.6)*pow(max(dot(N,H),0.),220.)*2.2;
  // hull foam + bow wave + stern wake
  float rim=smoothstep(1.18,.98,hullD)*smoothstep(.85,.98,hullD);
  float bow=smoothstep(-12.,-16.,wp.z)*exp(-abs(abs(wp.x)-(-wp.z-13.)*.36)*1.2)*step(wp.z,-12.);
  float wakez=wp.z-13.;float wake=step(0.,wakez)*exp(-abs(wp.x)/(1.4+wakez*.22))*exp(-wakez*.018);
  float kel=step(0.,wakez)*exp(-abs(abs(wp.x)-wakez*.36)*.9)*exp(-wakez*.02);
  float fn=n(q*3.1+t*.3)*.6+n(q*7.3)*.4;
  float fm=clamp((rim*1.1+bow*.9+wake*.75+kel*.6)*smoothstep(.3,.75,fn)+smoothstep(.55,.9,foam)*.25*fn,0.,1.);
  col=mix(col,vec3(.9,.94,.95),fm);
  if(camY<${WATER.toFixed(2)}){col=mix(vec3(.25,.55,.6),vec3(.85,.95,.95),pow(max(dot(-N,V),0.),2.));}
  gl_FragColor=vec4(col,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
 }`});
ocean.extensions={derivatives:true};
const og=new THREE.PlaneGeometry(1600,1600,Q==='high'?360:220,Q==='high'?360:220);og.rotateX(-Math.PI/2);
// concentrate vertices near the ship: remap radius
{const p=og.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);const r=Math.hypot(x,z)/800;const k=Math.pow(r,2.2)*800/(r*800+1e-6);p.setX(i,x*k);p.setZ(i,z*k)}}
const sea=new THREE.Mesh(og,ocean);sea.position.y=WATER;S.add(sea);
// ---------- seabed (sand, rocks, kelp, caustics)
const sandTex=(()=>{const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle='#8a8266';g.fillRect(0,0,512,512);
 for(let i=0;i<9000;i++){const v=Math.random();g.fillStyle=`rgba(${v<.5?'60,55,40':'200,190,160'},${Math.random()*.18})`;g.fillRect(Math.random()*512,Math.random()*512,2,2)}
 for(let y=0;y<512;y+=9){g.strokeStyle='rgba(60,52,38,.18)';g.lineWidth=3;g.beginPath();for(let x=0;x<=512;x+=16)g.lineTo(x,y+Math.sin(x*.05+y)*3);g.stroke()}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(30,30);t.colorSpace=THREE.SRGBColorSpace;return t})();
const sandMat=new THREE.MeshStandardMaterial({map:sandTex,roughness:1});
const caustU={value:0};
sandMat.onBeforeCompile=sh=>{sh.uniforms.ct=caustU;sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float ct;varying vec3 vW;\nfloat cst(vec2 uv){vec2 p=mod(uv*6.2831,6.2831)-250.;vec2 i=p;float c=1.;float inten=.005;for(int n=0;n<3;n++){float tt=ct*(1.-(3.5/float(n+1)));i=p+vec2(cos(tt-i.x)+sin(tt+i.y),sin(tt-i.y)+cos(tt+i.x));c+=1./length(vec2(p.x/(sin(i.x+tt)/inten),p.y/(cos(i.y+tt)/inten)));}c/=3.;c=1.17-pow(c,1.4);return pow(abs(c),8.);}')
 .replace('#include <dithering_fragment>','#include <dithering_fragment>\ngl_FragColor.rgb+=vec3(.5,.8,.8)*cst(vW.xz*.06)*.35;');
 sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;')};
const sg=new THREE.PlaneGeometry(500,500,120,120);sg.rotateX(-Math.PI/2);{const p=sg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,Math.sin(x*.07)*1.2+Math.cos(z*.05)*1.6+Math.sin((x+z)*.21)*.25)}sg.computeVertexNormals()}
const seabed=new THREE.Mesh(sg,sandMat);seabed.position.y=SEABED;seabed.receiveShadow=true;S.add(seabed);
const under=new THREE.Group();S.add(under);under.visible=false;
{const rockM=new THREE.MeshStandardMaterial({color:'#5e6a5e',roughness:.95});for(let i=0;i<34;i++){const g=new THREE.DodecahedronGeometry(1,1);const p=g.attributes.position;for(let k=0;k<p.count;k++){const s=.75+Math.random()*.5;p.setXYZ(k,p.getX(k)*s,p.getY(k)*s*.7,p.getZ(k)*s)}g.computeVertexNormals();
  const m=new THREE.Mesh(g,rockM);const a=Math.random()*6.28,r=6+Math.random()*40;m.position.set(Math.cos(a)*r,SEABED+.5,Math.sin(a)*r-8);m.scale.setScalar(.6+Math.random()*2.6);m.rotation.y=Math.random()*6;under.add(m)}}
const kelpU={value:0};
{const kc=document.createElement('canvas');kc.width=64;kc.height=256;const g=kc.getContext('2d');g.fillStyle='#6b7a2a';for(let y=0;y<256;y+=10){g.beginPath();g.ellipse(32,y,10+Math.random()*12,6,(Math.random()-.5)*.6,0,7);g.fill()}g.fillStyle='#4a5a1e';g.fillRect(30,0,4,256);
 const kt=new THREE.CanvasTexture(kc);kt.colorSpace=THREE.SRGBColorSpace;const km=new THREE.MeshStandardMaterial({map:kt,alphaTest:.4,side:THREE.DoubleSide,roughness:.8});
 km.onBeforeCompile=sh=>{sh.uniforms.kt=kelpU;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float kt;').replace('#include <begin_vertex>','#include <begin_vertex>\nfloat hh=uv.y;transformed.x+=sin(kt*1.1+position.y*.4+modelMatrix[3].x)*hh*hh*1.2;transformed.z+=cos(kt*.8+modelMatrix[3].z)*hh*hh*.6;')};
 for(let i=0;i<70;i++){const h=4+Math.random()*9;const g=new THREE.PlaneGeometry(1.4,h,1,10);g.translate(0,h/2,0);const m=new THREE.Mesh(g,km);const a=Math.random()*6.28,r=4+Math.random()*34;m.position.set(Math.cos(a)*r,SEABED+.3,Math.sin(a)*r-8);m.rotation.y=Math.random()*3;under.add(m)}}
// fish shoal (instanced)
const fishG=new THREE.ConeGeometry(.12,.55,6);fishG.rotateX(Math.PI/2);const fishM=new THREE.MeshStandardMaterial({color:'#b9c8cc',metalness:.6,roughness:.35});
const FN=90,fish=new THREE.InstancedMesh(fishG,fishM,FN);under.add(fish);const fishP=[...Array(FN)].map((_,i)=>({a:Math.random()*6.28,r:4+Math.random()*3,y:SEABED+5+Math.random()*4,s:.4+Math.random()*.25,o:Math.random()*6}));
// ---------- the ship
const shipG=new THREE.Group();S.add(shipG);
const SH=buildShip(shipG,R);
// merge static meshes per material to keep draw calls low
{shipG.updateMatrixWorld(true);const byMat=new Map(),dyn=new Set();shipG.traverse(o=>{if(o.userData.dynamic)o.traverse(c=>dyn.add(c))});const kill=[];
 shipG.traverse(o=>{if(!o.isMesh||dyn.has(o))return;let g=o.geometry.clone();g.applyMatrix4(o.matrixWorld);if(g.index)g=g.toNonIndexed();for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);
  if(!g.attributes.uv)g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count*2),2));if(!g.attributes.normal)g.computeVertexNormals();
  const ms=Array.isArray(o.material)?null:o.material;if(!ms)return;const key=ms.uuid;if(!byMat.has(key))byMat.set(key,{m:ms,gs:[]});byMat.get(key).gs.push(g);kill.push(o)});
 kill.forEach(o=>o.parent.remove(o));for(const {m,gs} of byMat.values()){const mg=mergeGeometries(gs,false);if(!mg)continue;const mesh=new THREE.Mesh(mg,m);mesh.castShadow=mesh.receiveShadow=true;shipG.add(mesh)}}
const half=SH.half;
// anchor (starboard) + cable
const anchor=SH.ANCH[1];const anchorHome=anchor.position.clone(),anchorRot=anchor.rotation.clone();
const cable=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,1,6),new THREE.MeshStandardMaterial({color:'#2e261c',roughness:.9}));cable.visible=false;shipG.add(cable);
const hawse=new THREE.Vector3(half(-12.4)+.2,1.0,-12.4);
// sediment puff particles
const puffG=new THREE.BufferGeometry();const PN=160;puffG.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(PN*3),3));
const puff=new THREE.Points(puffG,new THREE.PointsMaterial({color:'#c8bd98',size:.9,transparent:true,opacity:0,depthWrite:false}));S.add(puff);const puffV=[...Array(PN)].map(()=>new THREE.Vector3());let puffT=-99;
// ---------- people (articulated, ~1.75 m)
const skins=['#c69a76','#8a5838','#e2b994','#5c3a24','#a8724c'],shirts=['#d9d0bd','#cfc3a6','#bfb6a2'],breech=['#4a4034','#3b3a40','#5a4a3a'];
function person(o={}){const g=new THREE.Group();const M=c=>new THREE.MeshStandardMaterial({color:c,roughness:.85});
 const skin=M(o.skin||skins[0]),shirt=M(o.shirt||shirts[0]),coat=o.coat?M(o.coat):null,br=M(o.br||breech[0]);
 const part=(geo,mat,px,py,pz,parent=g)=>{const m=new THREE.Mesh(geo,mat);m.castShadow=true;m.position.set(px,py,pz);parent.add(m);return m};
 const pelvis=new THREE.Group();pelvis.position.y=.95;g.add(pelvis);
 const torso=part(new THREE.CapsuleGeometry(.17,.42,4,10),coat||shirt,0,.33,0,pelvis);torso.scale.set(1.15,1,.75);
 if(coat){const tail=part(new THREE.CylinderGeometry(.2,.26,.45,10,1,true),coat,0,-.08,0,pelvis);tail.material.side=THREE.DoubleSide}
 const head=part(new THREE.SphereGeometry(.11,14,12),skin,0,.75,0,pelvis);
 if(o.hat==='tri'){const h=part(new THREE.ConeGeometry(.21,.09,3),M('#1c1814'),0,.86,0,pelvis);h.rotation.y=Math.PI/6;}
 else if(o.scarf){part(new THREE.SphereGeometry(.118,12,8,0,6.3,0,1.6),M(o.scarf),0,.76,0,pelvis)}
 else part(new THREE.SphereGeometry(.115,12,8,0,6.3,0,1.4),M('#2a1c12'),0,.77,-.01,pelvis);
 const limb=(len,r,mat)=>{const j=new THREE.Group();const m=new THREE.Mesh(new THREE.CapsuleGeometry(r,len,3,8),mat);m.position.y=-len/2-r;m.castShadow=true;j.add(m);return j};
 const arms=[-1,1].map(sd=>{const sh=limb(.26,.05,coat||shirt);sh.position.set(sd*.24,.58,0);pelvis.add(sh);const el=limb(.24,.045,coat||shirt);el.position.y=-.33;sh.add(el);const hand=new THREE.Mesh(new THREE.SphereGeometry(.05,8,6),skin);hand.position.y=-.32;el.add(hand);return {sh,el}});
 const legs=[-1,1].map(sd=>{const hip=limb(.36,.07,br);hip.position.set(sd*.1,0,0);pelvis.add(hip);const kn=limb(.36,.055,skin);kn.position.y=-.47;hip.add(kn);const ft=new THREE.Mesh(new THREE.BoxGeometry(.09,.05,.22),M('#3a2a1a'));ft.position.set(0,-.43,.06);kn.add(ft);return {hip,kn}});
 if(o.scope){const s=new THREE.Mesh(new THREE.CylinderGeometry(.025,.035,.42,8),new THREE.MeshStandardMaterial({color:'#a8854e',metalness:.9,roughness:.35}));s.rotation.x=Math.PI/2;s.position.set(0,-.3,.2);arms[1].el.add(s)}
 if(o.parrot){const p=new THREE.Group();p.position.set(.2,.66,0);pelvis.add(p);part(new THREE.CapsuleGeometry(.05,.1,3,6),M('#2f8a3a'),0,0,0,p);part(new THREE.SphereGeometry(.045,8,6),M('#d23a2a'),0,.1,.02,p)}
 g.userData={pelvis,arms,legs,torso,head};return g}
function pose(p,kind,t){const {pelvis,arms,legs}=p.userData;const s=Math.sin(t);
 legs.forEach(l=>{l.hip.rotation.set(0,0,0);l.kn.rotation.set(0,0,0)});arms.forEach(a=>{a.sh.rotation.set(0,0,0);a.el.rotation.set(0,0,0)});pelvis.position.y=.95;pelvis.rotation.set(0,0,0);
 if(kind==='walk'||kind==='run'){const k=kind==='run'?1.4:1;legs[0].hip.rotation.x=s*.55*k;legs[1].hip.rotation.x=-s*.55*k;legs[0].kn.rotation.x=Math.max(0,-s)*.9*k;legs[1].kn.rotation.x=Math.max(0,s)*.9*k;arms[0].sh.rotation.x=-s*.45*k;arms[1].sh.rotation.x=s*.45*k;arms.forEach(a=>a.el.rotation.x=-.35);pelvis.position.y=.95+Math.abs(Math.cos(t))*.04}
 else if(kind==='idle'){pelvis.position.y=.95+Math.sin(t*.4)*.006;arms.forEach((a,i)=>{a.sh.rotation.z=(i?-1:1)*.08;a.el.rotation.x=-.1})}
 else if(kind==='scope'){arms[1].sh.rotation.x=-1.5;arms[1].el.rotation.x=-1.3;arms[0].sh.rotation.x=-1.1;arms[0].el.rotation.x=-1.2;arms[0].sh.rotation.z=-.4}
 else if(kind==='push'){legs[0].hip.rotation.x=s*.4-.2;legs[1].hip.rotation.x=-s*.4-.2;arms.forEach(a=>{a.sh.rotation.x=-1.3;a.el.rotation.x=-.2});pelvis.rotation.x=.35}
 else if(kind==='scrub'){legs.forEach(l=>{l.hip.rotation.x=-1.5;l.kn.rotation.x=1.9});pelvis.position.y=.45;pelvis.rotation.x=.7;arms.forEach((a,i)=>{a.sh.rotation.x=-1.2+Math.sin(t*2+i*3)*.35})}
 else if(kind==='helm'){arms.forEach((a,i)=>{a.sh.rotation.x=-1.0+Math.sin(t*.5+i)*.08;a.el.rotation.x=-.5})}
 else if(kind==='climb'){legs[0].hip.rotation.x=-.6+s*.5;legs[1].hip.rotation.x=-.6-s*.5;legs.forEach(l=>l.kn.rotation.x=.8);arms[0].sh.rotation.x=-2.6+s*.4;arms[1].sh.rotation.x=-2.6-s*.4}
 else if(kind==='lean'){pelvis.rotation.x=.25;arms.forEach(a=>{a.sh.rotation.x=-.9;a.el.rotation.x=-.6})}
 else if(kind==='fish'){arms.forEach(a=>{a.sh.rotation.x=-.9;a.el.rotation.x=-.3});}
 else if(kind==='read'){arms.forEach((a,i)=>{a.sh.rotation.x=-.7;a.sh.rotation.z=(i?1:-1)*.35;a.el.rotation.x=-1.2});pelvis.rotation.x=.12}}
// crew
const crew=[];const addCrew=(o,fn)=>{const p=person(o);shipG.add(p);crew.push({p,fn});return p};
addCrew({skin:skins[1],shirt:shirts[1],scarf:'#8a2a22'},(p,t)=>{p.position.set(0,1.05,10.75);p.rotation.y=Math.PI;pose(p,'helm',t)});
for(const k of [0,1])addCrew({skin:skins[2+k],shirt:shirts[k],scarf:k?'#2a3f66':null},(p,t)=>{const a=t*.35+k*Math.PI;p.position.set(Math.cos(a)*1.25,0,.4+Math.sin(a)*1.25);p.rotation.y=-a;pose(p,'push',t*5)});
addCrew({skin:skins[3],shirt:shirts[2]},(p,t)=>{p.position.set(.3+Math.sin(t*.3)*.6,0,-8.3);p.rotation.y=Math.PI;pose(p,'scrub',t*2)});
addCrew({skin:skins[4],shirt:shirts[0],scarf:'#c9a43a'},(p,t)=>{const u=(Math.sin(t*.2)+1)/2;const b=half(-5.6)+.25;p.position.set(b-u*(b-.6),1.05+u*9,-5.55);p.rotation.y=-Math.PI/2;pose(p,'climb',t*4)});
addCrew({skin:skins[0],shirt:shirts[1],scarf:'#3a5a3a'},(p,t)=>{p.position.set(half(5.9)-.55,0,5.9);p.rotation.y=-Math.PI/2;pose(p,'fish',t)});
const lookout=addCrew({skin:skins[2],shirt:shirts[2],scope:true},(p,t)=>{p.position.set(0,12.72,-5.7);p.rotation.y=Math.PI+Math.sin(t*.2)*.8;pose(p,'scope',t)});
// fishing line
const fline=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]),new THREE.LineBasicMaterial({color:'#ddd'}));shipG.add(fline);
// ---------- the captain (persistent guide)
const capt=person({skin:'#a8724c',coat:'#1f2a44',br:'#2a2620',hat:'tri',parrot:true,scope:true});shipG.add(capt);
// deck graph: lanes avoid the masts, capstan bars, hatches; ladders at the quarterdeck break
const N={bow:[0,-12.2],fcl:[0,-10.3],fcr:[1.2,-10.3],wl:[-1.15,-8.2],wr:[1.15,-8.2],fl:[-1.15,-5.2],fr:[1.25,-5.2],cl:[-1.75,-1.6],cr:[1.85,.2],ml:[-1.3,2.0],mr:[1.4,2.0],hl:[-1.25,5.0],hr:[1.05,5.0],ql:[-2.2,7.2],qr:[2.2,7.2],qdl:[-2.2,8.4],qdr:[2.2,8.4],qc:[0,8.9],hel:[-.9,10.4],her:[.9,10.4],cab:[-.9,11.3],chr:[1.6,11.3]};
const E=[['bow','fcl'],['fcl','fcr'],['fcl','wl'],['fcr','wr'],['wl','wr'],['wl','fl'],['wr','fr'],['fl','cl'],['fr','cr'],['cl','ml'],['cr','mr'],['ml','hl'],['mr','hr'],['hl','ql'],['hr','qr'],['ql','qdl'],['qr','qdr'],['qdl','qc'],['qdr','qc'],['qc','hel'],['qc','her'],['hel','cab'],['her','chr'],['cab','chr'],['hl','hr'],['ml','mr']];
const nbr={};E.forEach(([a,b])=>{(nbr[a]=nbr[a]||[]).push(b);(nbr[b]=nbr[b]||[]).push(a)});
const yAt=z=>z<-9.7?.95:(z>8.05?1.05:0);
function route(a,b){const d={[a]:0},pv={},Qs=[a];while(Qs.length){Qs.sort((x,y)=>d[x]-d[y]);const u=Qs.shift();if(u===b)break;for(const v of nbr[u]){const w=d[u]+Math.hypot(N[u][0]-N[v][0],N[u][1]-N[v][1]);if(d[v]===undefined||w<d[v]){d[v]=w;pv[v]=u;Qs.push(v)}}}
 const p=[b];while(p[0]!==a&&pv[p[0]])p.unshift(pv[p[0]]);return p.map(k=>N[k])}
let capNode='qc';const cap={pos:new THREE.Vector3(0,1.05,8.9),path:[],pose:'idle',face:0,act:null,target:null};
// ---------- chapters: physical location, camera pose, captain station
const CH={
 hero:{node:'bow',face:Math.PI,act:'scope',cam:[[7,4.5,-21],[0,2.2,-12.5]],label:'Overview',where:'The bow',spot:[0,1.6,-13.6]},
 identity:{node:'cab',face:Math.PI*.5,act:'read',room:'cabin',cam:[[-2.7,4.6,13.2],[-.7,-.5,12.0]],label:'Research identity',where:"The captain's cabin",spot:[-.7,1.4,12.0]},
 beginnings:{node:'fcr',face:-Math.PI/2,act:'lean',anchor:true,cam:[[8,3.5,-15],[3.8,0,-11.4]],label:'Where it began',where:'The anchor',spot:[half(-11.2)+.65,.6,-11.2]},
 experience:{node:'wr',face:-Math.PI/2,act:'idle',cam:[[-5.5,5.5,-3.5],[0,.6,-8.2]],label:'Experience',where:'The working deck',spot:[0,.3,-8.2]},
 education:{node:'hl',face:Math.PI*.5,act:'read',room:'library',cam:[[-3.0,3.9,7.6],[-1.15,-1.3,6.0]],label:'Education',where:"The ship's library",spot:[-1.15,.3,6.1]},
 publications:{node:'hr',face:-Math.PI*.5,act:'read',room:'log',cam:[[3.0,3.9,8.4],[1.15,-1.3,6.9]],label:'Publications',where:"The captain's log",spot:[1.15,.3,6.9]},
 certificates:{node:'fr',face:-Math.PI/2,act:'scope',cam:[[6.5,4.5,-1],[2.2,4.0,-5.5]],label:'Training',where:'The rigging',spot:[half(-6)-.3,5,-5.6]},
 conferences:{node:'fr',face:-Math.PI/2,act:'idle',cam:[[5.5,3.2,-1.2],[1.85,1.6,-4.6]],label:'Conferences',where:'The signal station',spot:[1.85,.6,-4.6]},
 videos:{node:'cr',face:Math.PI,act:'idle',cam:[[3.6,2.1,.6],[1.35,1.0,-1.7]],label:'Talks on video',where:"The ship's bell",spot:[1.35,.9,-1.7]},
 awards:{node:'qc',face:Math.PI,act:'idle',chest:true,cam:[[-3.4,4.2,6.4],[-.6,1.4,8.8]],label:'Awards & leadership',where:'The quarterdeck',spot:[0,1.2,8.7]},
 skills:{node:'cl',face:Math.PI*.5,act:'idle',cam:[[-3.8,2.7,-.4],[-1.45,.8,-2.4]],label:'Skills',where:"The carpenter's workshop",spot:[-1.45,.8,-2.4]},
 memberships:{node:'hl',face:Math.PI*.5,act:'idle',room:'mess',cam:[[1.6,4.2,6.0],[0,-1.3,3.9]],label:'Memberships',where:"The crew's mess",spot:[0,.3,3.95]},
 map:{node:'chr',face:Math.PI,act:'read',room:'cabin',cam:[[2.7,4.6,13.2],[.76,-.5,12.1]],label:'Research map',where:'The chart room',spot:[.76,1.4,12.1]}};
const nodeOf=k=>Object.entries(N).find(([n,v])=>v===k);
// awards chest on the quarterdeck (opens)
const chestG=new THREE.Group();shipG.add(chestG);chestG.position.set(-1.7,1.05,9.2);
{const oak=new THREE.MeshStandardMaterial({color:'#5a3a1f',roughness:.8}),iron=new THREE.MeshStandardMaterial({color:'#34383a',metalness:.6,roughness:.6}),gold=new THREE.MeshStandardMaterial({color:'#e2b84a',metalness:1,roughness:.3,emissive:'#3a2a00'});
 const b=new THREE.Mesh(new THREE.BoxGeometry(.9,.5,.6),oak);b.position.y=.25;b.castShadow=true;chestG.add(b);const coins=new THREE.Mesh(new THREE.BoxGeometry(.82,.04,.52),gold);coins.position.y=.49;chestG.add(coins);
 for(const x of [-.3,.3]){const s=new THREE.Mesh(new THREE.BoxGeometry(.05,.52,.62),iron);s.position.set(x,.25,0);chestG.add(s)}
 const lid=new THREE.Group();lid.position.set(0,.5,-.3);chestG.add(lid);const l=new THREE.Mesh(new THREE.CylinderGeometry(.3,.3,.9,16,1,false,0,Math.PI),oak);l.rotation.z=Math.PI/2;l.position.z=.3;l.castShadow=true;lid.add(l);chestG.userData.lid=lid}
// ---------- camera director (explicit state machine, interruptible tweens)
const st={mode:'intro',chapter:null,p:0,tw:null,anchor:0,anchorTarget:0,skip:false};
const camPos=new THREE.Vector3(80,16,60),camTgt=new THREE.Vector3(0,4,0),camUp=new THREE.Vector3(0,1,0);
const introPath=new THREE.CatmullRomCurve3([new THREE.Vector3(95,14,70),new THREE.Vector3(55,9,38),new THREE.Vector3(26,10,12),new THREE.Vector3(12,24,-2),new THREE.Vector3(3,42,-1),new THREE.Vector3(0,54,.6)]);
const introTgt=new THREE.CatmullRomCurve3([new THREE.Vector3(0,6,0),new THREE.Vector3(0,5,-1),new THREE.Vector3(0,4,-1),new THREE.Vector3(0,2,-.5),new THREE.Vector3(0,0,0),new THREE.Vector3(0,0,0)]);
const ease=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
function tweenTo(pos,tgt,up,dur){st.tw={p0:camPos.clone(),t0:camTgt.clone(),u0:camUp.clone(),p1:pos.clone(),t1:tgt.clone(),u1:up.clone(),start:performance.now(),dur:reduced?1:dur*1000,
 mid:camPos.clone().add(pos).multiplyScalar(.5).add(new THREE.Vector3(0,Math.min(10,camPos.distanceTo(pos)*.25),0))}}
const shipWorld=v=>shipG.localToWorld(v.clone());
const openRooms=new Set();const roomL=new THREE.PointLight('#ffc27a',0,6,1.6);shipG.add(roomL);let roomLT=0;
function setRoom(name){SH.cutHide.forEach(g=>{g.visible=!(name&&g.userData.room===name)});roomLT=name?9:0;if(name&&st.chapter){const c=CH[st.chapter];roomL.position.set(c.cam[1][0],c.cam[1][1]+1.1,c.cam[1][2])}}
function goChapter(k){const c=CH[k];if(!c)return;st.mode='chapter';st.chapter=k;
 // camera
 const p=new THREE.Vector3(...c.cam[0]),t=new THREE.Vector3(...c.cam[1]);const up=c.top?new THREE.Vector3(0,0,-1):new THREE.Vector3(0,1,0);
 const d=camPos.distanceTo(p);tweenTo(p,t,up,Math.min(3,Math.max(1.2,d/9)));
 setTimeout(()=>{if(st.chapter===k)setRoom(c.room||null)},reduced?0:600);if(!c.room)setRoom(null);
 // anchor
 st.anchorTarget=c.anchor?1:0;if(c.anchor){st.anchorStart=performance.now()}
 // captain path
 const [nk]=nodeOf(N[c.node])||[c.node];cap.path=route(capNode,c.node).slice(1);capNode=c.node;cap.goal=c;cap.pose='walk';
 opts.onChapter&&opts.onChapter(k)}
function goIntro(){st.mode='intro';st.chapter=null;st.tw=null;st.anchorTarget=0;setRoom(null)}
// ---------- labels for the overhead navigation (geographic, short leaders)
const labels=opts.labels||{};
function project(v){const w=shipWorld(new THREE.Vector3(...v));w.project(cam);return [(w.x+1)/2*innerWidth,(1-w.y)/2*innerHeight,w.z]}
// ---------- loop
let vc=innerWidth/2;let last=performance.now(),run=true,frames=0,slow=0;const clock0=performance.now();
function frame(now){if(!run)return;const dt=Math.min(.05,(now-last)/1000);last=now;const t=(now-clock0)/1000;
 ocean.uniforms.t.value=t;caustU.value=t*.5;kelpU.value=t;
 // ship motion (roll, pitch, heave)
 shipG.rotation.z=Math.sin(t*.52)*.022;shipG.rotation.x=Math.sin(t*.37+1)*.010;shipG.position.y=Math.sin(t*.8)*.07;
 // crew + captain
 crew.forEach(c=>c.fn(c.p,t));{const pp=SH.half(5.9)+.6;const a=new THREE.Vector3(SH.half(5.9)+.35,1.3,5.9),b=new THREE.Vector3(pp+1.1,WATER-shipG.position.y,5.9+Math.sin(t)*.1);fline.geometry.setFromPoints([a,b])}
 if(cap.path.length){const [x,z]=cap.path[0];const tx=x,tz=z,ty=yAt(tz);const d=Math.hypot(tx-cap.pos.x,tz-cap.pos.z);const sp=(st.tw?2.6:1.6)*dt;
  if(d<sp+.02){cap.pos.set(tx,ty,tz);cap.path.shift()}else{cap.pos.x+=(tx-cap.pos.x)/d*sp;cap.pos.z+=(tz-cap.pos.z)/d*sp;cap.pos.y+=(yAt(cap.pos.z)-cap.pos.y)*Math.min(1,dt*4)}
  cap.face=Math.atan2(tx-cap.pos.x,tz-cap.pos.z);pose(capt,d>.05?(st.tw?'run':'walk'):'idle',t*(st.tw?11:8))}
 else{const g=cap.goal;if(g){cap.face+=((g.face)-cap.face)*Math.min(1,dt*3)}pose(capt,g?g.act:'scope',t)}
 capt.position.copy(cap.pos);capt.rotation.y=cap.face;
 // chest lid
 const lid=chestG.userData.lid;const want=st.chapter==='awards'?-1.9:0;lid.rotation.x+=(want-lid.rotation.x)*Math.min(1,dt*2);
 // anchor descent / raise
 const aT=st.anchorTarget;if(aT>st.anchor)st.anchor=Math.min(1,st.anchor+dt/(reduced?.01:5));else if(aT<st.anchor)st.anchor=Math.max(0,st.anchor-dt/(reduced?.01:2.2));
 {const a=ease(st.anchor);anchor.position.set(anchorHome.x+a*.6,anchorHome.y-a*(anchorHome.y-SEABED-1.0)+Math.sin(t*2)*.02*(1-a),anchorHome.z+a*.4);anchor.rotation.set(anchorRot.x*(1-a)-a*1.2,anchorRot.y,anchorRot.z);
  const top=hawse.clone(),bot=anchor.position.clone().add(new THREE.Vector3(0,.9,0));cable.visible=a>.01;if(cable.visible){const L=top.distanceTo(bot);cable.scale.set(1,L,1);cable.position.copy(top).add(bot).multiplyScalar(.5);cable.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),bot.clone().sub(top).normalize())}
  if(st.anchor>=1&&puffT<0){puffT=t;const P=puffG.attributes.position;const w=shipWorld(anchor.position);for(let i=0;i<PN;i++){P.setXYZ(i,w.x,SEABED+.6,w.z);puffV[i].set((Math.random()-.5)*3,Math.random()*1.2,(Math.random()-.5)*3)}P.needsUpdate=true}
  if(st.anchor<1)puffT=-1;
  if(puffT>0){const P=puffG.attributes.position;const age=t-puffT;for(let i=0;i<PN;i++){P.setXYZ(i,P.getX(i)+puffV[i].x*dt,P.getY(i)+puffV[i].y*dt*.5,P.getZ(i)+puffV[i].z*dt);puffV[i].multiplyScalar(.985)}P.needsUpdate=true;puff.material.opacity=Math.max(0,.55-age*.12);puff.material.size=.9+age*.4}}
 // camera
 if(st.mode==='intro'){const u=Math.max(0,Math.min(1,st.p));const e=ease(u);camPos.copy(introPath.getPoint(e));camTgt.copy(introTgt.getPoint(e));camUp.set(0,1,0).lerp(new THREE.Vector3(0,0,-1),Math.max(0,(u-.8)/.2)).normalize()}
 else if(st.tw){const w=st.tw;let u=Math.min(1,(now-w.start)/w.dur);const e=ease(u);
  const a=w.p0.clone().lerp(w.mid,e),b=w.mid.clone().lerp(w.p1,e);camPos.copy(a.lerp(b,e));camTgt.copy(w.t0.clone().lerp(w.t1,e));camUp.copy(w.u0.clone().lerp(w.u1,e)).normalize();if(u>=1)st.tw=null}
 // anchor follow: camera rides the anchor down
 if(st.chapter==='beginnings'&&st.anchor>0&&!st.tw){const w=shipWorld(anchor.position);const k=ease(st.anchor);camPos.lerp(new THREE.Vector3(w.x+5.5,Math.max(SEABED+3.2,w.y+2.4),w.z+5),.08);camTgt.lerp(w,.12);camUp.set(0,1,0)}
 const wp=shipWorld(camPos.clone()),wt=shipWorld(camTgt.clone());
 // keep the world camera independent of ship roll: use unrolled ship frame
 cam.position.copy(camPos);cam.up.copy(camUp);cam.lookAt(camTgt);
 // shift the image so the subject sits in the part of the screen the panels leave free
 {const want=opts.viewCenter?opts.viewCenter(st.mode==='intro'?(st.p>.6?'nav':'intro'):'chapter'):innerWidth/2;vc+= (want-vc)*Math.min(1,dt*3);
  cam.setViewOffset(innerWidth,innerHeight,innerWidth/2-vc,0,innerWidth,innerHeight)}
 // underwater state
 const below=cam.position.y<WATER;ocean.uniforms.camY.value=cam.position.y;under.visible=below||st.chapter==='beginnings';
 S.fog.color.copy(below?fogBelow:fogAbove);S.fog.near=below?1:120;S.fog.far=below?60:1400;sky.visible=!below;R.setClearColor(below?fogBelow:'#000');sun.intensity=below?.9:3.2;
 for(let i=0;i<FN;i++){const f=fishP[i];const a=f.a+t*f.s;const m=new THREE.Matrix4();const x=3.8+Math.cos(a)*f.r,z=-11+Math.sin(a)*f.r;m.makeRotationY(-a);m.setPosition(x,f.y+Math.sin(t+f.o)*.3,z);fish.setMatrixAt(i,m)}fish.instanceMatrix.needsUpdate=true;
 sun.target.position.set(0,0,0);
 roomL.intensity+=(roomLT-roomL.intensity)*Math.min(1,dt*3);
 R.render(S,cam);
 // labels in overhead navigation
 if(opts.onLabels){const show=st.mode==='intro'&&st.p>.92;opts.onLabels(show?Object.keys(CH).map(k=>{const [x,y]=project(CH[k].spot);return {k,x,y}}):null)}
 // adaptive quality: if frames are slow for long, drop pixel ratio
 frames++;if(dt>.045)slow++;if(frames%120===0){if(slow>60&&R.getPixelRatio()>1){R.setPixelRatio(1);R.setSize(innerWidth,innerHeight)}slow=0}
 requestAnimationFrame(frame)}
requestAnimationFrame(frame);
addEventListener('resize',()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();R.setSize(innerWidth,innerHeight)});
document.addEventListener('visibilitychange',()=>{if(document.hidden)run=false;else if(!run){run=true;last=performance.now();requestAnimationFrame(frame)}});
return {setIntro:p=>{st.p=p;if(st.mode!=='intro')goIntro()},goChapter,goIntro,skip:()=>{st.anchor=st.anchorTarget},chapters:CH,dispose:()=>{run=false;R.dispose();host.innerHTML=''},renderer:R};
}
