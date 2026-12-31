// Pooled GPU spray + wake foam. One fixed buffer, nothing allocated per frame.
// Emission is driven by the ship's real motion: how fast the bow is plunging into the swell.
import * as THREE from 'three';
import {waveHeight} from './ocean.js';

export function createSpray({count=700,water=-.55,bowZ=-13,sternZ=13.2,halfBeamAt=z=>1.6}={}){
 const N=count,pos=new Float32Array(N*3),vel=new Float32Array(N*3),age=new Float32Array(N).fill(9),life=new Float32Array(N).fill(1),kind=new Uint8Array(N);
 const size=new Float32Array(N),alpha=new Float32Array(N);
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('size',new THREE.BufferAttribute(size,1));geo.setAttribute('alpha',new THREE.BufferAttribute(alpha,1));
 const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{scale:{value:600}},
  vertexShader:`attribute float size;attribute float alpha;varying float a;uniform float scale;void main(){a=alpha;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(size*scale/-mv.z,0.,90.);gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`varying float a;void main(){float d=length(gl_PointCoord-.5);float s=smoothstep(.5,.05,d);gl_FragColor=vec4(.94,.97,.98,s*a);}`});
 const points=new THREE.Points(geo,mat);points.frustumCulled=false;points.renderOrder=5;
 let cursor=0,accB=0,accW=0,active=N;
 const tmp=new THREE.Vector3();
 function spawn(k,x,y,z,vx,vy,vz,l,s){const i=cursor;cursor=(cursor+1)%active;kind[i]=k;pos[i*3]=x;pos[i*3+1]=y;pos[i*3+2]=z;vel[i*3]=vx;vel[i*3+1]=vy;vel[i*3+2]=vz;age[i]=0;life[i]=l;size[i]=s}
 // update: ship = Object3D (the hull), buoy = makeBuoy state, t = shared sea clock
 function update(dt,ship,buoy,t,cam,rendererHeight,quality=1){
  active=Math.max(40,Math.floor(N*quality));dt=Math.min(.05,dt);
  mat.uniforms.scale.value=rendererHeight*.5/Math.tan(cam.fov*Math.PI/360);
  ship.updateMatrixWorld();
  // bow spray: steady bow wave + bursts when the bow slams down
  const slam=Math.max(0,buoy.bowVel)*40;accB+=(14+260*Math.min(1,slam))*quality*dt;
  while(accB>=1){accB--;const sd=Math.random()<.5?-1:1;tmp.set(sd*(.25+Math.random()*.5),0,bowZ+1.2+Math.random()*1.2).applyMatrix4(ship.matrixWorld);
   const sw=waveHeight(tmp.x,tmp.z,t)+water;
   spawn(0,tmp.x,sw+.05,tmp.z,sd*(.8+Math.random()*1.8),1.8+Math.random()*2.6+slam*3,-(.5+Math.random()*1.6),.7+Math.random()*.7,.16+Math.random()*.2)}
  // stern wake foam: drifts and spreads on the surface
  accW+=34*quality*dt;
  while(accW>=1){accW--;const sd=Math.random()<.5?-1:1;tmp.set(sd*(.4+Math.random()*1.4),0,sternZ+Math.random()*1.5).applyMatrix4(ship.matrixWorld);
   spawn(1,tmp.x,waveHeight(tmp.x,tmp.z,t)+water+.06,tmp.z,sd*(.2+Math.random()*.5),0,1.2+Math.random()*.8,2.4+Math.random()*1.8,.45+Math.random()*.4)}
  for(let i=0;i<N;i++){const a=age[i]+=dt;
   if(a>=life[i]||i>=active){alpha[i]=0;continue}
   const u=a/life[i];
   if(kind[i]===0){vel[i*3+1]-=9.8*dt;pos[i*3]+=vel[i*3]*dt;pos[i*3+1]+=vel[i*3+1]*dt;pos[i*3+2]+=vel[i*3+2]*dt;
    const sw=waveHeight(pos[i*3],pos[i*3+2],t)+water;if(pos[i*3+1]<sw&&vel[i*3+1]<0){age[i]=life[i];alpha[i]=0;continue}
    alpha[i]=.75*(1-u)*Math.min(1,a*10)}
   else{pos[i*3]+=vel[i*3]*dt;pos[i*3+2]+=vel[i*3+2]*dt;pos[i*3+1]=waveHeight(pos[i*3],pos[i*3+2],t)+water+.06;size[i]+=dt*.28;
    alpha[i]=.5*Math.sin(Math.min(1,u*5)*Math.PI/2)*(1-u)}}
  geo.attributes.position.needsUpdate=geo.attributes.alpha.needsUpdate=geo.attributes.size.needsUpdate=true}
 return {points,update,dispose:()=>{geo.dispose();mat.dispose()}}}
